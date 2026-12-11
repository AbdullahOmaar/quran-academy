-- Packages/payment, teacher payouts, safeguarding (owner order 2026-12-11 04:14).
-- Apply after review + isolation test, like 0002/0003.
create table if not exists quran_academy.packages (
  id uuid primary key default gen_random_uuid(), tenant_id uuid not null,
  name text not null, sessions int not null check (sessions > 0),
  price_egp numeric(10,2) not null check (price_egp >= 0),
  mode text not null check (mode in ('individual','group')),
  active boolean not null default true, created_at timestamptz not null default now());
create table if not exists quran_academy.teacher_payouts (
  id uuid primary key default gen_random_uuid(), tenant_id uuid not null,
  teacher_profile_id uuid not null, sessions int not null, rate_egp numeric(10,2) not null,
  amount_egp numeric(12,2) generated always as (sessions * rate_egp) stored,
  status text not null default 'due' check (status in ('due','approved','paid')),
  approved_by uuid, paid_at timestamptz, created_at timestamptz not null default now());
create table if not exists quran_academy.safeguarding_reports (
  id uuid primary key default gen_random_uuid(), tenant_id uuid not null,
  reporter_id uuid, about text not null,
  status text not null default 'new' check (status in ('new','reviewing','closed')),
  created_at timestamptz not null default now(), closed_at timestamptz);
alter table quran_academy.packages enable row level security;
alter table quran_academy.teacher_payouts enable row level security;
alter table quran_academy.safeguarding_reports enable row level security;
drop policy if exists qa_packages_member on quran_academy.packages;
create policy qa_packages_member on quran_academy.packages for all to authenticated
  using (quran_academy.is_member(tenant_id)) with check (quran_academy.is_member(tenant_id));
drop policy if exists qa_payouts_member on quran_academy.teacher_payouts;
create policy qa_payouts_member on quran_academy.teacher_payouts for all to authenticated
  using (quran_academy.is_member(tenant_id)) with check (quran_academy.is_member(tenant_id));
drop policy if exists qa_safeguarding_member on quran_academy.safeguarding_reports;
create policy qa_safeguarding_member on quran_academy.safeguarding_reports for all to authenticated
  using (quran_academy.is_member(tenant_id)) with check (quran_academy.is_member(tenant_id));
grant select, insert, update, delete on quran_academy.packages, quran_academy.teacher_payouts, quran_academy.safeguarding_reports to authenticated;
