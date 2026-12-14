-- Safe directory view plus cloud certificates and social profile records.
begin;
alter table quran_academy.teachers add column if not exists meeting_url text,
 add column if not exists meeting_provider text not null default 'zoom'
 check (meeting_provider in ('zoom','meet'));
create table if not exists quran_academy.certificates (
 id uuid primary key default gen_random_uuid(), academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 student_id uuid not null, title text not null check (length(btrim(title)) between 2 and 180),
 certificate_code text not null, issued_by uuid not null references quran_academy.profiles(id),
 issued_at timestamptz not null default now(), file_path text, created_at timestamptz not null default now(),
 unique (academy_id,id), unique (academy_id,certificate_code),
 foreign key (academy_id,student_id) references quran_academy.students(academy_id,id)
);
create table if not exists quran_academy.profile_social_posts (
 id uuid primary key default gen_random_uuid(), academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 owner_user_id uuid not null references quran_academy.profiles(id) on delete cascade,
 body text not null check (length(btrim(body)) between 1 and 3000),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique (academy_id,id)
);
create table if not exists quran_academy.profile_social_videos (
 id uuid primary key default gen_random_uuid(), academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 owner_user_id uuid not null references quran_academy.profiles(id) on delete cascade,
 title text not null check (length(btrim(title)) between 2 and 180),
 video_url text not null check (video_url ~ '^https://(www\\.)?(youtube\\.com|youtu\\.be)/'),
 is_intro boolean not null default false, sort_order integer not null default 0,
 created_at timestamptz not null default now(), unique (academy_id,id)
);
alter table quran_academy.certificates enable row level security;
alter table quran_academy.profile_social_posts enable row level security;
alter table quran_academy.profile_social_videos enable row level security;
create policy certificates_admin_manage on quran_academy.certificates for all to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));
create policy certificates_scoped_read on quran_academy.certificates for select to authenticated using (private.is_student_self(academy_id,student_id) or private.is_teacher_assigned(academy_id,student_id));
create policy profile_posts_owner_manage on quran_academy.profile_social_posts for all to authenticated using (owner_user_id=(select auth.uid()) and private.is_academy_member(academy_id)) with check (owner_user_id=(select auth.uid()) and private.is_academy_member(academy_id));
create policy profile_posts_admin_read on quran_academy.profile_social_posts for select to authenticated using (private.is_academy_admin(academy_id));
create policy profile_videos_owner_manage on quran_academy.profile_social_videos for all to authenticated using (owner_user_id=(select auth.uid()) and private.is_academy_member(academy_id)) with check (owner_user_id=(select auth.uid()) and private.is_academy_member(academy_id));
create policy profile_videos_admin_read on quran_academy.profile_social_videos for select to authenticated using (private.is_academy_admin(academy_id));
grant select,insert,update,delete on quran_academy.certificates to authenticated;
grant select,insert,update,delete on quran_academy.profile_social_posts to authenticated;
grant select,insert,update,delete on quran_academy.profile_social_videos to authenticated;
create or replace view quran_academy.academy_people_directory with (security_barrier=true) as
select m.academy_id,m.user_id as auth_user_id,m.role::text as role,p.full_name,
 case when private.is_academy_admin(m.academy_id) then u.email else null end as email,
 s.id as student_id,t.id as teacher_id,coalesce(s.is_active,false) as person_active,
 coalesce(t.is_active,false) as teacher_active,t.meeting_url,t.meeting_provider
from quran_academy.academy_memberships m
join quran_academy.profiles p on p.id=m.user_id join auth.users u on u.id=m.user_id
left join quran_academy.students s on s.academy_id=m.academy_id and s.membership_id=m.id
left join quran_academy.teachers t on t.academy_id=m.academy_id and t.membership_id=m.id
where m.is_active and private.is_academy_member(m.academy_id)
 and (private.is_academy_admin(m.academy_id) or m.user_id=(select auth.uid())
  or (s.id is not null and private.can_read_student(m.academy_id,s.id))
  or (t.id is not null and exists(select 1 from quran_academy.sessions x where x.academy_id=m.academy_id and x.teacher_id=t.id and private.can_read_student(x.academy_id,x.student_id))));
grant select on quran_academy.academy_people_directory to authenticated;
commit;