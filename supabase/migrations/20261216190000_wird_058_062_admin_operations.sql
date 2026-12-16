begin;

-- WIRD-059: sensitive row changes are recorded by the database, not by a
-- caller-supplied client payload. Nested secret/token fields are removed.
create or replace function private.redact_audit_payload(p_value jsonb)
returns jsonb
language plpgsql
immutable
set search_path=''
as $$
declare
  result jsonb;
begin
  if p_value is null then return null; end if;
  if jsonb_typeof(p_value)='object' then
    select coalesce(jsonb_object_agg(key,
      case
        when key ~* '(password|secret|token|authorization|api[_-]?key|private[_-]?key|access[_-]?key)'
          then '"[REDACTED]"'::jsonb
        else private.redact_audit_payload(value)
      end
    ),'{}'::jsonb)
    into result
    from jsonb_each(p_value);
    return result;
  elsif jsonb_typeof(p_value)='array' then
    select coalesce(jsonb_agg(private.redact_audit_payload(value)),'[]'::jsonb)
      into result from jsonb_array_elements(p_value);
    return result;
  end if;
  return p_value;
end;
$$;
revoke all on function private.redact_audit_payload(jsonb) from public,anon,authenticated;

create or replace function private.audit_sensitive_row_change()
returns trigger
language plpgsql
security definer
set search_path=''
as $$
declare
  before_row jsonb;
  after_row jsonb;
  row_data jsonb;
  academy uuid;
  entity uuid;
  actor uuid := auth.uid();
  event_name text;
begin
  if tg_op='INSERT' then
    after_row := private.redact_audit_payload(to_jsonb(new));
    row_data := to_jsonb(new);
    event_name := 'created';
  elsif tg_op='UPDATE' then
    before_row := private.redact_audit_payload(to_jsonb(old));
    after_row := private.redact_audit_payload(to_jsonb(new));
    row_data := to_jsonb(new);
    event_name := 'updated';
  else
    before_row := private.redact_audit_payload(to_jsonb(old));
    row_data := to_jsonb(old);
    event_name := 'deleted';
  end if;

  academy := nullif(row_data->>'academy_id','')::uuid;
  entity := nullif(row_data->>'id','')::uuid;
  if actor is null and tg_op='INSERT' then actor := nullif(row_data->>'created_by','')::uuid; end if;
  if actor is null and tg_op='UPDATE' then actor := nullif(row_data->>'updated_by','')::uuid; end if;
  if actor is not null and academy is not null then
    insert into quran_academy.audit_logs(
      academy_id,actor_id,action,entity_type,entity_id,before_data,after_data
    ) values (
      academy,actor,tg_table_name||'.'||event_name,tg_table_name,entity,before_row,after_row
    );
  end if;
  if tg_op='DELETE' then return old; end if;
  return new;
end;
$$;
revoke all on function private.audit_sensitive_row_change() from public,anon,authenticated;

create or replace function private.reject_audit_log_mutation()
returns trigger
language plpgsql
set search_path=''
as $$
begin
  raise exception using errcode='42501',message='audit log rows are immutable';
end;
$$;
revoke all on function private.reject_audit_log_mutation() from public,anon,authenticated;

drop trigger if exists audit_logs_immutable on quran_academy.audit_logs;
create trigger audit_logs_immutable
before update or delete on quran_academy.audit_logs
for each row execute function private.reject_audit_log_mutation();

-- Existing member INSERT policy allowed forged client-authored audit records.
-- Only database triggers may append trusted row-change evidence.
drop policy if exists "members append audit logs" on quran_academy.audit_logs;
revoke insert,update,delete on quran_academy.audit_logs from anon,authenticated;

do $$
declare table_name text;
begin
  foreach table_name in array array[
    'sessions','plans','invoices','payments','academy_memberships','recitation_assessments',
    'postponement_requests','pending_approvals','teacher_reviews','payment_submissions','subscriptions','profile_posts','profile_videos',
    'homework_assignments','homework_submissions','learning_records','assessment_errors',
    'memorization_contests','memorization_contest_entries','recitation_audio'
  ] loop
    if to_regclass('quran_academy.'||table_name) is not null then
      execute format('drop trigger if exists audit_sensitive_change on quran_academy.%I',table_name);
      execute format(
        'create trigger audit_sensitive_change after insert or update or delete on quran_academy.%I for each row execute function private.audit_sensitive_row_change()',
        table_name
      );
    end if;
  end loop;
end;
$$;

-- WIRD-061: manual ledger records are explicit, currency-separated and
-- compensating reversals never erase historical entries. No payment gateway,
-- currency default, refund policy, or automatic payout is introduced.
create table if not exists quran_academy.finance_ledger_entries (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references quran_academy.academies(id) on delete cascade,
  invoice_id uuid,
  student_id uuid,
  teacher_id uuid,
  entry_type text not null check(entry_type in ('manual_receipt','reversal','teacher_accrual','adjustment')),
  amount numeric(12,2) not null check(amount<>0),
  currency text not null check(currency ~ '^[A-Z]{3}$'),
  reference text not null check(char_length(btrim(reference)) between 1 and 160),
  reason text not null check(char_length(btrim(reason)) between 1 and 500),
  source_entry_id uuid,
  idempotency_key text not null check(char_length(btrim(idempotency_key)) between 8 and 180),
  created_by uuid not null references quran_academy.profiles(id),
  created_at timestamptz not null default now(),
  foreign key(academy_id,invoice_id) references quran_academy.invoices(academy_id,id),
  foreign key(academy_id,student_id) references quran_academy.students(academy_id,id),
  foreign key(academy_id,teacher_id) references quran_academy.teachers(academy_id,id),
  foreign key(source_entry_id) references quran_academy.finance_ledger_entries(id),
  unique(academy_id,idempotency_key),
  check((entry_type='reversal')=(source_entry_id is not null))
);
alter table quran_academy.finance_ledger_entries add column if not exists payment_id uuid references quran_academy.payments(id);
alter table quran_academy.payments add column if not exists reversed_amount numeric(12,2) not null default 0 check(reversed_amount>=0);
create unique index if not exists finance_ledger_one_reversal_idx
  on quran_academy.finance_ledger_entries(source_entry_id)
  where source_entry_id is not null;
create index if not exists finance_ledger_academy_created_idx
  on quran_academy.finance_ledger_entries(academy_id,created_at desc);
alter table quran_academy.finance_ledger_entries enable row level security;
drop policy if exists "admins read finance ledger" on quran_academy.finance_ledger_entries;
create policy "admins read finance ledger" on quran_academy.finance_ledger_entries
  for select to authenticated using(private.is_academy_admin(academy_id));
drop policy if exists "admins append finance ledger" on quran_academy.finance_ledger_entries;
revoke insert,update,delete on quran_academy.finance_ledger_entries from anon,authenticated;
grant select on quran_academy.finance_ledger_entries to authenticated;
create or replace function private.reject_finance_ledger_mutation()
returns trigger language plpgsql set search_path='' as $
begin raise exception using errcode='42501',message='finance ledger entries are immutable'; end;
$;
revoke all on function private.reject_finance_ledger_mutation() from public,anon,authenticated;
drop trigger if exists finance_ledger_immutable on quran_academy.finance_ledger_entries;
create trigger finance_ledger_immutable before update or delete on quran_academy.finance_ledger_entries
for each row execute function private.reject_finance_ledger_mutation();

create or replace function quran_academy.record_manual_finance_entry(
  p_academy_id uuid,
  p_entry_type text,
  p_amount numeric,
  p_currency text,
  p_reference text,
  p_reason text,
  p_idempotency_key text,
  p_invoice_id uuid default null,
  p_student_id uuid default null,
  p_teacher_id uuid default null,
  p_source_entry_id uuid default null
) returns uuid
language plpgsql
security definer
set search_path=''
as $
declare
  created_id uuid;
  source_row quran_academy.finance_ledger_entries%rowtype;
  expected_amount numeric;
begin
  if not private.is_academy_admin(p_academy_id) then
    raise exception using errcode='42501',message='academy admin access required';
  end if;
  if p_entry_type not in ('manual_receipt','reversal','teacher_accrual','adjustment')
     or p_amount=0 or p_currency !~ '^[A-Z]{3}$'
     or length(btrim(coalesce(p_reference,''))) not between 1 and 160
     or length(btrim(coalesce(p_reason,''))) not between 1 and 500
     or length(btrim(coalesce(p_idempotency_key,''))) not between 8 and 180 then
    raise exception using errcode='22023',message='invalid manual ledger entry';
  end if;
  if p_entry_type='reversal' then
    select * into source_row from quran_academy.finance_ledger_entries
      where id=p_source_entry_id and academy_id=p_academy_id for update;
    if not found then raise exception using errcode='22023',message='source ledger entry not found'; end if;
    if source_row.entry_type='reversal' or source_row.currency<>p_currency
       or p_amount<>-source_row.amount then
      raise exception using errcode='22023',message='reversal must exactly offset one original entry in the same currency';
    end if;
  elsif p_source_entry_id is not null then
    raise exception using errcode='22023',message='source entry is only valid for a reversal';
  end if;
  insert into quran_academy.finance_ledger_entries(
    academy_id,invoice_id,student_id,teacher_id,entry_type,amount,currency,
    reference,reason,source_entry_id,idempotency_key,created_by
  ) values (
    p_academy_id,p_invoice_id,p_student_id,p_teacher_id,p_entry_type,p_amount,p_currency,
    btrim(p_reference),btrim(p_reason),p_source_entry_id,btrim(p_idempotency_key),(select auth.uid())
  )
  on conflict(academy_id,idempotency_key) do nothing
  returning id into created_id;
  if created_id is null then
    select id into created_id from quran_academy.finance_ledger_entries
      where academy_id=p_academy_id and idempotency_key=btrim(p_idempotency_key);
  end if;
  return created_id;
end;
$$;
revoke all on function quran_academy.record_manual_finance_entry(uuid,text,numeric,text,text,text,text,uuid,uuid,uuid,uuid) from public,anon;
grant execute on function quran_academy.record_manual_finance_entry(uuid,text,numeric,text,text,text,text,uuid,uuid,uuid,uuid) to authenticated;

-- WIRD-062: editable academy-owned certificate template only. Issuance,
-- public verification, QR and signer/legal text remain owner-gated.
create table if not exists quran_academy.certificate_templates (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references quran_academy.academies(id) on delete cascade,
  template_name text not null check(char_length(btrim(template_name)) between 2 and 100),
  title text not null check(char_length(btrim(title)) between 2 and 160),
  body text not null check(char_length(btrim(body)) between 2 and 1200),
  footer text not null default '',
  is_default boolean not null default false,
  updated_by uuid not null references quran_academy.profiles(id),
  updated_at timestamptz not null default now(),
  unique(academy_id,id)
);
create unique index if not exists certificate_templates_one_default_idx
  on quran_academy.certificate_templates(academy_id) where is_default;
alter table quran_academy.certificate_templates enable row level security;
drop policy if exists "admins manage certificate templates" on quran_academy.certificate_templates;
create policy "admins manage certificate templates" on quran_academy.certificate_templates
  for all to authenticated using(private.is_academy_admin(academy_id))
  with check(private.is_academy_admin(academy_id) and updated_by=(select auth.uid()));
grant select,insert,update on quran_academy.certificate_templates to authenticated;
revoke delete on quran_academy.certificate_templates from anon,authenticated;

-- Currency is selected per invoice; never silently assume EGP for new records.
alter table quran_academy.invoices alter column currency drop default;
alter table quran_academy.payments alter column currency drop default;

alter table quran_academy.invoices
  add constraint invoices_currency_iso3_check check(currency ~ '^[A-Z]{3}
  p_academy_id uuid,p_invoice_id uuid,p_amount numeric,p_reference text,
  p_reason text,p_idempotency_key text
) returns uuid
language plpgsql
security definer
set search_path=''
as $
declare
  invoice_row quran_academy.invoices%rowtype;
  already_recorded uuid;
  paid_total numeric(12,2);
  ledger_id uuid;
  payment_row_id uuid;
begin
  if not private.is_academy_admin(p_academy_id) then
    raise exception using errcode='42501',message='academy admin access required';
  end if;
  if p_amount is null or p_amount<=0
     or length(btrim(coalesce(p_reference,''))) not between 1 and 160
     or length(btrim(coalesce(p_reason,''))) not between 1 and 500
     or length(btrim(coalesce(p_idempotency_key,''))) not between 8 and 180 then
    raise exception using errcode='22023',message='invalid manual payment details';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_academy_id::text||':'||btrim(p_idempotency_key),0));
  select id into already_recorded from quran_academy.finance_ledger_entries
    where academy_id=p_academy_id and idempotency_key=btrim(p_idempotency_key);
  if already_recorded is not null then return already_recorded; end if;

  select * into invoice_row from quran_academy.invoices
    where academy_id=p_academy_id and id=p_invoice_id for update;
  if not found then raise exception using errcode='22023',message='invoice not found'; end if;
  if invoice_row.status not in ('issued','partially_paid') then
    raise exception using errcode='22023',message='invoice is not open for manual settlement';
  end if;
  if invoice_row.currency is null or invoice_row.currency !~ '^[A-Z]{3} then
    raise exception using errcode='22023',message='invoice currency must be explicitly set';
  end if;
  select coalesce(sum(amount-reversed_amount),0) into paid_total from quran_academy.payments
    where academy_id=p_academy_id and invoice_id=p_invoice_id;
  if p_amount>invoice_row.amount-paid_total then
    raise exception using errcode='22023',message='manual payment exceeds invoice balance';
  end if;

  insert into quran_academy.payments(
    academy_id,invoice_id,amount,currency,method,reference,recorded_by
  ) values (
    p_academy_id,p_invoice_id,p_amount,invoice_row.currency,'manual_record',
    btrim(p_reference),(select auth.uid())
  ) returning id into payment_row_id;
  paid_total:=paid_total+p_amount;
  update quran_academy.invoices set
    status=case when paid_total>=invoice_row.amount then 'paid' else 'partially_paid' end
    where academy_id=p_academy_id and id=p_invoice_id;

  insert into quran_academy.finance_ledger_entries(
    academy_id,invoice_id,student_id,payment_id,entry_type,amount,currency,reference,reason,
    idempotency_key,created_by
  ) values (
    p_academy_id,p_invoice_id,invoice_row.student_id,payment_row_id,'manual_receipt',p_amount,
    invoice_row.currency,btrim(p_reference),btrim(p_reason),btrim(p_idempotency_key),(select auth.uid())
  ) returning id into ledger_id;
  return ledger_id;
end;
$;
revoke all on function quran_academy.record_manual_invoice_payment(uuid,uuid,numeric,text,text,text) from public,anon;
grant execute on function quran_academy.record_manual_invoice_payment(uuid,uuid,numeric,text,text,text) to authenticated;

create or replace function quran_academy.reverse_manual_invoice_payment(
  p_academy_id uuid,p_source_entry_id uuid,p_reference text,p_reason text,p_idempotency_key text
) returns uuid
language plpgsql
security definer
set search_path=''
as $
declare
  source_row quran_academy.finance_ledger_entries%rowtype;
  payment_row quran_academy.payments%rowtype;
  paid_total numeric(12,2);
  invoice_total numeric(12,2);
  reversal_id uuid;
  existing_id uuid;
begin
  if not private.is_academy_admin(p_academy_id) then
    raise exception using errcode='42501',message='academy admin access required';
  end if;
  if length(btrim(coalesce(p_reference,''))) not between 1 and 160
     or length(btrim(coalesce(p_reason,''))) not between 1 and 500
     or length(btrim(coalesce(p_idempotency_key,''))) not between 8 and 180 then
    raise exception using errcode='22023',message='invalid reversal details';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_academy_id::text||':'||btrim(p_idempotency_key),0));
  select id into existing_id from quran_academy.finance_ledger_entries
    where academy_id=p_academy_id and idempotency_key=btrim(p_idempotency_key);
  if existing_id is not null then return existing_id; end if;

  select * into source_row from quran_academy.finance_ledger_entries
    where id=p_source_entry_id and academy_id=p_academy_id for update;
  if not found or source_row.entry_type<>'manual_receipt' or source_row.payment_id is null then
    raise exception using errcode='22023',message='original manual receipt not found';
  end if;
  select * into payment_row from quran_academy.payments
    where id=source_row.payment_id and academy_id=p_academy_id for update;
  if not found or payment_row.reversed_amount<>0 then
    raise exception using errcode='23505',message='manual receipt already reversed';
  end if;

  update quran_academy.payments set reversed_amount=amount
    where id=payment_row.id and academy_id=p_academy_id;
  insert into quran_academy.finance_ledger_entries(
    academy_id,invoice_id,student_id,payment_id,entry_type,amount,currency,reference,
    reason,source_entry_id,idempotency_key,created_by
  ) values (
    p_academy_id,source_row.invoice_id,source_row.student_id,payment_row.id,'reversal',
    -source_row.amount,source_row.currency,btrim(p_reference),btrim(p_reason),
    source_row.id,btrim(p_idempotency_key),(select auth.uid())
  ) returning id into reversal_id;

  select amount into invoice_total from quran_academy.invoices
    where id=source_row.invoice_id and academy_id=p_academy_id for update;
  select coalesce(sum(amount-reversed_amount),0) into paid_total
    from quran_academy.payments where academy_id=p_academy_id and invoice_id=source_row.invoice_id;
  update quran_academy.invoices set status=case
    when paid_total>=invoice_total then 'paid'
    when paid_total>0 then 'partially_paid'
    else 'issued' end
    where id=source_row.invoice_id and academy_id=p_academy_id;
  return reversal_id;
end;
$;
revoke all on function quran_academy.reverse_manual_invoice_payment(uuid,uuid,text,text,text) from public,anon;
grant execute on function quran_academy.reverse_manual_invoice_payment(uuid,uuid,text,text,text) to authenticated;

commit;
);
alter table quran_academy.payments
  add constraint payments_currency_iso3_check check(currency ~ '^[A-Z]{3}
  p_academy_id uuid,p_invoice_id uuid,p_amount numeric,p_reference text,
  p_reason text,p_idempotency_key text
) returns uuid
language plpgsql
security definer
set search_path=''
as $
declare
  invoice_row quran_academy.invoices%rowtype;
  already_recorded uuid;
  paid_total numeric(12,2);
  ledger_id uuid;
  payment_row_id uuid;
begin
  if not private.is_academy_admin(p_academy_id) then
    raise exception using errcode='42501',message='academy admin access required';
  end if;
  if p_amount is null or p_amount<=0
     or length(btrim(coalesce(p_reference,''))) not between 1 and 160
     or length(btrim(coalesce(p_reason,''))) not between 1 and 500
     or length(btrim(coalesce(p_idempotency_key,''))) not between 8 and 180 then
    raise exception using errcode='22023',message='invalid manual payment details';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_academy_id::text||':'||btrim(p_idempotency_key),0));
  select id into already_recorded from quran_academy.finance_ledger_entries
    where academy_id=p_academy_id and idempotency_key=btrim(p_idempotency_key);
  if already_recorded is not null then return already_recorded; end if;

  select * into invoice_row from quran_academy.invoices
    where academy_id=p_academy_id and id=p_invoice_id for update;
  if not found then raise exception using errcode='22023',message='invoice not found'; end if;
  if invoice_row.status not in ('issued','partially_paid') then
    raise exception using errcode='22023',message='invoice is not open for manual settlement';
  end if;
  if invoice_row.currency is null or invoice_row.currency !~ '^[A-Z]{3} then
    raise exception using errcode='22023',message='invoice currency must be explicitly set';
  end if;
  select coalesce(sum(amount-reversed_amount),0) into paid_total from quran_academy.payments
    where academy_id=p_academy_id and invoice_id=p_invoice_id;
  if p_amount>invoice_row.amount-paid_total then
    raise exception using errcode='22023',message='manual payment exceeds invoice balance';
  end if;

  insert into quran_academy.payments(
    academy_id,invoice_id,amount,currency,method,reference,recorded_by
  ) values (
    p_academy_id,p_invoice_id,p_amount,invoice_row.currency,'manual_record',
    btrim(p_reference),(select auth.uid())
  ) returning id into payment_row_id;
  paid_total:=paid_total+p_amount;
  update quran_academy.invoices set
    status=case when paid_total>=invoice_row.amount then 'paid' else 'partially_paid' end
    where academy_id=p_academy_id and id=p_invoice_id;

  insert into quran_academy.finance_ledger_entries(
    academy_id,invoice_id,student_id,payment_id,entry_type,amount,currency,reference,reason,
    idempotency_key,created_by
  ) values (
    p_academy_id,p_invoice_id,invoice_row.student_id,payment_row_id,'manual_receipt',p_amount,
    invoice_row.currency,btrim(p_reference),btrim(p_reason),btrim(p_idempotency_key),(select auth.uid())
  ) returning id into ledger_id;
  return ledger_id;
end;
$;
revoke all on function quran_academy.record_manual_invoice_payment(uuid,uuid,numeric,text,text,text) from public,anon;
grant execute on function quran_academy.record_manual_invoice_payment(uuid,uuid,numeric,text,text,text) to authenticated;

create or replace function quran_academy.reverse_manual_invoice_payment(
  p_academy_id uuid,p_source_entry_id uuid,p_reference text,p_reason text,p_idempotency_key text
) returns uuid
language plpgsql
security definer
set search_path=''
as $
declare
  source_row quran_academy.finance_ledger_entries%rowtype;
  payment_row quran_academy.payments%rowtype;
  paid_total numeric(12,2);
  invoice_total numeric(12,2);
  reversal_id uuid;
  existing_id uuid;
begin
  if not private.is_academy_admin(p_academy_id) then
    raise exception using errcode='42501',message='academy admin access required';
  end if;
  if length(btrim(coalesce(p_reference,''))) not between 1 and 160
     or length(btrim(coalesce(p_reason,''))) not between 1 and 500
     or length(btrim(coalesce(p_idempotency_key,''))) not between 8 and 180 then
    raise exception using errcode='22023',message='invalid reversal details';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_academy_id::text||':'||btrim(p_idempotency_key),0));
  select id into existing_id from quran_academy.finance_ledger_entries
    where academy_id=p_academy_id and idempotency_key=btrim(p_idempotency_key);
  if existing_id is not null then return existing_id; end if;

  select * into source_row from quran_academy.finance_ledger_entries
    where id=p_source_entry_id and academy_id=p_academy_id for update;
  if not found or source_row.entry_type<>'manual_receipt' or source_row.payment_id is null then
    raise exception using errcode='22023',message='original manual receipt not found';
  end if;
  select * into payment_row from quran_academy.payments
    where id=source_row.payment_id and academy_id=p_academy_id for update;
  if not found or payment_row.reversed_amount<>0 then
    raise exception using errcode='23505',message='manual receipt already reversed';
  end if;

  update quran_academy.payments set reversed_amount=amount
    where id=payment_row.id and academy_id=p_academy_id;
  insert into quran_academy.finance_ledger_entries(
    academy_id,invoice_id,student_id,payment_id,entry_type,amount,currency,reference,
    reason,source_entry_id,idempotency_key,created_by
  ) values (
    p_academy_id,source_row.invoice_id,source_row.student_id,payment_row.id,'reversal',
    -source_row.amount,source_row.currency,btrim(p_reference),btrim(p_reason),
    source_row.id,btrim(p_idempotency_key),(select auth.uid())
  ) returning id into reversal_id;

  select amount into invoice_total from quran_academy.invoices
    where id=source_row.invoice_id and academy_id=p_academy_id for update;
  select coalesce(sum(amount-reversed_amount),0) into paid_total
    from quran_academy.payments where academy_id=p_academy_id and invoice_id=source_row.invoice_id;
  update quran_academy.invoices set status=case
    when paid_total>=invoice_total then 'paid'
    when paid_total>0 then 'partially_paid'
    else 'issued' end
    where id=source_row.invoice_id and academy_id=p_academy_id;
  return reversal_id;
end;
$;
revoke all on function quran_academy.reverse_manual_invoice_payment(uuid,uuid,text,text,text) from public,anon;
grant execute on function quran_academy.reverse_manual_invoice_payment(uuid,uuid,text,text,text) to authenticated;

commit;
);

create or replace function private.validate_payment_balance()
returns trigger
language plpgsql
security definer
set search_path=''
as $
declare
  invoice_row quran_academy.invoices%rowtype;
  paid_total numeric(12,2);
begin
  select * into invoice_row from quran_academy.invoices
    where academy_id=new.academy_id and id=new.invoice_id for update;
  if not found then raise exception using errcode='23503',message='invoice not found'; end if;
  if new.currency<>invoice_row.currency then
    raise exception using errcode='23514',message='payment currency must match invoice currency';
  end if;
  select coalesce(sum(amount-reversed_amount),0) into paid_total
    from quran_academy.payments where academy_id=new.academy_id and invoice_id=new.invoice_id;
  if new.amount>invoice_row.amount-paid_total then
    raise exception using errcode='23514',message='payment exceeds the remaining invoice balance';
  end if;
  return new;
end;
$;
revoke all on function private.validate_payment_balance() from public,anon,authenticated;
drop trigger if exists validate_payment_balance on quran_academy.payments;
create trigger validate_payment_balance before insert on quran_academy.payments
for each row execute function private.validate_payment_balance();

create or replace function quran_academy.record_manual_invoice_payment(
  p_academy_id uuid,p_invoice_id uuid,p_amount numeric,p_reference text,
  p_reason text,p_idempotency_key text
) returns uuid
language plpgsql
security definer
set search_path=''
as $
declare
  invoice_row quran_academy.invoices%rowtype;
  already_recorded uuid;
  paid_total numeric(12,2);
  ledger_id uuid;
  payment_row_id uuid;
begin
  if not private.is_academy_admin(p_academy_id) then
    raise exception using errcode='42501',message='academy admin access required';
  end if;
  if p_amount is null or p_amount<=0
     or length(btrim(coalesce(p_reference,''))) not between 1 and 160
     or length(btrim(coalesce(p_reason,''))) not between 1 and 500
     or length(btrim(coalesce(p_idempotency_key,''))) not between 8 and 180 then
    raise exception using errcode='22023',message='invalid manual payment details';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_academy_id::text||':'||btrim(p_idempotency_key),0));
  select id into already_recorded from quran_academy.finance_ledger_entries
    where academy_id=p_academy_id and idempotency_key=btrim(p_idempotency_key);
  if already_recorded is not null then return already_recorded; end if;

  select * into invoice_row from quran_academy.invoices
    where academy_id=p_academy_id and id=p_invoice_id for update;
  if not found then raise exception using errcode='22023',message='invoice not found'; end if;
  if invoice_row.status not in ('issued','partially_paid') then
    raise exception using errcode='22023',message='invoice is not open for manual settlement';
  end if;
  if invoice_row.currency is null or invoice_row.currency !~ '^[A-Z]{3} then
    raise exception using errcode='22023',message='invoice currency must be explicitly set';
  end if;
  select coalesce(sum(amount-reversed_amount),0) into paid_total from quran_academy.payments
    where academy_id=p_academy_id and invoice_id=p_invoice_id;
  if p_amount>invoice_row.amount-paid_total then
    raise exception using errcode='22023',message='manual payment exceeds invoice balance';
  end if;

  insert into quran_academy.payments(
    academy_id,invoice_id,amount,currency,method,reference,recorded_by
  ) values (
    p_academy_id,p_invoice_id,p_amount,invoice_row.currency,'manual_record',
    btrim(p_reference),(select auth.uid())
  ) returning id into payment_row_id;
  paid_total:=paid_total+p_amount;
  update quran_academy.invoices set
    status=case when paid_total>=invoice_row.amount then 'paid' else 'partially_paid' end
    where academy_id=p_academy_id and id=p_invoice_id;

  insert into quran_academy.finance_ledger_entries(
    academy_id,invoice_id,student_id,payment_id,entry_type,amount,currency,reference,reason,
    idempotency_key,created_by
  ) values (
    p_academy_id,p_invoice_id,invoice_row.student_id,payment_row_id,'manual_receipt',p_amount,
    invoice_row.currency,btrim(p_reference),btrim(p_reason),btrim(p_idempotency_key),(select auth.uid())
  ) returning id into ledger_id;
  return ledger_id;
end;
$;
revoke all on function quran_academy.record_manual_invoice_payment(uuid,uuid,numeric,text,text,text) from public,anon;
grant execute on function quran_academy.record_manual_invoice_payment(uuid,uuid,numeric,text,text,text) to authenticated;

create or replace function quran_academy.reverse_manual_invoice_payment(
  p_academy_id uuid,p_source_entry_id uuid,p_reference text,p_reason text,p_idempotency_key text
) returns uuid
language plpgsql
security definer
set search_path=''
as $
declare
  source_row quran_academy.finance_ledger_entries%rowtype;
  payment_row quran_academy.payments%rowtype;
  paid_total numeric(12,2);
  invoice_total numeric(12,2);
  reversal_id uuid;
  existing_id uuid;
begin
  if not private.is_academy_admin(p_academy_id) then
    raise exception using errcode='42501',message='academy admin access required';
  end if;
  if length(btrim(coalesce(p_reference,''))) not between 1 and 160
     or length(btrim(coalesce(p_reason,''))) not between 1 and 500
     or length(btrim(coalesce(p_idempotency_key,''))) not between 8 and 180 then
    raise exception using errcode='22023',message='invalid reversal details';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_academy_id::text||':'||btrim(p_idempotency_key),0));
  select id into existing_id from quran_academy.finance_ledger_entries
    where academy_id=p_academy_id and idempotency_key=btrim(p_idempotency_key);
  if existing_id is not null then return existing_id; end if;

  select * into source_row from quran_academy.finance_ledger_entries
    where id=p_source_entry_id and academy_id=p_academy_id for update;
  if not found or source_row.entry_type<>'manual_receipt' or source_row.payment_id is null then
    raise exception using errcode='22023',message='original manual receipt not found';
  end if;
  select * into payment_row from quran_academy.payments
    where id=source_row.payment_id and academy_id=p_academy_id for update;
  if not found or payment_row.reversed_amount<>0 then
    raise exception using errcode='23505',message='manual receipt already reversed';
  end if;

  update quran_academy.payments set reversed_amount=amount
    where id=payment_row.id and academy_id=p_academy_id;
  insert into quran_academy.finance_ledger_entries(
    academy_id,invoice_id,student_id,payment_id,entry_type,amount,currency,reference,
    reason,source_entry_id,idempotency_key,created_by
  ) values (
    p_academy_id,source_row.invoice_id,source_row.student_id,payment_row.id,'reversal',
    -source_row.amount,source_row.currency,btrim(p_reference),btrim(p_reason),
    source_row.id,btrim(p_idempotency_key),(select auth.uid())
  ) returning id into reversal_id;

  select amount into invoice_total from quran_academy.invoices
    where id=source_row.invoice_id and academy_id=p_academy_id for update;
  select coalesce(sum(amount-reversed_amount),0) into paid_total
    from quran_academy.payments where academy_id=p_academy_id and invoice_id=source_row.invoice_id;
  update quran_academy.invoices set status=case
    when paid_total>=invoice_total then 'paid'
    when paid_total>0 then 'partially_paid'
    else 'issued' end
    where id=source_row.invoice_id and academy_id=p_academy_id;
  return reversal_id;
end;
$;
revoke all on function quran_academy.reverse_manual_invoice_payment(uuid,uuid,text,text,text) from public,anon;
grant execute on function quran_academy.reverse_manual_invoice_payment(uuid,uuid,text,text,text) to authenticated;

commit;
