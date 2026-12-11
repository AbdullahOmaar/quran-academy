-- Balance ledger, certificates, supervision audit (owner 2026-12-11 04:14).
-- Ledger rows are append-only movements; balance is their sum.
create table if not exists quran_academy.session_balance_movements (
  id uuid primary key default gen_random_uuid(), tenant_id uuid not null,
  student_profile_id uuid not null,
  kind text not null check (kind in ('purchase','session_approved','early_cancel_refund','late_cancel_deduct','excused_absence_makeup','unexcused_absence_deduct')),
  delta int not null, note text, created_at timestamptz not null default now());
create table if not exists quran_academy.certificates (
  id uuid primary key default gen_random_uuid(), tenant_id uuid not null,
  student_profile_id uuid not null, scope text not null, grade text not null,
  issued_by uuid, issued_at timestamptz, created_at timestamptz not null default now());
create table if not exists quran_academy.supervision_audit (
  id uuid primary key default gen_random_uuid(), tenant_id uuid not null,
  supervisor_id uuid not null, halaqa_id uuid, entered_at timestamptz not null default now(),
  token_kind text not null default 'daily_temporary');
alter table quran_academy.session_balance_movements enable row level security;
alter table quran_academy.certificates enable row level security;
alter table quran_academy.supervision_audit enable row level security;
drop policy if exists qa_balance_member on quran_academy.session_balance_movements;
create policy qa_balance_member on quran_academy.session_balance_movements for select to authenticated using (quran_academy.is_member(tenant_id));
drop policy if exists qa_balance_insert on quran_academy.session_balance_movements;
create policy qa_balance_insert on quran_academy.session_balance_movements for insert to authenticated with check (quran_academy.is_member(tenant_id));
drop policy if exists qa_certificates_member on quran_academy.certificates;
create policy qa_certificates_member on quran_academy.certificates for all to authenticated using (quran_academy.is_member(tenant_id)) with check (quran_academy.is_member(tenant_id));
drop policy if exists qa_supervision_member on quran_academy.supervision_audit;
create policy qa_supervision_member on quran_academy.supervision_audit for all to authenticated using (quran_academy.is_member(tenant_id)) with check (quran_academy.is_member(tenant_id));
grant select, insert on quran_academy.session_balance_movements to authenticated;
grant select, insert, update, delete on quran_academy.certificates, quran_academy.supervision_audit to authenticated;
