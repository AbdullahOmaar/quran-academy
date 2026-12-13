-- Group 6 / finance: persist manual transfer proofs and settle invoices atomically.
create table if not exists quran_academy.payment_submissions (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 invoice_id uuid not null,
 student_id uuid not null,
 amount numeric(12,2) not null check (amount > 0),
 method text not null default 'manual_transfer',
 reference text not null check (char_length(btrim(reference)) between 1 and 160),
 status text not null default 'pending' check (status in ('pending','accepted','rejected')),
 submitted_by uuid not null references quran_academy.profiles(id),
 reviewed_by uuid references quran_academy.profiles(id),
 created_at timestamptz not null default now(),
 reviewed_at timestamptz,
 foreign key (academy_id,invoice_id) references quran_academy.invoices(academy_id,id),
 foreign key (academy_id,student_id) references quran_academy.students(academy_id,id)
);
create index if not exists payment_submissions_invoice_created_idx
 on quran_academy.payment_submissions(academy_id,invoice_id,created_at desc);
alter table quran_academy.payment_submissions enable row level security;
drop policy if exists "students and admins read payment submissions" on quran_academy.payment_submissions;
create policy "students and admins read payment submissions" on quran_academy.payment_submissions
 for select to authenticated using (
  private.is_academy_admin(academy_id) or private.is_student_self(academy_id,student_id)
 );
drop policy if exists "students submit own payment proofs" on quran_academy.payment_submissions;
create policy "students submit own payment proofs" on quran_academy.payment_submissions
 for insert to authenticated with check (
  submitted_by=(select auth.uid()) and status='pending'
  and reviewed_by is null and reviewed_at is null
  and private.is_student_self(academy_id,student_id)
  and exists(select 1 from quran_academy.invoices i
   where i.id=invoice_id and i.academy_id=payment_submissions.academy_id
    and i.student_id=payment_submissions.student_id and i.status in ('issued','partially_paid')
    and amount <= i.amount)
 );
drop policy if exists "admins review payment submissions" on quran_academy.payment_submissions;
create policy "admins review payment submissions" on quran_academy.payment_submissions
 for update to authenticated using (private.is_academy_admin(academy_id))
 with check (private.is_academy_admin(academy_id));
create or replace function quran_academy.review_payment_submission(target_submission uuid, approve boolean)
returns void language plpgsql security definer set search_path = ''
as $$
declare
 row_data quran_academy.payment_submissions%rowtype;
 invoice_total numeric(12,2);
 paid_total numeric(12,2);
begin
 select * into row_data from quran_academy.payment_submissions
 where id=target_submission for update;
 if not found then raise exception 'Payment proof not found'; end if;
 if not private.is_academy_admin(row_data.academy_id) then raise exception 'Admin permission required'; end if;
 if row_data.status<>'pending' then raise exception 'Payment proof already reviewed'; end if;
 if approve then
  select amount into invoice_total from quran_academy.invoices
   where id=row_data.invoice_id and academy_id=row_data.academy_id and student_id=row_data.student_id
   for update;
  if invoice_total is null then raise exception 'Invoice not found'; end if;
  insert into quran_academy.payments(academy_id,invoice_id,amount,currency,method,reference,recorded_by)
   select row_data.academy_id,row_data.invoice_id,row_data.amount,i.currency,row_data.method,row_data.reference,(select auth.uid())
   from quran_academy.invoices i where i.id=row_data.invoice_id and i.academy_id=row_data.academy_id;
  select coalesce(sum(amount),0) into paid_total from quran_academy.payments
   where academy_id=row_data.academy_id and invoice_id=row_data.invoice_id;
  update quran_academy.invoices set status=case when paid_total>=invoice_total then 'paid' else 'partially_paid' end
   where id=row_data.invoice_id and academy_id=row_data.academy_id;
  update quran_academy.payment_submissions set status='accepted',reviewed_by=(select auth.uid()),reviewed_at=now()
   where id=target_submission;
 else
  update quran_academy.payment_submissions set status='rejected',reviewed_by=(select auth.uid()),reviewed_at=now()
   where id=target_submission;
 end if;
end;
$$;
revoke all on function quran_academy.review_payment_submission(uuid,boolean) from public,anon;
grant execute on function quran_academy.review_payment_submission(uuid,boolean) to authenticated;
