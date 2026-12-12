-- Wird Academy: clean multi-tenant PostgreSQL foundation.
-- This file is the canonical schema draft. Apply only to the dedicated Wird Supabase project.
-- Phase 1 Quran text/UI can be Hafs while the data model supports multiple riwayat.

create extension if not exists pgcrypto;

create type public.academy_member_role as enum ('owner','admin','teacher','student','guardian');
create type public.session_status as enum ('planned','active','completed','cancelled');
create type public.attendance_status as enum ('present','absent','late','excused');
create type public.learning_record_type as enum ('memorization','revision','recitation');
create type public.approval_status as enum ('pending','approved','rejected');
create type public.postponement_status as enum ('pending','approved','rejected','cancelled');
create type public.session_mode as enum ('in_person','online');

create table public.academies (
 id uuid primary key default gen_random_uuid(),
 name text not null,
 slug text not null unique,
 timezone text not null default 'Africa/Cairo',
 default_riwayah_code text not null default 'hafs',
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);

create table public.branches (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references public.academies(id) on delete cascade,
 name text not null,
 address text,
 is_active boolean not null default true,
 created_at timestamptz not null default now(),
 unique (academy_id,id),
 unique (academy_id,name)
);

create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 full_name text not null,
 phone text,
 avatar_path text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);

create table public.academy_memberships (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references public.academies(id) on delete cascade,
 user_id uuid not null references public.profiles(id) on delete cascade,
 role public.academy_member_role not null,
 branch_id uuid,
 is_active boolean not null default true,
 joined_at timestamptz not null default now(),
 created_by uuid references public.profiles(id),
 unique (academy_id,user_id),
 unique (academy_id,id),
 foreign key (academy_id,branch_id) references public.branches(academy_id,id)
);

create table public.teachers (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references public.academies(id) on delete cascade,
 membership_id uuid not null,
 bio text,
 qualification text,
 riwayah_codes text[] not null default array['hafs']::text[],
 is_active boolean not null default true,
 created_at timestamptz not null default now(),
 unique (academy_id,id),
 unique (academy_id,membership_id),
 foreign key (academy_id,membership_id) references public.academy_memberships(academy_id,id)
);

create table public.students (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references public.academies(id) on delete cascade,
 membership_id uuid not null,
 current_level text,
 started_on date not null default current_date,
 is_active boolean not null default true,
 created_at timestamptz not null default now(),
 unique (academy_id,id),
 unique (academy_id,membership_id),
 foreign key (academy_id,membership_id) references public.academy_memberships(academy_id,id)
);

create table public.guardians (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references public.academies(id) on delete cascade,
 membership_id uuid not null,
 created_at timestamptz not null default now(),
 unique (academy_id,id),
 unique (academy_id,membership_id),
 foreign key (academy_id,membership_id) references public.academy_memberships(academy_id,id)
);

create table public.student_guardians (
 academy_id uuid not null references public.academies(id) on delete cascade,
 student_id uuid not null,
 guardian_id uuid not null,
 relationship text,
 can_view_reports boolean not null default true,
 created_at timestamptz not null default now(),
 primary key (academy_id,student_id,guardian_id),
 foreign key (academy_id,student_id) references public.students(academy_id,id) on delete cascade,
 foreign key (academy_id,guardian_id) references public.guardians(academy_id,id) on delete cascade
);

create table public.halaqat (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references public.academies(id) on delete cascade,
 branch_id uuid,
 name text not null,
 teacher_id uuid,
 capacity integer check (capacity is null or capacity > 0),
 is_active boolean not null default true,
 created_at timestamptz not null default now(),
 unique (academy_id,id),
 foreign key (academy_id,branch_id) references public.branches(academy_id,id),
 foreign key (academy_id,teacher_id) references public.teachers(academy_id,id)
);

create table public.enrollments (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references public.academies(id) on delete cascade,
 student_id uuid not null,
 halaqa_id uuid not null,
 starts_on date not null default current_date,
 ends_on date,
 status text not null default 'active' check (status in ('active','paused','completed','withdrawn')),
 created_at timestamptz not null default now(),
 unique (academy_id,id),
 foreign key (academy_id,student_id) references public.students(academy_id,id),
 foreign key (academy_id,halaqa_id) references public.halaqat(academy_id,id),
 check (ends_on is null or ends_on >= starts_on)
);

create table public.riwayat (
 code text primary key,
 name_ar text not null,
 name_en text,
 is_active boolean not null default true
);
insert into public.riwayat(code,name_ar,name_en) values ('hafs','حفص عن عاصم','Hafs an Asim') on conflict (code) do nothing;

create table public.quran_surahs (
 id smallint primary key check (id between 1 and 114),
 name_ar text not null,
 ayah_count smallint not null check (ayah_count > 0)
);

create table public.quran_ayahs (
 surah_id smallint not null references public.quran_surahs(id),
 ayah_number smallint not null check (ayah_number > 0),
 juz_number smallint check (juz_number between 1 and 30),
 hizb_number smallint check (hizb_number between 1 and 60),
 primary key (surah_id,ayah_number)
);

create table public.learning_records (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references public.academies(id) on delete cascade,
 student_id uuid not null,
 teacher_id uuid,
 record_type public.learning_record_type not null,
 riwayah_code text not null references public.riwayat(code),
 surah_from smallint not null references public.quran_surahs(id),
 ayah_from smallint not null,
 surah_to smallint not null references public.quran_surahs(id),
 ayah_to smallint not null,
 notes text,
 homework text,
 recorded_by uuid not null references public.profiles(id),
 approval_status public.approval_status not null default 'pending',
 approved_by uuid references public.profiles(id),
 approved_at timestamptz,
 client_operation_id uuid,
 created_at timestamptz not null default now(),
 unique (academy_id,id),
 unique (academy_id,client_operation_id),
 foreign key (academy_id,student_id) references public.students(academy_id,id),
 foreign key (academy_id,teacher_id) references public.teachers(academy_id,id),
 foreign key (surah_from,ayah_from) references public.quran_ayahs(surah_id,ayah_number),
 foreign key (surah_to,ayah_to) references public.quran_ayahs(surah_id,ayah_number),
 check ((approval_status='approved' and approved_by is not null and approved_at is not null) or approval_status<>'approved')
);

create table public.recitation_assessments (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references public.academies(id) on delete cascade,
 learning_record_id uuid not null,
 student_id uuid not null,
 teacher_id uuid not null,
 overall_score smallint check (overall_score between 1 and 5),
 memorization_score smallint check (memorization_score between 1 and 5),
 tajweed_score smallint check (tajweed_score between 1 and 5),
 fluency_score smallint check (fluency_score between 1 and 5),
 focus_score smallint check (focus_score between 1 and 5),
 strengths text,
 improvement_notes text,
 homework text,
 created_at timestamptz not null default now(),
 unique (academy_id,id),
 foreign key (academy_id,learning_record_id) references public.learning_records(academy_id,id),
 foreign key (academy_id,student_id) references public.students(academy_id,id),
 foreign key (academy_id,teacher_id) references public.teachers(academy_id,id)
);

create table public.assessment_errors (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references public.academies(id) on delete cascade,
 assessment_id uuid not null,
 surah_id smallint,
 ayah_number smallint,
 error_category text not null,
 correction_note text,
 created_at timestamptz not null default now(),
 foreign key (academy_id,assessment_id) references public.recitation_assessments(academy_id,id) on delete cascade,
 foreign key (surah_id,ayah_number) references public.quran_ayahs(surah_id,ayah_number)
);

create table public.sessions (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references public.academies(id) on delete cascade,
 halaqa_id uuid,
 student_id uuid not null,
 teacher_id uuid not null,
 title text not null,
 mode public.session_mode not null default 'online',
 status public.session_status not null default 'planned',
 starts_at timestamptz not null,
 ends_at timestamptz not null,
 meeting_url text,
 notes text,
 created_by uuid not null references public.profiles(id),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique (academy_id,id),
 foreign key (academy_id,halaqa_id) references public.halaqat(academy_id,id),
 foreign key (academy_id,student_id) references public.students(academy_id,id),
 foreign key (academy_id,teacher_id) references public.teachers(academy_id,id),
 check (ends_at > starts_at)
);

create table public.attendance (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references public.academies(id) on delete cascade,
 session_id uuid not null,
 student_id uuid not null,
 status public.attendance_status not null,
 marked_by uuid not null references public.profiles(id),
 marked_at timestamptz not null default now(),
 notes text,
 client_operation_id uuid,
 unique (academy_id,session_id,student_id),
 unique (academy_id,client_operation_id),
 foreign key (academy_id,session_id) references public.sessions(academy_id,id) on delete cascade,
 foreign key (academy_id,student_id) references public.students(academy_id,id)
);

create table public.postponement_requests (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references public.academies(id) on delete cascade,
 session_id uuid not null,
 requested_by uuid not null references public.profiles(id),
 proposed_starts_at timestamptz,
 reason text not null,
 status public.postponement_status not null default 'pending',
 reviewed_by uuid references public.profiles(id),
 reviewed_at timestamptz,
 decision_note text,
 created_at timestamptz not null default now(),
 foreign key (academy_id,session_id) references public.sessions(academy_id,id),
 check ((status='pending' and reviewed_at is null) or status<>'pending')
);

create table public.teacher_reviews (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references public.academies(id) on delete cascade,
 teacher_id uuid not null,
 student_id uuid not null,
 session_id uuid,
 rating smallint not null check (rating between 1 and 5),
 comment text,
 is_visible boolean not null default false,
 created_at timestamptz not null default now(),
 foreign key (academy_id,teacher_id) references public.teachers(academy_id,id),
 foreign key (academy_id,student_id) references public.students(academy_id,id),
 foreign key (academy_id,session_id) references public.sessions(academy_id,id)
);

create table public.pending_approvals (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references public.academies(id) on delete cascade,
 entity_type text not null,
 entity_id uuid not null,
 submitted_by uuid not null references public.profiles(id),
 status public.approval_status not null default 'pending',
 reviewed_by uuid references public.profiles(id),
 reviewed_at timestamptz,
 note text,
 created_at timestamptz not null default now()
);

create table public.audit_logs (
 id bigint generated always as identity primary key,
 academy_id uuid not null references public.academies(id) on delete cascade,
 actor_id uuid references public.profiles(id),
 action text not null,
 entity_type text not null,
 entity_id uuid,
 before_data jsonb,
 after_data jsonb,
 created_at timestamptz not null default now()
);

create table public.offline_operations (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references public.academies(id) on delete cascade,
 client_operation_id uuid not null,
 operation_type text not null,
 payload jsonb not null,
 status text not null default 'queued' check (status in ('queued','synced','conflict','failed')),
 error_message text,
 created_by uuid not null references public.profiles(id),
 created_at timestamptz not null default now(),
 synced_at timestamptz,
 unique (academy_id,client_operation_id)
);


create table public.quran_ayah_texts (
 riwayah_code text not null references public.riwayat(code),
 surah_id smallint not null,
 ayah_number smallint not null,
 text_ar text not null,
 source_name text,
 source_version text,
 primary key (riwayah_code,surah_id,ayah_number),
 foreign key (surah_id,ayah_number) references public.quran_ayahs(surah_id,ayah_number)
);

create table public.conversations (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references public.academies(id) on delete cascade,
 student_id uuid not null,
 teacher_id uuid not null,
 created_at timestamptz not null default now(),
 unique (academy_id,id),
 unique (academy_id,student_id,teacher_id),
 foreign key (academy_id,student_id) references public.students(academy_id,id),
 foreign key (academy_id,teacher_id) references public.teachers(academy_id,id)
);

create table public.messages (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references public.academies(id) on delete cascade,
 conversation_id uuid not null,
 sender_id uuid not null references public.profiles(id),
 body text not null check (length(trim(body)) between 1 and 5000),
 created_at timestamptz not null default now(),
 read_at timestamptz,
 unique (academy_id,id),
 foreign key (academy_id,conversation_id) references public.conversations(academy_id,id)
);

create table public.plans (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references public.academies(id) on delete cascade,
 name text not null,
 billing_mode text not null check (billing_mode in ('monthly','per_session')),
 price numeric(12,2) not null check (price >= 0),
 currency char(3) not null default 'EGP',
 sessions_included integer check (sessions_included is null or sessions_included > 0),
 is_active boolean not null default true,
 created_at timestamptz not null default now(),
 unique (academy_id,id)
);

create table public.subscriptions (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references public.academies(id) on delete cascade,
 student_id uuid not null,
 plan_id uuid not null,
 starts_on date not null,
 ends_on date,
 status text not null default 'active' check (status in ('active','paused','expired','cancelled')),
 created_at timestamptz not null default now(),
 unique (academy_id,id),
 foreign key (academy_id,student_id) references public.students(academy_id,id),
 foreign key (academy_id,plan_id) references public.plans(academy_id,id),
 check (ends_on is null or ends_on >= starts_on)
);

create table public.invoices (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references public.academies(id) on delete cascade,
 student_id uuid not null,
 subscription_id uuid,
 amount numeric(12,2) not null check (amount >= 0),
 currency char(3) not null default 'EGP',
 due_on date,
 status text not null default 'issued' check (status in ('draft','issued','partially_paid','paid','void')),
 created_at timestamptz not null default now(),
 unique (academy_id,id),
 foreign key (academy_id,student_id) references public.students(academy_id,id),
 foreign key (academy_id,subscription_id) references public.subscriptions(academy_id,id)
);

create table public.payments (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references public.academies(id) on delete cascade,
 invoice_id uuid not null,
 amount numeric(12,2) not null check (amount > 0),
 currency char(3) not null default 'EGP',
 method text,
 reference text,
 received_at timestamptz not null default now(),
 recorded_by uuid not null references public.profiles(id),
 foreign key (academy_id,invoice_id) references public.invoices(academy_id,id)
);

create table public.session_credits (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references public.academies(id) on delete cascade,
 student_id uuid not null,
 session_id uuid,
 credit_delta integer not null check (credit_delta <> 0),
 reason text not null,
 created_by uuid not null references public.profiles(id),
 created_at timestamptz not null default now(),
 unique (academy_id,id),
 foreign key (academy_id,student_id) references public.students(academy_id,id),
 foreign key (academy_id,session_id) references public.sessions(academy_id,id)
);

create index on public.academy_memberships(user_id,academy_id) where is_active;
create index on public.sessions(academy_id,starts_at);
create index on public.sessions(academy_id,teacher_id,starts_at);
create index on public.sessions(academy_id,student_id,starts_at);
create index on public.learning_records(academy_id,student_id,created_at desc);
create index on public.recitation_assessments(academy_id,student_id,created_at desc);
create index on public.postponement_requests(academy_id,status,created_at desc);
create index on public.messages(academy_id,conversation_id,created_at);
create index on public.invoices(academy_id,student_id,due_on);

-- Membership is the tenant boundary: a signed-in user only sees rows in academies
-- where they have an active membership. No user-editable metadata is used for auth.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- SECURITY DEFINER is limited to these two identity predicates to avoid recursive
-- membership-table RLS evaluation. The caller must have a real auth.uid().
create or replace function private.is_academy_member(target_academy uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
 select (select auth.uid()) is not null and exists (
   select 1 from public.academy_memberships m
   where m.academy_id = target_academy
     and m.user_id = (select auth.uid())
     and m.is_active = true
 );
$$;

create or replace function private.is_academy_admin(target_academy uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
 select (select auth.uid()) is not null and exists (
   select 1 from public.academy_memberships m
   where m.academy_id = target_academy
     and m.user_id = (select auth.uid())
     and m.is_active = true
     and m.role in ('owner','admin')
 );
$$;
revoke all on function private.is_academy_member(uuid) from public, anon;
revoke all on function private.is_academy_admin(uuid) from public, anon;
grant execute on function private.is_academy_member(uuid) to authenticated;
grant execute on function private.is_academy_admin(uuid) to authenticated;

alter table public.academies enable row level security;
alter table public.branches enable row level security;
alter table public.profiles enable row level security;
alter table public.academy_memberships enable row level security;
alter table public.teachers enable row level security;
alter table public.students enable row level security;
alter table public.guardians enable row level security;
alter table public.student_guardians enable row level security;
alter table public.halaqat enable row level security;
alter table public.enrollments enable row level security;
alter table public.riwayat enable row level security;
alter table public.quran_surahs enable row level security;
alter table public.quran_ayahs enable row level security;
alter table public.quran_ayah_texts enable row level security;
alter table public.learning_records enable row level security;
alter table public.recitation_assessments enable row level security;
alter table public.assessment_errors enable row level security;
alter table public.sessions enable row level security;
alter table public.attendance enable row level security;
alter table public.postponement_requests enable row level security;
alter table public.teacher_reviews enable row level security;
alter table public.pending_approvals enable row level security;
alter table public.audit_logs enable row level security;
alter table public.offline_operations enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.plans enable row level security;
alter table public.subscriptions enable row level security;
alter table public.invoices enable row level security;
alter table public.payments enable row level security;
alter table public.session_credits enable row level security;

create policy "members read academy" on public.academies for select to authenticated using (private.is_academy_member(id));
create policy "admins update academy" on public.academies for update to authenticated using (private.is_academy_admin(id)) with check (private.is_academy_admin(id));

create policy "members read branches" on public.branches for select to authenticated using (private.is_academy_member(academy_id));
create policy "admins manage branches" on public.branches for all to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));

create policy "users read own profile" on public.profiles for select to authenticated using (id=(select auth.uid()));
create policy "users update own profile" on public.profiles for update to authenticated using (id=(select auth.uid())) with check (id=(select auth.uid()));

create policy "users read own memberships" on public.academy_memberships for select to authenticated using (user_id=(select auth.uid()));
create policy "admins manage memberships" on public.academy_memberships for all to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));

create policy "members read teachers" on public.teachers for select to authenticated using (private.is_academy_member(academy_id));
create policy "admins manage teachers" on public.teachers for all to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));
create policy "members read students" on public.students for select to authenticated using (private.is_academy_member(academy_id));
create policy "admins manage students" on public.students for all to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));
create policy "members read guardians" on public.guardians for select to authenticated using (private.is_academy_member(academy_id));
create policy "admins manage guardians" on public.guardians for all to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));
create policy "members read student guardians" on public.student_guardians for select to authenticated using (private.is_academy_member(academy_id));
create policy "admins manage student guardians" on public.student_guardians for all to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));

create policy "members read halaqat" on public.halaqat for select to authenticated using (private.is_academy_member(academy_id));
create policy "admins manage halaqat" on public.halaqat for all to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));
create policy "members read enrollments" on public.enrollments for select to authenticated using (private.is_academy_member(academy_id));
create policy "admins manage enrollments" on public.enrollments for all to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));

create policy "authenticated read riwayat" on public.riwayat for select to authenticated using (true);
create policy "authenticated read surahs" on public.quran_surahs for select to authenticated using (true);
create policy "authenticated read ayahs" on public.quran_ayahs for select to authenticated using (true);
create policy "authenticated read ayah text" on public.quran_ayah_texts for select to authenticated using (true);

create policy "members read learning records" on public.learning_records for select to authenticated using (private.is_academy_member(academy_id));
create policy "members submit learning records" on public.learning_records for insert to authenticated with check (private.is_academy_member(academy_id) and recorded_by=(select auth.uid()));
create policy "admins review learning records" on public.learning_records for update to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));

create policy "members read assessments" on public.recitation_assessments for select to authenticated using (private.is_academy_member(academy_id));
create policy "teachers create assessments" on public.recitation_assessments for insert to authenticated with check (private.is_academy_member(academy_id));
create policy "admins manage assessments" on public.recitation_assessments for update to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));
create policy "members read assessment errors" on public.assessment_errors for select to authenticated using (private.is_academy_member(academy_id));
create policy "members create assessment errors" on public.assessment_errors for insert to authenticated with check (private.is_academy_member(academy_id));

create policy "members read sessions" on public.sessions for select to authenticated using (private.is_academy_member(academy_id));
create policy "admins manage sessions" on public.sessions for all to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));
create policy "members read attendance" on public.attendance for select to authenticated using (private.is_academy_member(academy_id));
create policy "members record attendance" on public.attendance for insert to authenticated with check (private.is_academy_member(academy_id) and marked_by=(select auth.uid()));
create policy "admins or marking user update attendance" on public.attendance for update to authenticated using (private.is_academy_admin(academy_id) or (private.is_academy_member(academy_id) and marked_by=(select auth.uid()))) with check (private.is_academy_admin(academy_id) or (private.is_academy_member(academy_id) and marked_by=(select auth.uid())));

create policy "members read postponements" on public.postponement_requests for select to authenticated using (private.is_academy_member(academy_id));
create policy "members request postponements" on public.postponement_requests for insert to authenticated with check (private.is_academy_member(academy_id) and requested_by=(select auth.uid()));
create policy "admins decide postponements" on public.postponement_requests for update to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));

create policy "members read teacher reviews" on public.teacher_reviews for select to authenticated using (private.is_academy_member(academy_id));
create policy "students submit teacher reviews" on public.teacher_reviews for insert to authenticated with check (private.is_academy_member(academy_id) and student_id in (select s.id from public.students s join public.academy_memberships m on m.id=s.membership_id where m.user_id=(select auth.uid()) and m.academy_id=teacher_reviews.academy_id));
create policy "admins moderate teacher reviews" on public.teacher_reviews for update to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));


create policy "members read conversations" on public.conversations for select to authenticated using (private.is_academy_member(academy_id));
create policy "members create conversations" on public.conversations for insert to authenticated with check (private.is_academy_member(academy_id));
create policy "members read messages" on public.messages for select to authenticated using (private.is_academy_member(academy_id));
create policy "members send messages as self" on public.messages for insert to authenticated with check (private.is_academy_member(academy_id) and sender_id=(select auth.uid()));

create policy "members read plans" on public.plans for select to authenticated using (private.is_academy_member(academy_id));
create policy "admins manage plans" on public.plans for all to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));
create policy "members read subscriptions" on public.subscriptions for select to authenticated using (private.is_academy_member(academy_id));
create policy "admins manage subscriptions" on public.subscriptions for all to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));
create policy "members read invoices" on public.invoices for select to authenticated using (private.is_academy_member(academy_id));
create policy "admins manage invoices" on public.invoices for all to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));
create policy "members read payments" on public.payments for select to authenticated using (private.is_academy_member(academy_id));
create policy "admins manage payments" on public.payments for all to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));
create policy "members read session credits" on public.session_credits for select to authenticated using (private.is_academy_member(academy_id));
create policy "admins manage session credits" on public.session_credits for all to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));

create policy "members read approvals" on public.pending_approvals for select to authenticated using (private.is_academy_member(academy_id));
create policy "members submit approvals" on public.pending_approvals for insert to authenticated with check (private.is_academy_member(academy_id) and submitted_by=(select auth.uid()));
create policy "admins review approvals" on public.pending_approvals for update to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));

create policy "admins read audit logs" on public.audit_logs for select to authenticated using (private.is_academy_admin(academy_id));
create policy "members append audit logs" on public.audit_logs for insert to authenticated with check (private.is_academy_member(academy_id) and actor_id=(select auth.uid()));
create policy "members manage own offline queue" on public.offline_operations for all to authenticated using (private.is_academy_member(academy_id) and created_by=(select auth.uid())) with check (private.is_academy_member(academy_id) and created_by=(select auth.uid()));

alter table public.teacher_reviews add constraint teacher_reviews_one_per_session unique (academy_id,session_id,student_id);

grant usage on schema public to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;

-- No anonymous access. Keep service-role credentials server-side only.
revoke all on all tables in schema public from anon;
