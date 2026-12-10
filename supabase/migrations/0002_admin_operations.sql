-- Werd admin operations (owner order 2026-12-10 20:01): attendance, finance,
-- live supervision, settings, audit. Extends 0001; RLS membership-bounded.
-- Apply only after review (Refaat) + isolation test, same gate as 0001.
create table if not exists quran_academy.attendance_records (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  halaqa_id uuid not null,
  student_profile_id uuid not null,
  session_date date not null default current_date,
  status text not null check (status in ('present','absent','excused','late')),
  recorded_by uuid,
  created_at timestamptz not null default now(),
  unique (tenant_id, halaqa_id, student_profile_id, session_date),
  foreign key (tenant_id, halaqa_id) references quran_academy.halaqat(tenant_id, id),
  foreign key (tenant_id, student_profile_id) references quran_academy.student_profiles(tenant_id, id)
);
create table if not exists quran_academy.invoices (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references quran_academy.tenants(id),
  student_profile_id uuid not null,
  period text not null,
  amount_egp numeric(10,2) not null check (amount_egp >= 0),
  due_date date,
  status text not null default 'pending' check (status in ('pending','paid','overdue','waived')),
  created_at timestamptz not null default now(),
  unique (tenant_id, id),
  foreign key (tenant_id, student_profile_id) references quran_academy.student_profiles(tenant_id, id)
);
create table if not exists quran_academy.payments (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  invoice_id uuid not null,
  amount_egp numeric(10,2) not null check (amount_egp > 0),
  method text not null default 'transfer' check (method in ('cash','transfer','wallet','other')),
  proof_url text,
  status text not null default 'pending_review' check (status in ('pending_review','confirmed','rejected')),
  created_at timestamptz not null default now(),
  foreign key (tenant_id, invoice_id) references quran_academy.invoices(tenant_id, id)
);
create table if not exists quran_academy.live_sessions (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  halaqa_id uuid not null,
  provider text,
  join_url text,
  starts_at timestamptz not null,
  status text not null default 'scheduled' check (status in ('scheduled','live','ended','cancelled')),
  foreign key (tenant_id, halaqa_id) references quran_academy.halaqat(tenant_id, id)
);
create table if not exists quran_academy.tenant_settings (
  tenant_id uuid primary key references quran_academy.tenants(id),
  whatsapp_notifications boolean not null default true,
  offline_recitation boolean not null default true,
  updated_at timestamptz not null default now()
);
create table if not exists quran_academy.audit_log (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references quran_academy.tenants(id),
  actor_person_id uuid,
  action text not null,
  entity text not null,
  entity_id uuid,
  created_at timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['attendance_records','invoices','payments','live_sessions','tenant_settings','audit_log']
  loop
    execute format('alter table quran_academy.%I enable row level security', t);
    execute format('drop policy if exists qa_admin_rw on quran_academy.%I', t);
    execute format(
      'create policy qa_admin_rw on quran_academy.%I for all to authenticated '
      'using (quran_academy.is_member(tenant_id)) with check (quran_academy.is_member(tenant_id))', t);
  end loop;
end $$;

grant select, insert, update, delete on
  quran_academy.attendance_records, quran_academy.invoices, quran_academy.payments,
  quran_academy.live_sessions, quran_academy.tenant_settings, quran_academy.audit_log
  to authenticated;
