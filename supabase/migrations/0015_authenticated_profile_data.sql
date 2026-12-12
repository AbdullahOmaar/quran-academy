begin;

alter table quran_academy.student_profiles
  add column if not exists bio text,
  add column if not exists age_years integer check (age_years is null or age_years between 3 and 120),
  add column if not exists country text,
  add column if not exists languages text[] not null default '{}',
  add column if not exists learning_goal text,
  add column if not exists level text;

alter table quran_academy.teacher_profiles
  add column if not exists bio text,
  add column if not exists age_years integer check (age_years is null or age_years between 18 and 100),
  add column if not exists country text,
  add column if not exists languages text[] not null default '{}',
  add column if not exists experience_years integer check (experience_years is null or experience_years between 0 and 80),
  add column if not exists ijazat text[] not null default '{}',
  add column if not exists services text[] not null default '{}';

create table if not exists quran_academy.teacher_profile_posts (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  teacher_profile_id uuid not null,
  body text not null check (length(trim(body)) between 1 and 3000),
  status text not null default 'pending_review' check (status in ('pending_review','approved','rejected','changes_requested')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by_person_id uuid,
  unique (tenant_id,id),
  foreign key (tenant_id,teacher_profile_id) references quran_academy.teacher_profiles(tenant_id,id)
);
create index if not exists teacher_profile_posts_public_idx
  on quran_academy.teacher_profile_posts(tenant_id,teacher_profile_id,created_at desc)
  where status='approved';
alter table quran_academy.teacher_profile_posts enable row level security;

drop policy if exists qa_teacher_posts_read on quran_academy.teacher_profile_posts;
create policy qa_teacher_posts_read on quran_academy.teacher_profile_posts for select to authenticated
  using (
    quran_academy.qa_is_admin(tenant_id)
    or quran_academy.qa_teacher_owns(tenant_id,teacher_profile_id)
    or (status='approved' and exists(
      select 1 from quran_academy.halaqat h
      join quran_academy.halaqa_students hs on hs.tenant_id=h.tenant_id and hs.halaqa_id=h.id
      where h.tenant_id=teacher_profile_posts.tenant_id
        and h.teacher_profile_id=teacher_profile_posts.teacher_profile_id
        and quran_academy.qa_student_owns(hs.tenant_id,hs.student_profile_id)
    ))
  );
drop policy if exists qa_teacher_posts_insert on quran_academy.teacher_profile_posts;
create policy qa_teacher_posts_insert on quran_academy.teacher_profile_posts for insert to authenticated
  with check (
    quran_academy.qa_teacher_owns(tenant_id,teacher_profile_id)
    and status='pending_review'
  );
drop policy if exists qa_teacher_posts_admin_update on quran_academy.teacher_profile_posts;
create policy qa_teacher_posts_admin_update on quran_academy.teacher_profile_posts for update to authenticated
  using (quran_academy.qa_is_admin(tenant_id))
  with check (quran_academy.qa_is_admin(tenant_id));

grant select,insert,update on quran_academy.teacher_profile_posts to authenticated;
grant select,update on quran_academy.student_profiles to authenticated;
grant select,update on quran_academy.teacher_profiles to authenticated;
commit;
