-- Quran Academy Core Platform (owner order 2026-12-10: deploy DB/backend now)
-- Dedicated schema quran_academy; QOS-004 amendments incl. P0 identity integrity.
create schema if not exists quran_academy;
create extension if not exists pgcrypto;

create table if not exists quran_academy.persons (
  id uuid primary key default gen_random_uuid(),
  display_name text not null,
  created_at timestamptz not null default now()
);
create table if not exists quran_academy.user_accounts (
  person_id uuid primary key references quran_academy.persons(id),
  auth_user_id uuid unique not null
);
create table if not exists quran_academy.tenants (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('academy','independent_teacher_workspace')),
  name text not null,
  created_at timestamptz not null default now()
);
create table if not exists quran_academy.branches (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references quran_academy.tenants(id),
  name text not null,
  unique (tenant_id, id)
);
create table if not exists quran_academy.tenant_memberships (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references quran_academy.tenants(id),
  person_id uuid not null references quran_academy.persons(id),
  role text not null check (role in ('owner','admin','teacher','assistant','student','guardian')),
  branch_scope_id uuid,
  status text not null default 'active' check (status in ('active','suspended','ended')),
  unique (tenant_id, id),
  unique (tenant_id, id, person_id, role),
  foreign key (tenant_id, branch_scope_id) references quran_academy.branches(tenant_id, id)
);
create table if not exists quran_academy.student_profiles (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  membership_id uuid not null,
  person_id uuid not null,
  role text not null default 'student' check (role = 'student'),
  plan text,
  unique (tenant_id, id),
  unique (tenant_id, id, person_id),
  foreign key (tenant_id, membership_id, person_id, role)
    references quran_academy.tenant_memberships(tenant_id, id, person_id, role)
);
create table if not exists quran_academy.teacher_profiles (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  membership_id uuid not null,
  person_id uuid not null,
  role text not null default 'teacher' check (role = 'teacher'),
  unique (tenant_id, id),
  foreign key (tenant_id, membership_id, person_id, role)
    references quran_academy.tenant_memberships(tenant_id, id, person_id, role)
);
create table if not exists quran_academy.guardian_relationships (
  id uuid primary key default gen_random_uuid(),
  guardian_person_id uuid not null references quran_academy.persons(id),
  student_person_id uuid not null references quran_academy.persons(id),
  unique (id, student_person_id)
);
create table if not exists quran_academy.guardian_access_grants (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  relationship_id uuid not null,
  student_person_id uuid not null,
  student_profile_id uuid not null,
  status text not null default 'active' check (status in ('active','revoked')),
  foreign key (relationship_id, student_person_id)
    references quran_academy.guardian_relationships(id, student_person_id),
  foreign key (tenant_id, student_profile_id, student_person_id)
    references quran_academy.student_profiles(tenant_id, id, person_id)
);
create table if not exists quran_academy.halaqat (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references quran_academy.tenants(id),
  branch_id uuid,
  teacher_profile_id uuid,
  name text not null,
  surah text,
  unique (tenant_id, id),
  foreign key (tenant_id, branch_id) references quran_academy.branches(tenant_id, id),
  foreign key (tenant_id, teacher_profile_id) references quran_academy.teacher_profiles(tenant_id, id)
);
create table if not exists quran_academy.recitations (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  student_profile_id uuid not null,
  teacher_profile_id uuid,
  range_text text not null,
  grade text not null check (grade in ('ممتاز','جيد جدًا','جيد','يحتاج إعادة')),
  status text not null default 'approved' check (status in ('submitted','approved','cancelled')),
  created_at timestamptz not null default now(),
  foreign key (tenant_id, student_profile_id) references quran_academy.student_profiles(tenant_id, id),
  foreign key (tenant_id, teacher_profile_id) references quran_academy.teacher_profiles(tenant_id, id)
);

-- RLS: membership-bounded; branch_scope null = whole tenant only owner/admin.
create or replace function quran_academy.current_person_id() returns uuid
language sql stable security definer set search_path = quran_academy as $$
  select person_id from quran_academy.user_accounts where auth_user_id = auth.uid()
$$;
create or replace function quran_academy.is_member(p_tenant uuid, p_branch uuid default null) returns boolean
language sql stable security definer set search_path = quran_academy as $$
  select exists (
    select 1 from quran_academy.tenant_memberships m
    where m.person_id = quran_academy.current_person_id()
      and m.tenant_id = p_tenant and m.status = 'active'
      and (p_branch is null
           or (m.branch_scope_id is null and m.role in ('owner','admin'))
           or m.branch_scope_id = p_branch)
  )
$$;

do $$
declare t text;
begin
  foreach t in array array['persons','user_accounts','tenants','branches','tenant_memberships','student_profiles','teacher_profiles','guardian_relationships','guardian_access_grants','halaqat','recitations']
  loop
    execute format('alter table quran_academy.%I enable row level security', t);
  end loop;
end $$;

drop policy if exists qa_tenants_read on quran_academy.tenants;
create policy qa_tenants_read on quran_academy.tenants for select to authenticated
  using (quran_academy.is_member(id));
drop policy if exists qa_branches_rw on quran_academy.branches;
create policy qa_branches_rw on quran_academy.branches for all to authenticated
  using (quran_academy.is_member(tenant_id, id))
  with check (quran_academy.is_member(tenant_id, id));
drop policy if exists qa_memberships_read on quran_academy.tenant_memberships;
create policy qa_memberships_read on quran_academy.tenant_memberships for select to authenticated
  using (person_id = quran_academy.current_person_id() or quran_academy.is_member(tenant_id, branch_scope_id));
drop policy if exists qa_students_rw on quran_academy.student_profiles;
create policy qa_students_rw on quran_academy.student_profiles for all to authenticated
  using (quran_academy.is_member(tenant_id))
  with check (quran_academy.is_member(tenant_id));
drop policy if exists qa_teachers_rw on quran_academy.teacher_profiles;
create policy qa_teachers_rw on quran_academy.teacher_profiles for all to authenticated
  using (quran_academy.is_member(tenant_id))
  with check (quran_academy.is_member(tenant_id));
drop policy if exists qa_halaqat_rw on quran_academy.halaqat;
create policy qa_halaqat_rw on quran_academy.halaqat for all to authenticated
  using (quran_academy.is_member(tenant_id, branch_id))
  with check (quran_academy.is_member(tenant_id, branch_id));
drop policy if exists qa_recitations_rw on quran_academy.recitations;
create policy qa_recitations_rw on quran_academy.recitations for all to authenticated
  using (quran_academy.is_member(tenant_id))
  with check (quran_academy.is_member(tenant_id));
drop policy if exists qa_persons_read on quran_academy.persons;
create policy qa_persons_read on quran_academy.persons for select to authenticated
  using (id = quran_academy.current_person_id());
drop policy if exists qa_accounts_read on quran_academy.user_accounts;
create policy qa_accounts_read on quran_academy.user_accounts for select to authenticated
  using (auth_user_id = auth.uid());
drop policy if exists qa_guardian_rel_read on quran_academy.guardian_relationships;
create policy qa_guardian_rel_read on quran_academy.guardian_relationships for select to authenticated
  using (guardian_person_id = quran_academy.current_person_id());
drop policy if exists qa_guardian_grants_read on quran_academy.guardian_access_grants;
create policy qa_guardian_grants_read on quran_academy.guardian_access_grants for select to authenticated
  using (exists (select 1 from quran_academy.guardian_relationships r
                 where r.id = relationship_id and r.guardian_person_id = quran_academy.current_person_id()));

grant usage on schema quran_academy to authenticated, anon;
grant select, insert, update, delete on all tables in schema quran_academy to authenticated;
