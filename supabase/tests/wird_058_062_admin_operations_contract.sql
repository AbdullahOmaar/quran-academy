-- WIRD-058..062 database contract: audit immutability, manual ledger and templates.
do $$
declare
  rel text;
  rls boolean;
  trigger_count integer;
  policy_count integer;
begin
  select relrowsecurity into rls from pg_class where oid='quran_academy.finance_ledger_entries'::regclass;
  if not coalesce(rls,false) then raise exception 'finance ledger must have RLS enabled'; end if;
  select relrowsecurity into rls from pg_class where oid='quran_academy.certificate_templates'::regclass;
  if not coalesce(rls,false) then raise exception 'certificate templates must have RLS enabled'; end if;

  if not has_table_privilege('authenticated','quran_academy.finance_ledger_entries','SELECT')
     or has_table_privilege('authenticated','quran_academy.finance_ledger_entries','UPDATE')
     or has_table_privilege('authenticated','quran_academy.finance_ledger_entries','DELETE') then
    raise exception 'authenticated finance ledger privileges must be read/append only';
  end if;
  if not has_table_privilege('authenticated','quran_academy.certificate_templates','SELECT')
     or not has_table_privilege('authenticated','quran_academy.certificate_templates','INSERT')
     or not has_table_privilege('authenticated','quran_academy.certificate_templates','UPDATE')
     or has_table_privilege('authenticated','quran_academy.certificate_templates','DELETE') then
    raise exception 'certificate templates must be editable but not deletable by authenticated clients';
  end if;
  if has_table_privilege('authenticated','quran_academy.audit_logs','INSERT')
     or has_table_privilege('authenticated','quran_academy.audit_logs','UPDATE')
     or has_table_privilege('authenticated','quran_academy.audit_logs','DELETE') then
    raise exception 'audit logs must not be client writable';
  end if;

  select count(*) into trigger_count
  from pg_trigger t
  join pg_class c on c.oid=t.tgrelid
  join pg_namespace n on n.oid=c.relnamespace
  where n.nspname='quran_academy' and c.relname in
    ('sessions','plans','invoices','payments','academy_memberships','recitation_assessments')
    and t.tgname='audit_sensitive_change' and not t.tgisinternal;
  if trigger_count < 5 then raise exception 'expected audit triggers on existing sensitive tables; got %',trigger_count; end if;

  select count(*) into trigger_count from pg_trigger
  where tgrelid='quran_academy.audit_logs'::regclass
    and tgname='audit_logs_immutable' and not tgisinternal;
  if trigger_count <> 1 then raise exception 'audit immutability trigger missing'; end if;

  if not exists(select 1 from information_schema.columns
    where table_schema='quran_academy' and table_name='audit_logs' and column_name='reason') then
    raise exception 'audit reason column missing';
  end if;
  select count(*) into trigger_count from pg_trigger
    where tgrelid='quran_academy.finance_ledger_entries'::regclass
      and tgname='audit_sensitive_change' and not tgisinternal;
  if trigger_count<>1 then raise exception 'finance ledger audit trigger missing'; end if;
  select count(*) into trigger_count from pg_trigger
    where tgrelid='quran_academy.certificate_templates'::regclass
      and tgname='audit_sensitive_change' and not tgisinternal;
  if trigger_count<>1 then raise exception 'certificate template audit trigger missing'; end if;
  if not exists(select 1 from pg_constraint
    where conrelid='quran_academy.payments'::regclass
      and conname='payments_reversed_amount_lte_amount_check') then
    raise exception 'payment reversal amount must not exceed original payment';
  end if;

  if to_regprocedure('quran_academy.record_manual_finance_entry(uuid,text,numeric,text,text,text,text,uuid,uuid,uuid,uuid)') is null
     or to_regprocedure('quran_academy.record_manual_invoice_payment(uuid,uuid,numeric,text,text,text)') is null
     or to_regprocedure('quran_academy.reverse_manual_invoice_payment(uuid,uuid,text,text,text)') is null then
    raise exception 'manual finance ledger RPCs missing';
  end if;
  if (select column_default from information_schema.columns where table_schema='quran_academy' and table_name='invoices' and column_name='currency') is not null
     or (select column_default from information_schema.columns where table_schema='quran_academy' and table_name='payments' and column_name='currency') is not null then
    raise exception 'invoice and payment currency must not have an implicit default';
  end if;
  select count(*) into trigger_count from pg_trigger
    where tgrelid='quran_academy.finance_ledger_entries'::regclass and tgname='finance_ledger_immutable' and not tgisinternal;
  if trigger_count<>1 then raise exception 'finance ledger immutability trigger missing'; end if;
  select count(*) into trigger_count from pg_trigger
    where tgrelid='quran_academy.payments'::regclass and tgname='validate_payment_balance' and not tgisinternal;
  if trigger_count<>1 then raise exception 'payment balance/currency trigger missing'; end if;
  if to_regclass('quran_academy.finance_ledger_one_reversal_idx') is null then
    raise exception 'one-reversal uniqueness index missing';
  end if;
  if to_regclass('quran_academy.certificate_templates_one_default_idx') is null then
    raise exception 'one-default certificate template index missing';
  end if;
end $$;

do $$
begin
  if (select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace
      where n.nspname='quran_academy' and c.relkind='r') <> 55 then
    raise exception 'expected 55 quran_academy tables after WIRD-058..062 migration';
  end if;
end $$;
