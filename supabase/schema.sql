-- Wird Academy: clean multi-tenant PostgreSQL foundation.
-- Canonical clean-install schema. Apply only to the dedicated Wird Supabase project.
-- Phase 1 Quran text/UI can be Hafs while the data model supports multiple riwayat.

create extension if not exists pgcrypto;

-- Application tables live in the explicitly exposed quran_academy API schema.
create schema if not exists quran_academy;
revoke all on schema quran_academy from public, anon;
grant usage on schema quran_academy to authenticated, service_role, anon;

create type quran_academy.academy_member_role as enum ('owner','admin','teacher','student','guardian');
create type quran_academy.session_status as enum ('planned','active','completed','cancelled');
create type quran_academy.attendance_status as enum ('present','absent','late','excused');
create type quran_academy.learning_record_type as enum ('memorization','revision','recitation');
create type quran_academy.approval_status as enum ('pending','approved','rejected');
create type quran_academy.postponement_status as enum ('pending','approved','rejected','cancelled');
create type quran_academy.session_mode as enum ('in_person','online','hybrid');

create table quran_academy.academies (
 id uuid primary key default gen_random_uuid(),
 name text not null,
 slug text not null unique,
 timezone text not null default 'Africa/Cairo',
 default_riwayah_code text not null default 'hafs',
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);

create table quran_academy.branches (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 name text not null,
 address text,
 is_active boolean not null default true,
 created_at timestamptz not null default now(),
 unique (academy_id,id),
 unique (academy_id,name)
);

create table quran_academy.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 full_name text not null,
 phone text,
 avatar_path text,
  cover_path text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);

create table quran_academy.academy_memberships (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 user_id uuid not null references quran_academy.profiles(id) on delete cascade,
 role quran_academy.academy_member_role not null,
 branch_id uuid,
 is_active boolean not null default true,
 joined_at timestamptz not null default now(),
 created_by uuid references quran_academy.profiles(id),
 unique (academy_id,user_id),
 unique (academy_id,id),
 foreign key (academy_id,branch_id) references quran_academy.branches(academy_id,id)
);

create table quran_academy.teachers (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 membership_id uuid not null,
 bio text,
 qualification text,
 riwayah_codes text[] not null default array['hafs']::text[],
 is_active boolean not null default true,
 created_at timestamptz not null default now(),
 unique (academy_id,id),
 unique (academy_id,membership_id),
 foreign key (academy_id,membership_id) references quran_academy.academy_memberships(academy_id,id)
);

create table quran_academy.students (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 membership_id uuid not null,
 current_level text,
 started_on date not null default current_date,
 is_active boolean not null default true,
 created_at timestamptz not null default now(),
 unique (academy_id,id),
 unique (academy_id,membership_id),
 foreign key (academy_id,membership_id) references quran_academy.academy_memberships(academy_id,id)
);

create table quran_academy.guardians (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 membership_id uuid not null,
 created_at timestamptz not null default now(),
 unique (academy_id,id),
 unique (academy_id,membership_id),
 foreign key (academy_id,membership_id) references quran_academy.academy_memberships(academy_id,id)
);

create table quran_academy.student_guardians (
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 student_id uuid not null,
 guardian_id uuid not null,
 relationship text,
 can_view_reports boolean not null default true,
 created_at timestamptz not null default now(),
 primary key (academy_id,student_id,guardian_id),
 foreign key (academy_id,student_id) references quran_academy.students(academy_id,id) on delete cascade,
 foreign key (academy_id,guardian_id) references quran_academy.guardians(academy_id,id) on delete cascade
);

create table quran_academy.halaqat (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 branch_id uuid,
 name text not null,
 teacher_id uuid,
 capacity integer check (capacity is null or capacity > 0),
 is_active boolean not null default true,
 created_at timestamptz not null default now(),
 unique (academy_id,id),
 foreign key (academy_id,branch_id) references quran_academy.branches(academy_id,id),
 foreign key (academy_id,teacher_id) references quran_academy.teachers(academy_id,id)
);

create table quran_academy.enrollments (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 student_id uuid not null,
 halaqa_id uuid not null,
 starts_on date not null default current_date,
 ends_on date,
 status text not null default 'active' check (status in ('active','paused','completed','withdrawn')),
 created_at timestamptz not null default now(),
 unique (academy_id,id),
 foreign key (academy_id,student_id) references quran_academy.students(academy_id,id),
 foreign key (academy_id,halaqa_id) references quran_academy.halaqat(academy_id,id),
 check (ends_on is null or ends_on >= starts_on)
);

create table quran_academy.riwayat (
 code text primary key,
 name_ar text not null,
 name_en text,
 is_active boolean not null default true
);
insert into quran_academy.riwayat(code,name_ar,name_en) values ('hafs','حفص عن عاصم','Hafs an Asim') on conflict (code) do nothing;

create table quran_academy.quran_surahs (
 id smallint primary key check (id between 1 and 114),
 name_ar text not null,
 ayah_count smallint not null check (ayah_count > 0)
);

create table quran_academy.quran_ayahs (
 surah_id smallint not null references quran_academy.quran_surahs(id),
 ayah_number smallint not null check (ayah_number > 0),
 juz_number smallint check (juz_number between 1 and 30),
 hizb_number smallint check (hizb_number between 1 and 60),
 primary key (surah_id,ayah_number)
);

create table quran_academy.learning_records (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 student_id uuid not null,
 teacher_id uuid,
 session_id uuid,
 record_type quran_academy.learning_record_type not null,
 riwayah_code text not null references quran_academy.riwayat(code),
 surah_from smallint not null references quran_academy.quran_surahs(id),
 ayah_from smallint not null,
 surah_to smallint not null references quran_academy.quran_surahs(id),
 ayah_to smallint not null,
 notes text,
 homework text,
 recorded_by uuid not null references quran_academy.profiles(id),
 approval_status quran_academy.approval_status not null default 'pending',
 approved_by uuid references quran_academy.profiles(id),
 approved_at timestamptz,
 client_operation_id uuid,
 created_at timestamptz not null default now(),
 unique (academy_id,id),
 unique (academy_id,client_operation_id),
 foreign key (academy_id,student_id) references quran_academy.students(academy_id,id),
 foreign key (academy_id,teacher_id) references quran_academy.teachers(academy_id,id),
 foreign key (surah_from,ayah_from) references quran_academy.quran_ayahs(surah_id,ayah_number),
 foreign key (surah_to,ayah_to) references quran_academy.quran_ayahs(surah_id,ayah_number),
 check ((approval_status='approved' and approved_by is not null and approved_at is not null) or approval_status<>'approved')
);

create table quran_academy.recitation_assessments (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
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
 client_operation_id uuid,
 created_at timestamptz not null default now(),
 unique (academy_id,id),
 unique (academy_id,client_operation_id),
 foreign key (academy_id,learning_record_id) references quran_academy.learning_records(academy_id,id),
 foreign key (academy_id,student_id) references quran_academy.students(academy_id,id),
 foreign key (academy_id,teacher_id) references quran_academy.teachers(academy_id,id)
);

create table quran_academy.assessment_errors (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 assessment_id uuid not null,
 surah_id smallint,
 ayah_number smallint,
 error_category text not null,
 correction_note text,
 created_at timestamptz not null default now(),
 foreign key (academy_id,assessment_id) references quran_academy.recitation_assessments(academy_id,id) on delete cascade,
 foreign key (surah_id,ayah_number) references quran_academy.quran_ayahs(surah_id,ayah_number)
);

create table quran_academy.sessions (
 id uuid primary key default gen_random_uuid(),
 client_operation_id uuid,
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 halaqa_id uuid,
 student_id uuid not null,
 teacher_id uuid not null,
 title text not null,
 mode quran_academy.session_mode not null default 'online',
 status quran_academy.session_status not null default 'planned',
 starts_at timestamptz not null,
 ends_at timestamptz not null,
 meeting_url text,
 meeting_provider text not null default 'zoom' check (meeting_provider in ('zoom','meet')),
 notes text,
 created_by uuid not null references quran_academy.profiles(id),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique (academy_id,id),
 unique (academy_id,client_operation_id),
 foreign key (academy_id,halaqa_id) references quran_academy.halaqat(academy_id,id),
 foreign key (academy_id,student_id) references quran_academy.students(academy_id,id),
 foreign key (academy_id,teacher_id) references quran_academy.teachers(academy_id,id),
 check (ends_at > starts_at)
);

-- Include the existing homework assignment foundation in clean-schema validation.
alter table quran_academy.learning_records
  add constraint learning_records_session_fk
  foreign key (academy_id,session_id)
  references quran_academy.sessions(academy_id,id) on delete set null (session_id);

create table quran_academy.homework_assignments (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 student_id uuid not null,
 teacher_id uuid not null,
 title text not null check (length(btrim(title)) between 2 and 180),
 instructions text,
 due_at timestamptz not null,
 related_record_type quran_academy.learning_record_type,
 status text not null default 'assigned' check (status in ('assigned','closed','cancelled')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique (academy_id,id),
 foreign key (academy_id,student_id) references quran_academy.students(academy_id,id),
 foreign key (academy_id,teacher_id) references quran_academy.teachers(academy_id,id)
);
create table quran_academy.homework_submissions (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null,
 assignment_id uuid not null,
 student_id uuid not null,
 submission_text text,
 attachment_url text,
 submitted_at timestamptz not null default now(),
 reviewed_at timestamptz,
 reviewed_by uuid references quran_academy.profiles(id),
 feedback text,
 status text not null default 'submitted' check (status in ('submitted','reviewed','needs_revision')),
 unique (academy_id,id),
 unique (academy_id,assignment_id,student_id),
 foreign key (academy_id,assignment_id) references quran_academy.homework_assignments(academy_id,id) on delete cascade,
 foreign key (academy_id,student_id) references quran_academy.students(academy_id,id),
 check (nullif(btrim(coalesce(submission_text,'')),'') is not null or attachment_url is not null)
);
create index homework_assignments_academy_student_due_idx on quran_academy.homework_assignments(academy_id,student_id,due_at,status);
create index homework_submissions_academy_student_idx on quran_academy.homework_submissions(academy_id,student_id,submitted_at desc);

-- WIRD-048: NULL means the academy admin has not configured a default.
alter table quran_academy.academies
  add column if not exists default_daily_goal_amount integer,
  add column if not exists default_daily_goal_unit text;
alter table quran_academy.academies
  drop constraint if exists academies_default_daily_goal_check;
alter table quran_academy.academies
  add constraint academies_default_daily_goal_check
  check (
    (default_daily_goal_amount is null and default_daily_goal_unit is null)
    or (default_daily_goal_amount > 0 and default_daily_goal_unit in ('ayah','page','juz','minute'))
  );

create table if not exists quran_academy.student_learning_plans (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references quran_academy.academies(id) on delete cascade,
  student_id uuid not null,
  teacher_id uuid not null,
  learning_path text not null check (learning_path in ('memorization','revision','recitation')),
  daily_target_amount numeric(8,2) not null check (daily_target_amount > 0),
  daily_target_unit text not null check (daily_target_unit in ('ayah','page','juz','minute')),
  starts_on date not null default current_date,
  ends_on date,
  is_active boolean not null default true,
  created_by uuid not null references quran_academy.profiles(id),
  created_at timestamptz not null default statement_timestamp(),
  updated_at timestamptz not null default statement_timestamp(),
  unique (academy_id,id),
  foreign key (academy_id,student_id) references quran_academy.students(academy_id,id) on delete cascade,
  foreign key (academy_id,teacher_id) references quran_academy.teachers(academy_id,id),
  check (ends_on is null or ends_on >= starts_on)
);
create index if not exists student_learning_plans_student_idx
  on quran_academy.student_learning_plans(academy_id,student_id,is_active,starts_on desc);

create table if not exists quran_academy.learning_plan_days (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null,
  plan_id uuid not null,
  plan_date date not null,
  planned_amount numeric(8,2) not null check (planned_amount > 0),
  completed_amount numeric(8,2) not null default 0 check (completed_amount >= 0),
  status text not null default 'planned' check (status in ('planned','completed','rescheduled','skipped')),
  rescheduled_to date,
  learner_note text,
  updated_by uuid references quran_academy.profiles(id),
  updated_at timestamptz not null default statement_timestamp(),
  unique (academy_id,id),
  unique (academy_id,plan_id,plan_date),
  foreign key (academy_id,plan_id) references quran_academy.student_learning_plans(academy_id,id) on delete cascade,
  check ((status='rescheduled' and rescheduled_to is not null and rescheduled_to > plan_date) or (status<>'rescheduled' and rescheduled_to is null))
);
create index if not exists learning_plan_days_plan_date_idx
  on quran_academy.learning_plan_days(academy_id,plan_id,plan_date);

-- WIRD-049: keep private teacher notes in a separate, student-inaccessible table.
alter table quran_academy.assessment_errors
  add column if not exists repeat_count integer not null default 1,
  add column if not exists correction_plan text,
  add column if not exists student_feedback text,
  add column if not exists word_reference text;
alter table quran_academy.assessment_errors
  drop constraint if exists assessment_errors_repeat_count_positive;
alter table quran_academy.assessment_errors
  add constraint assessment_errors_repeat_count_positive check (repeat_count > 0);
alter table quran_academy.assessment_errors
  drop constraint if exists assessment_errors_word_reference_pending;
alter table quran_academy.assessment_errors
  add constraint assessment_errors_word_reference_pending check (word_reference is null);
alter table quran_academy.assessment_errors
  drop constraint if exists assessment_errors_category_contract;
alter table quran_academy.assessment_errors
  add constraint assessment_errors_category_contract
  check (error_category in ('forgetting','tajweed','articulation','pause','other')) not valid;
create unique index if not exists assessment_errors_academy_id_id_uidx
  on quran_academy.assessment_errors(academy_id,id);

create table if not exists quran_academy.assessment_error_private_notes (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null,
  assessment_error_id uuid not null,
  teacher_id uuid not null,
  author_user_id uuid not null references quran_academy.profiles(id),
  note text not null check (length(btrim(note)) between 1 and 2000),
  created_at timestamptz not null default statement_timestamp(),
  unique (academy_id,id),
  foreign key (academy_id,assessment_error_id)
    references quran_academy.assessment_errors(academy_id,id) on delete cascade,
  foreign key (academy_id,teacher_id)
    references quran_academy.teachers(academy_id,id)
);
create index if not exists assessment_error_private_notes_error_idx
  on quran_academy.assessment_error_private_notes(academy_id,assessment_error_id,created_at desc);

-- WIRD-050: coordinates and sequence only; no Quran text or assumed riwayah.
create table if not exists quran_academy.mushaf_position_checkpoints (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null,
  session_id uuid not null,
  teacher_id uuid not null,
  surah_id smallint not null,
  ayah_number smallint not null,
  sequence_number bigint not null check (sequence_number > 0),
  is_visible boolean not null default true,
  updated_by uuid not null references quran_academy.profiles(id),
  updated_at timestamptz not null default statement_timestamp(),
  unique (academy_id,session_id),
  foreign key (academy_id,session_id) references quran_academy.sessions(academy_id,id) on delete cascade,
  foreign key (academy_id,teacher_id) references quran_academy.teachers(academy_id,id),
  foreign key (surah_id,ayah_number) references quran_academy.quran_ayahs(surah_id,ayah_number)
);

-- WIRD-052: private object-path metadata; 10 MiB per file, MIME allowlist enforced twice.
create table if not exists quran_academy.homework_attachments (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null,
  assignment_id uuid not null,
  student_id uuid not null,
  object_path text not null unique,
  file_name text not null check (length(btrim(file_name)) between 1 and 180),
  mime_type text not null check (mime_type in (
    'audio/mpeg','audio/mp4','audio/wav','audio/webm',
    'image/jpeg','image/png','image/webp',
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  )),
  byte_size bigint not null check (byte_size between 1 and 10485760),
  uploaded_by uuid not null references quran_academy.profiles(id),
  is_active boolean not null default true,
  created_at timestamptz not null default statement_timestamp(),
  deleted_at timestamptz,
  unique (academy_id,id),
  foreign key (academy_id,assignment_id)
    references quran_academy.homework_assignments(academy_id,id) on delete cascade,
  foreign key (academy_id,student_id)
    references quran_academy.students(academy_id,id),
  check (object_path like academy_id::text || '/' || student_id::text || '/' || assignment_id::text || '/%'),
  check ((is_active and deleted_at is null) or (not is_active and deleted_at is not null))
);
create index if not exists homework_attachments_assignment_idx
  on quran_academy.homework_attachments(academy_id,assignment_id,created_at desc)
  where is_active;


create table quran_academy.attendance (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 session_id uuid not null,
 student_id uuid not null,
 status quran_academy.attendance_status not null,
 marked_by uuid not null references quran_academy.profiles(id),
 marked_at timestamptz not null default now(),
 notes text,
 client_operation_id uuid,
 unique (academy_id,session_id,student_id),
 unique (academy_id,client_operation_id),
 foreign key (academy_id,session_id) references quran_academy.sessions(academy_id,id) on delete cascade,
 foreign key (academy_id,student_id) references quran_academy.students(academy_id,id)
);

create table quran_academy.postponement_requests (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 session_id uuid not null,
 requested_by uuid not null references quran_academy.profiles(id),
 proposed_starts_at timestamptz,
 reason text not null,
 status quran_academy.postponement_status not null default 'pending',
 reviewed_by uuid references quran_academy.profiles(id),
 reviewed_at timestamptz,
 decision_note text,
 created_at timestamptz not null default now(),
 foreign key (academy_id,session_id) references quran_academy.sessions(academy_id,id),
 check ((status='pending' and reviewed_at is null) or status<>'pending')
);

create table quran_academy.teacher_reviews (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 teacher_id uuid not null,
 student_id uuid not null,
 session_id uuid,
 rating smallint not null check (rating between 1 and 5),
 comment text,
 is_visible boolean not null default false,
 created_at timestamptz not null default now(),
 foreign key (academy_id,teacher_id) references quran_academy.teachers(academy_id,id),
 foreign key (academy_id,student_id) references quran_academy.students(academy_id,id),
 foreign key (academy_id,session_id) references quran_academy.sessions(academy_id,id)
);

create table quran_academy.pending_approvals (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 entity_type text not null,
 entity_id uuid not null,
 submitted_by uuid not null references quran_academy.profiles(id),
 status quran_academy.approval_status not null default 'pending',
 reviewed_by uuid references quran_academy.profiles(id),
 reviewed_at timestamptz,
 note text,
 created_at timestamptz not null default now()
);

create table quran_academy.audit_logs (
 id bigint generated always as identity primary key,
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 actor_id uuid references quran_academy.profiles(id),
 action text not null,
 entity_type text not null,
 entity_id uuid,
 before_data jsonb,
 after_data jsonb,
 created_at timestamptz not null default now()
);

create table quran_academy.offline_operations (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 client_operation_id uuid not null,
 operation_type text not null check (operation_type in ('ui_state_snapshot','session.schedule','attendance.mark','recitation.submit')),
 payload jsonb not null,
 status text not null default 'queued' check (status in ('queued','processing','retrying','applied','synced','conflict','failed')),
 error_message text,
 attempt_count integer not null default 0 check (attempt_count >= 0),
 next_attempt_at timestamptz not null default now(),
 claimed_by text,
 lease_expires_at timestamptz,
 last_attempt_at timestamptz,
 applied_at timestamptz,
 failed_at timestamptz,
 last_error_code text,
 last_error_message text,
 updated_at timestamptz not null default now(),
 created_by uuid not null references quran_academy.profiles(id),
 created_at timestamptz not null default now(),
 synced_at timestamptz,
 unique (academy_id,client_operation_id)
);


create table quran_academy.quran_ayah_texts (
 riwayah_code text not null references quran_academy.riwayat(code),
 surah_id smallint not null,
 ayah_number smallint not null,
 text_ar text not null,
 source_name text,
 source_version text,
 primary key (riwayah_code,surah_id,ayah_number),
 foreign key (surah_id,ayah_number) references quran_academy.quran_ayahs(surah_id,ayah_number)
);

create table quran_academy.conversations (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 student_id uuid not null,
 teacher_id uuid not null,
 created_at timestamptz not null default now(),
 unique (academy_id,id),
 unique (academy_id,student_id,teacher_id),
 foreign key (academy_id,student_id) references quran_academy.students(academy_id,id),
 foreign key (academy_id,teacher_id) references quran_academy.teachers(academy_id,id)
);

create table quran_academy.messages (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 conversation_id uuid not null,
 sender_id uuid not null references quran_academy.profiles(id),
 body text not null check (length(trim(body)) between 1 and 5000),
 created_at timestamptz not null default now(),
 read_at timestamptz,
 unique (academy_id,id),
 foreign key (academy_id,conversation_id) references quran_academy.conversations(academy_id,id)
);

create table quran_academy.plans (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 name text not null,
 billing_mode text not null check (billing_mode in ('monthly','per_session')),
 price numeric(12,2) not null check (price >= 0),
 currency char(3) not null default 'EGP',
 sessions_included integer check (sessions_included is null or sessions_included > 0),
 is_active boolean not null default true,
 created_at timestamptz not null default now(),
 unique (academy_id,id)
);

create table quran_academy.subscriptions (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 student_id uuid not null,
 plan_id uuid not null,
 starts_on date not null,
 ends_on date,
 status text not null default 'active' check (status in ('active','paused','expired','cancelled')),
 created_at timestamptz not null default now(),
 unique (academy_id,id),
 foreign key (academy_id,student_id) references quran_academy.students(academy_id,id),
 foreign key (academy_id,plan_id) references quran_academy.plans(academy_id,id),
 check (ends_on is null or ends_on >= starts_on)
);

create table quran_academy.invoices (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 student_id uuid not null,
 subscription_id uuid,
 amount numeric(12,2) not null check (amount >= 0),
 currency char(3) not null default 'EGP',
 due_on date,
 status text not null default 'issued' check (status in ('draft','issued','partially_paid','paid','void')),
 created_at timestamptz not null default now(),
 unique (academy_id,id),
 foreign key (academy_id,student_id) references quran_academy.students(academy_id,id),
 foreign key (academy_id,subscription_id) references quran_academy.subscriptions(academy_id,id)
);

create table quran_academy.payments (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 invoice_id uuid not null,
 amount numeric(12,2) not null check (amount > 0),
 currency char(3) not null default 'EGP',
 method text,
 reference text,
 received_at timestamptz not null default now(),
 recorded_by uuid not null references quran_academy.profiles(id),
 foreign key (academy_id,invoice_id) references quran_academy.invoices(academy_id,id)
);

create table quran_academy.session_credits (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 student_id uuid not null,
 session_id uuid,
 credit_delta integer not null check (credit_delta <> 0),
 reason text not null,
 created_by uuid not null references quran_academy.profiles(id),
 created_at timestamptz not null default now(),
 unique (academy_id,id),
 foreign key (academy_id,student_id) references quran_academy.students(academy_id,id),
 foreign key (academy_id,session_id) references quran_academy.sessions(academy_id,id)
);

create index on quran_academy.academy_memberships(user_id,academy_id) where is_active;
create index on quran_academy.sessions(academy_id,starts_at);
create index on quran_academy.sessions(academy_id,teacher_id,starts_at);
create index on quran_academy.sessions(academy_id,student_id,starts_at);
create index on quran_academy.learning_records(academy_id,student_id,created_at desc);
create index on quran_academy.learning_records(academy_id,session_id,student_id) where session_id is not null;
create index on quran_academy.recitation_assessments(academy_id,student_id,created_at desc);
create index on quran_academy.postponement_requests(academy_id,status,created_at desc);
create index on quran_academy.messages(academy_id,conversation_id,created_at);
create index on quran_academy.invoices(academy_id,student_id,due_on);

-- Membership is the tenant boundary: a signed-in user only sees rows in academies
-- where they have an active membership. No user-editable metadata is used for auth.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated, service_role;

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
   select 1 from quran_academy.academy_memberships m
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
   select 1 from quran_academy.academy_memberships m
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


-- Durable worker queue. Claims are atomic and skip rows held by other workers.
create or replace function quran_academy.claim_offline_operations(
  p_worker_id text,
  p_limit integer default 10,
  p_lease_seconds integer default 60
)
returns setof quran_academy.offline_operations
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_worker_id is null or length(trim(p_worker_id)) = 0 then
    raise exception using errcode = '22023', message = 'worker_id is required';
  end if;
  if p_lease_seconds < 5 or p_lease_seconds > 900 then
    raise exception using errcode = '22023', message = 'lease_seconds must be between 5 and 900';
  end if;

  return query
  with candidates as (
    select o.id
    from quran_academy.offline_operations o
    where o.operation_type in ('session.schedule','attendance.mark','recitation.submit')
      and (
      (o.status in ('queued','retrying') and o.next_attempt_at <= now())
      or (o.status = 'processing' and o.lease_expires_at <= now())
    )
    order by o.created_at, o.id
    for update skip locked
    limit least(greatest(coalesce(p_limit, 10), 1), 100)
  )
  update quran_academy.offline_operations o
  set status = 'processing',
      claimed_by = p_worker_id,
      lease_expires_at = now() + make_interval(secs => p_lease_seconds),
      attempt_count = o.attempt_count + 1,
      last_attempt_at = now(),
      updated_at = now()
  from candidates c
  where o.id = c.id
  returning o.*;
end;
$$;

create or replace function quran_academy.finish_offline_operation(
  p_operation_id uuid,
  p_worker_id text,
  p_outcome text,
  p_error_code text default null,
  p_error_message text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row quran_academy.offline_operations%rowtype;
  v_status text;
begin
  if p_outcome not in ('applied','retrying','conflict','failed') then
    raise exception using errcode = '22023', message = 'unsupported queue outcome';
  end if;

  select * into v_row
  from quran_academy.offline_operations
  where id = p_operation_id and status = 'processing' and claimed_by = p_worker_id
  for update;

  if not found then
    raise exception using errcode = '42501', message = 'operation is not leased by this worker';
  end if;

  v_status := p_outcome;
  if p_outcome = 'retrying' and v_row.attempt_count >= 5 then
    v_status := 'failed';
  end if;

  update quran_academy.offline_operations
  set status = v_status,
      next_attempt_at = case when v_status = 'retrying'
        then now() + make_interval(secs => least(300, (2 ^ greatest(attempt_count - 1, 0))::integer))
        else next_attempt_at end,
      applied_at = case when v_status = 'applied' then now() else applied_at end,
      failed_at = case when v_status = 'failed' then now() else failed_at end,
      synced_at = case when v_status = 'applied' then now() else synced_at end,
      last_error_code = case when v_status in ('retrying','conflict','failed') then p_error_code else null end,
      last_error_message = case when v_status in ('retrying','conflict','failed') then left(coalesce(p_error_message,''),500) else null end,
      error_message = case when v_status in ('retrying','conflict','failed') then left(coalesce(p_error_message,''),500) else null end,
      claimed_by = null,
      lease_expires_at = null,
      updated_at = now()
  where id = p_operation_id;

  return v_status;
end;
$$;

-- One transaction applies one typed command and marks its inbox row applied.
-- Actor and object relationships are reloaded from the database, never trusted from payload.
create or replace function quran_academy.apply_claimed_academy_operation(
  p_operation_id uuid,
  p_worker_id text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_op quran_academy.offline_operations%rowtype;
  v_membership quran_academy.academy_memberships%rowtype;
  v_session quran_academy.sessions%rowtype;
  v_actor_teacher uuid;
  v_actor_student uuid;
  v_entity_id uuid;
  v_data jsonb;
  v_status text;
  v_message text;
  v_state text;
  v_meeting_url text;
  v_meeting_provider text;
  v_surah_name text;
  v_range_text text;
  v_range_match text[];
  v_surah_id smallint;
  v_ayah_from smallint;
  v_ayah_to smallint;
  v_ayah_count smallint;
  v_assessment jsonb;
begin
  select * into v_op
  from quran_academy.offline_operations
  where id = p_operation_id and status = 'processing' and claimed_by = p_worker_id
  for update;

  if not found then
    raise exception using errcode = '42501', message = 'operation is not leased by this worker';
  end if;

  begin
    if v_op.operation_type not in ('session.schedule','attendance.mark','recitation.submit') then
      raise exception using errcode = '22023', message = 'unsupported operation type';
    end if;
    if coalesce(v_op.payload->>'version','') <> '1' or coalesce(jsonb_typeof(v_op.payload->'data'),'') <> 'object' then
      raise exception using errcode = '22023', message = 'invalid operation envelope';
    end if;

    v_entity_id := (v_op.payload->>'entity_id')::uuid;
    v_data := v_op.payload->'data';

    select * into v_membership
    from quran_academy.academy_memberships m
    where m.academy_id = v_op.academy_id
      and m.user_id = v_op.created_by
      and m.is_active = true;

    if not found then
      raise exception using errcode = '42501', message = 'active academy membership required';
    end if;

    select t.id into v_actor_teacher
    from quran_academy.teachers t
    where t.academy_id = v_op.academy_id and t.membership_id = v_membership.id;
    select s.id into v_actor_student
    from quran_academy.students s
    where s.academy_id = v_op.academy_id and s.membership_id = v_membership.id;

    if v_op.operation_type = 'session.schedule' then
      v_meeting_provider := coalesce(nullif(v_data->>'meetingProvider',''),'zoom');
      v_meeting_url := nullif(btrim(coalesce(v_data->>'meetingUrl','')),'');
      if v_meeting_provider not in ('zoom','meet') then
        raise exception using errcode = '22023', message = 'unsupported meeting provider';
      end if;
      if v_meeting_url is not null and (
        (v_meeting_provider='zoom' and v_meeting_url !~* '^https://(zoom[.]us|([a-z0-9-]+[.])+zoom[.]us)/(j|my|s)/[A-Za-z0-9_-]+([/?#][^[:space:]]*)?$')
        or (v_meeting_provider='meet' and v_meeting_url !~* '^https://meet[.]google[.]com/[a-z]{3}-[a-z]{4}-[a-z]{3}/?([?#][^[:space:]]*)?$')
      ) then
        raise exception using errcode = '22023', message = 'meeting URL does not match the selected provider';
      end if;
      if v_membership.role not in ('owner','admin')
        and not (v_membership.role = 'teacher' and v_actor_teacher = (v_data->>'teacherId')::uuid) then
        raise exception using errcode = '42501', message = 'role cannot schedule this session';
      end if;
      if not exists (select 1 from quran_academy.students s where s.academy_id=v_op.academy_id and s.id=(v_data->>'studentId')::uuid and s.is_active) then
        raise exception using errcode = '42501', message = 'student is not active in this academy';
      end if;
      if not exists (select 1 from quran_academy.teachers t where t.academy_id=v_op.academy_id and t.id=(v_data->>'teacherId')::uuid and t.is_active) then
        raise exception using errcode = '42501', message = 'teacher is not active in this academy';
      end if;
      if v_membership.role = 'teacher' and not (
        exists (
          select 1 from quran_academy.sessions assigned_session
          where assigned_session.academy_id = v_op.academy_id
            and assigned_session.student_id = (v_data->>'studentId')::uuid
            and assigned_session.teacher_id = v_actor_teacher
            and assigned_session.status <> 'cancelled'
        )
        or exists (
          select 1
          from quran_academy.enrollments e
          join quran_academy.halaqat h
            on h.academy_id = e.academy_id and h.id = e.halaqa_id
          where e.academy_id = v_op.academy_id
            and e.student_id = (v_data->>'studentId')::uuid
            and e.status = 'active'
            and e.starts_on <= current_date
            and (e.ends_on is null or e.ends_on >= current_date)
            and h.teacher_id = v_actor_teacher
            and h.is_active = true
        )
      ) then
        raise exception using errcode = '42501', message = 'teacher is not assigned to this student';
      end if;
      insert into quran_academy.sessions (
        id, academy_id, student_id, teacher_id, title, mode, starts_at, ends_at,
        meeting_url, meeting_provider, created_by, client_operation_id
      ) values (
        v_entity_id, v_op.academy_id, (v_data->>'studentId')::uuid, (v_data->>'teacherId')::uuid,
        trim(v_data->>'title'), coalesce(v_data->>'mode','online')::quran_academy.session_mode,
        (v_data->>'startsAt')::timestamptz, (v_data->>'endsAt')::timestamptz,
        v_meeting_url, v_meeting_provider, v_op.created_by, v_op.client_operation_id
      ) on conflict (academy_id, client_operation_id) do nothing;

    elsif v_op.operation_type = 'attendance.mark' then
      select * into v_session
      from quran_academy.sessions s
      where s.academy_id = v_op.academy_id and s.id = (v_data->>'sessionId')::uuid;
      if not found or v_session.student_id <> (v_data->>'studentId')::uuid then
        raise exception using errcode = '42501', message = 'attendance target is outside the session roster';
      end if;
      if v_membership.role not in ('owner','admin')
        and not (v_membership.role = 'teacher' and v_actor_teacher = v_session.teacher_id) then
        raise exception using errcode = '42501', message = 'role cannot mark this session attendance';
      end if;
      insert into quran_academy.attendance (
        academy_id, session_id, student_id, status, marked_by, client_operation_id
      ) values (
        v_op.academy_id, v_session.id, v_session.student_id,
        (v_data->>'status')::quran_academy.attendance_status, v_op.created_by, v_op.client_operation_id
      ) on conflict (academy_id, session_id, student_id) do update
        set status=excluded.status, marked_by=excluded.marked_by,
            marked_at=now(), notes=excluded.notes,
            client_operation_id=excluded.client_operation_id;

    elsif v_op.operation_type = 'recitation.submit' then
      select * into v_session
      from quran_academy.sessions s
      where s.academy_id = v_op.academy_id and s.id = (v_data->>'sessionId')::uuid;
      if not found or v_session.student_id <> (v_data->>'studentId')::uuid then
        raise exception using errcode = '42501', message = 'recitation target is outside the session roster';
      end if;
      if v_membership.role not in ('owner','admin')
        and not (
          (v_membership.role = 'teacher' and v_actor_teacher = v_session.teacher_id)
          or (v_membership.role = 'student' and v_actor_student = v_session.student_id)
        ) then
        raise exception using errcode = '42501', message = 'role cannot submit this recitation';
      end if;
      v_surah_name := regexp_replace(trim(v_data->>'surahName'), '^سورة[[:space:]]*', '');
      select id, ayah_count into v_surah_id, v_ayah_count
      from quran_academy.quran_surahs where name_ar = v_surah_name;
      if not found then
        raise exception using errcode = '22023', message = 'surah is not present in the Quran catalogue';
      end if;
      v_range_text := translate(coalesce(v_data->>'verseRange',''),
        '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹','01234567890123456789');
      v_range_match := regexp_match(v_range_text, '([0-9]+)[[:space:]]*[-–—][[:space:]]*([0-9]+)');
      if v_range_match is not null then
        v_ayah_from := v_range_match[1]::smallint;
        v_ayah_to := v_range_match[2]::smallint;
      else
        v_range_match := regexp_match(v_range_text, '([0-9]+)');
        if v_range_match is not null then
          v_ayah_from := v_range_match[1]::smallint;
          v_ayah_to := v_ayah_from;
        elsif position('كامل' in v_range_text) > 0 then
          v_ayah_from := 1;
          v_ayah_to := v_ayah_count;
        else
          raise exception using errcode = '22023', message = 'recitation verse range is invalid';
        end if;
      end if;
      if v_ayah_from < 1 or v_ayah_to > v_ayah_count or v_ayah_from > v_ayah_to then
        raise exception using errcode = '22023', message = 'recitation verse range is outside the surah';
      end if;

      insert into quran_academy.learning_records (
        id, academy_id, student_id, teacher_id, session_id, record_type, riwayah_code,
        surah_from, ayah_from, surah_to, ayah_to, notes, homework,
        recorded_by, approval_status, client_operation_id
      ) values (
        v_entity_id, v_op.academy_id, v_session.student_id, v_session.teacher_id, v_session.id,
        (v_data->>'recordType')::quran_academy.learning_record_type,
        v_data->>'riwayahCode', v_surah_id, v_ayah_from, v_surah_id, v_ayah_to,
        nullif(v_data->>'notes',''), nullif(v_data->>'homework',''),
        v_op.created_by, 'pending', v_op.client_operation_id
      ) on conflict (academy_id, client_operation_id) do nothing;

      v_assessment := v_data->'assessment';
      if jsonb_typeof(v_assessment) = 'object' then
        insert into quran_academy.recitation_assessments (
          academy_id, learning_record_id, student_id, teacher_id,
          overall_score, memorization_score, tajweed_score, fluency_score, focus_score,
          strengths, improvement_notes, homework, client_operation_id
        ) values (
          v_op.academy_id, v_entity_id, v_session.student_id, v_session.teacher_id,
          (v_assessment->>'overallScore')::smallint,
          (v_assessment->>'memorizationScore')::smallint,
          (v_assessment->>'tajweedScore')::smallint,
          (v_assessment->>'fluencyScore')::smallint,
          (v_assessment->>'focusScore')::smallint,
          nullif(v_assessment->>'strengths',''),
          nullif(v_assessment->>'improvementNotes',''),
          nullif(v_assessment->>'homework',''),
          v_op.client_operation_id
        ) on conflict (academy_id, client_operation_id) do nothing;
      end if;
    end if;

    update quran_academy.offline_operations
    set status='applied', applied_at=now(), synced_at=now(), claimed_by=null,
        lease_expires_at=null, last_error_code=null, last_error_message=null,
        error_message=null, updated_at=now()
    where id = p_operation_id;
    return 'applied';
  exception when others then
    get stacked diagnostics v_message = message_text, v_state = returned_sqlstate;
    if v_state in ('42501','22023','22P02','23503','23514','23502') then
      update quran_academy.offline_operations
      set status='conflict', last_error_code=v_state, last_error_message=left(v_message,500),
          error_message=left(v_message,500), claimed_by=null, lease_expires_at=null, updated_at=now()
      where id = p_operation_id;
      return 'conflict';
    end if;
    raise;
  end;
end;
$$;

revoke all on function quran_academy.claim_offline_operations(text,integer,integer) from public, anon, authenticated;
revoke all on function quran_academy.finish_offline_operation(uuid,text,text,text,text) from public, anon, authenticated;
revoke all on function quran_academy.apply_claimed_academy_operation(uuid,text) from public, anon, authenticated;
grant execute on function quran_academy.claim_offline_operations(text,integer,integer) to service_role;
grant execute on function quran_academy.finish_offline_operation(uuid,text,text,text,text) to service_role;
grant execute on function quran_academy.apply_claimed_academy_operation(uuid,text) to service_role;


alter table quran_academy.academies enable row level security;
alter table quran_academy.branches enable row level security;
alter table quran_academy.profiles enable row level security;
alter table quran_academy.academy_memberships enable row level security;
alter table quran_academy.teachers enable row level security;
alter table quran_academy.students enable row level security;
alter table quran_academy.guardians enable row level security;
alter table quran_academy.student_guardians enable row level security;
alter table quran_academy.halaqat enable row level security;
alter table quran_academy.enrollments enable row level security;
alter table quran_academy.riwayat enable row level security;
alter table quran_academy.quran_surahs enable row level security;
alter table quran_academy.quran_ayahs enable row level security;
alter table quran_academy.quran_ayah_texts enable row level security;
alter table quran_academy.learning_records enable row level security;
alter table quran_academy.recitation_assessments enable row level security;
alter table quran_academy.assessment_errors enable row level security;
alter table quran_academy.homework_assignments enable row level security;
alter table quran_academy.homework_submissions enable row level security;
alter table quran_academy.student_learning_plans enable row level security;
alter table quran_academy.learning_plan_days enable row level security;
alter table quran_academy.assessment_error_private_notes enable row level security;
alter table quran_academy.mushaf_position_checkpoints enable row level security;
alter table quran_academy.homework_attachments enable row level security;

alter table quran_academy.sessions enable row level security;
alter table quran_academy.attendance enable row level security;
alter table quran_academy.postponement_requests enable row level security;
alter table quran_academy.teacher_reviews enable row level security;
alter table quran_academy.pending_approvals enable row level security;
alter table quran_academy.audit_logs enable row level security;
alter table quran_academy.offline_operations enable row level security;
alter table quran_academy.conversations enable row level security;
alter table quran_academy.messages enable row level security;
alter table quran_academy.plans enable row level security;
alter table quran_academy.subscriptions enable row level security;
alter table quran_academy.invoices enable row level security;
alter table quran_academy.payments enable row level security;
alter table quran_academy.session_credits enable row level security;

create policy "members read academy" on quran_academy.academies for select to authenticated using (private.is_academy_member(id));
create policy "admins update academy" on quran_academy.academies for update to authenticated using (private.is_academy_admin(id)) with check (private.is_academy_admin(id));

create policy "members read branches" on quran_academy.branches for select to authenticated using (private.is_academy_member(academy_id));
create policy "admins manage branches" on quran_academy.branches for all to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));

create policy "users read own profile" on quran_academy.profiles for select to authenticated using (id=(select auth.uid()));
create policy "users update own profile" on quran_academy.profiles for update to authenticated using (id=(select auth.uid())) with check (id=(select auth.uid()));

create policy "users read own memberships" on quran_academy.academy_memberships for select to authenticated using (user_id=(select auth.uid()));
create policy "admins manage memberships" on quran_academy.academy_memberships for all to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));

create policy "members read teachers" on quran_academy.teachers for select to authenticated using (private.is_academy_member(academy_id));
create policy "admins manage teachers" on quran_academy.teachers for all to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));
create policy "members read students" on quran_academy.students for select to authenticated using (private.is_academy_member(academy_id));
create policy "admins manage students" on quran_academy.students for all to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));
create policy "members read guardians" on quran_academy.guardians for select to authenticated using (private.is_academy_member(academy_id));
create policy "admins manage guardians" on quran_academy.guardians for all to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));
create policy "members read student guardians" on quran_academy.student_guardians for select to authenticated using (private.is_academy_member(academy_id));
create policy "admins manage student guardians" on quran_academy.student_guardians for all to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));

create policy "members read halaqat" on quran_academy.halaqat for select to authenticated using (private.is_academy_member(academy_id));
create policy "admins manage halaqat" on quran_academy.halaqat for all to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));
create policy "members read enrollments" on quran_academy.enrollments for select to authenticated using (private.is_academy_member(academy_id));
create policy "admins manage enrollments" on quran_academy.enrollments for all to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));

create policy "authenticated read riwayat" on quran_academy.riwayat for select to authenticated using (true);
create policy "authenticated read surahs" on quran_academy.quran_surahs for select to authenticated using (true);
create policy "authenticated read ayahs" on quran_academy.quran_ayahs for select to authenticated using (true);
create policy "authenticated read ayah text" on quran_academy.quran_ayah_texts for select to authenticated using (true);

create policy "members read learning records" on quran_academy.learning_records for select to authenticated using (private.is_academy_member(academy_id));
create policy "members submit learning records" on quran_academy.learning_records for insert to authenticated with check (private.is_academy_member(academy_id) and recorded_by=(select auth.uid()));
create policy "admins review learning records" on quran_academy.learning_records for update to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));

create policy "members read assessments" on quran_academy.recitation_assessments for select to authenticated using (private.is_academy_member(academy_id));
create policy "teachers create assessments" on quran_academy.recitation_assessments for insert to authenticated with check (private.is_academy_member(academy_id));
create policy "admins manage assessments" on quran_academy.recitation_assessments for update to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));
create policy "members read assessment errors" on quran_academy.assessment_errors for select to authenticated using (private.is_academy_member(academy_id));
create policy "members create assessment errors" on quran_academy.assessment_errors for insert to authenticated with check (private.is_academy_member(academy_id));

create policy "members read sessions" on quran_academy.sessions for select to authenticated using (private.is_academy_member(academy_id));
create policy "admins manage sessions" on quran_academy.sessions for all to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));
create policy "members read attendance" on quran_academy.attendance for select to authenticated using (private.is_academy_member(academy_id));
create policy "members record attendance" on quran_academy.attendance for insert to authenticated with check (private.is_academy_member(academy_id) and marked_by=(select auth.uid()));
create policy "admins or marking user update attendance" on quran_academy.attendance for update to authenticated using (private.is_academy_admin(academy_id) or (private.is_academy_member(academy_id) and marked_by=(select auth.uid()))) with check (private.is_academy_admin(academy_id) or (private.is_academy_member(academy_id) and marked_by=(select auth.uid())));

create policy "members read postponements" on quran_academy.postponement_requests for select to authenticated using (private.is_academy_member(academy_id));
create policy "members request postponements" on quran_academy.postponement_requests for insert to authenticated with check (private.is_academy_member(academy_id) and requested_by=(select auth.uid()));
create policy "admins decide postponements" on quran_academy.postponement_requests for update to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));

create policy "members read teacher reviews" on quran_academy.teacher_reviews for select to authenticated using (private.is_academy_member(academy_id));
create policy "students submit teacher reviews" on quran_academy.teacher_reviews for insert to authenticated with check (private.is_academy_member(academy_id) and student_id in (select s.id from quran_academy.students s join quran_academy.academy_memberships m on m.id=s.membership_id where m.user_id=(select auth.uid()) and m.academy_id=teacher_reviews.academy_id));
create policy "admins moderate teacher reviews" on quran_academy.teacher_reviews for update to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));


create policy "members read conversations" on quran_academy.conversations for select to authenticated using (private.is_academy_member(academy_id));
create policy "members create conversations" on quran_academy.conversations for insert to authenticated with check (private.is_academy_member(academy_id));
create policy "members read messages" on quran_academy.messages for select to authenticated using (private.is_academy_member(academy_id));
create policy "members send messages as self" on quran_academy.messages for insert to authenticated with check (private.is_academy_member(academy_id) and sender_id=(select auth.uid()));

create policy "members read plans" on quran_academy.plans for select to authenticated using (private.is_academy_member(academy_id));
create policy "admins manage plans" on quran_academy.plans for all to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));
create policy "members read subscriptions" on quran_academy.subscriptions for select to authenticated using (private.is_academy_member(academy_id));
create policy "admins manage subscriptions" on quran_academy.subscriptions for all to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));
create policy "members read invoices" on quran_academy.invoices for select to authenticated using (private.is_academy_member(academy_id));
create policy "admins manage invoices" on quran_academy.invoices for all to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));
create policy "members read payments" on quran_academy.payments for select to authenticated using (private.is_academy_member(academy_id));
create policy "admins manage payments" on quran_academy.payments for all to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));
create policy "members read session credits" on quran_academy.session_credits for select to authenticated using (private.is_academy_member(academy_id));
create policy "admins manage session credits" on quran_academy.session_credits for all to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));

create policy "members read approvals" on quran_academy.pending_approvals for select to authenticated using (private.is_academy_member(academy_id));
create policy "members submit approvals" on quran_academy.pending_approvals for insert to authenticated with check (private.is_academy_member(academy_id) and submitted_by=(select auth.uid()));
create policy "admins review approvals" on quran_academy.pending_approvals for update to authenticated using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));

create policy "admins read audit logs" on quran_academy.audit_logs for select to authenticated using (private.is_academy_admin(academy_id));
create policy "members append audit logs" on quran_academy.audit_logs for insert to authenticated with check (private.is_academy_member(academy_id) and actor_id=(select auth.uid()));
create policy "members read own offline queue" on quran_academy.offline_operations for select to authenticated using (private.is_academy_member(academy_id) and created_by=(select auth.uid()));
create policy "members enqueue own offline operations" on quran_academy.offline_operations for insert to authenticated with check (
  private.is_academy_member(academy_id) and created_by=(select auth.uid())
  and status='queued' and attempt_count=0 and claimed_by is null
  and lease_expires_at is null and applied_at is null and failed_at is null
);

alter table quran_academy.teacher_reviews add constraint teacher_reviews_one_per_session unique (academy_id,session_id,student_id);

grant usage on schema quran_academy to authenticated;
grant select, insert, update on quran_academy.profiles to authenticated;
grant select, insert, update, delete on all tables in schema quran_academy to authenticated;

-- No anonymous access. Keep service-role credentials server-side only.
revoke all on all tables in schema quran_academy from anon;


-- OS-206 canonical role-scoped RLS policies (kept in sync with the versioned migration).
create or replace function private.is_student_self(target_academy uuid, target_student uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from quran_academy.students s
    join quran_academy.academy_memberships m on m.id=s.membership_id and m.academy_id=s.academy_id
    where s.academy_id=target_academy and s.id=target_student
      and m.user_id=(select auth.uid()) and m.is_active
      and m.role='student'
  );
$$;

create or replace function private.is_guardian_linked(target_academy uuid, target_student uuid, reports_only boolean default false)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from quran_academy.student_guardians sg
    join quran_academy.guardians g on g.id=sg.guardian_id and g.academy_id=sg.academy_id
    join quran_academy.academy_memberships m on m.id=g.membership_id and m.academy_id=g.academy_id
    where sg.academy_id=target_academy and sg.student_id=target_student
      and m.user_id=(select auth.uid()) and m.is_active and m.role='guardian'
      and (not reports_only or sg.can_view_reports)
  );
$$;

create or replace function private.is_teacher_assigned(target_academy uuid, target_student uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from quran_academy.teachers t
    join quran_academy.academy_memberships m on m.id=t.membership_id and m.academy_id=t.academy_id
    where t.academy_id=target_academy and m.user_id=(select auth.uid())
      and m.is_active and m.role='teacher' and (
        exists (select 1 from quran_academy.sessions se
          where se.academy_id=target_academy and se.student_id=target_student and se.teacher_id=t.id)
        or exists (select 1 from quran_academy.enrollments e
          join quran_academy.halaqat h on h.id=e.halaqa_id and h.academy_id=e.academy_id
          where e.academy_id=target_academy and e.student_id=target_student
            and e.status='active' and h.teacher_id=t.id and h.is_active)
      )
  );
$$;

create or replace function private.can_read_student(target_academy uuid, target_student uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select private.is_academy_admin(target_academy)
    or private.is_student_self(target_academy,target_student)
    or private.is_guardian_linked(target_academy,target_student,true)
    or private.is_teacher_assigned(target_academy,target_student);
$$;

create or replace function private.can_read_session(target_academy uuid, target_session uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from quran_academy.sessions s
    where s.academy_id=target_academy and s.id=target_session
      and (private.is_academy_admin(target_academy)
        or private.is_student_self(target_academy,s.student_id)
        or private.is_guardian_linked(target_academy,s.student_id,true)
        or private.is_teacher_assigned(target_academy,s.student_id)
          and exists (select 1 from quran_academy.teachers t
            join quran_academy.academy_memberships m on m.id=t.membership_id
            where t.id=s.teacher_id and t.academy_id=s.academy_id
              and m.user_id=(select auth.uid()) and m.is_active))
  );
$$;

revoke all on function private.is_student_self(uuid,uuid) from public,anon;
revoke all on function private.is_guardian_linked(uuid,uuid,boolean) from public,anon;
revoke all on function private.is_teacher_assigned(uuid,uuid) from public,anon;
revoke all on function private.can_read_student(uuid,uuid) from public,anon;
revoke all on function private.can_read_session(uuid,uuid) from public,anon;
grant execute on function private.is_student_self(uuid,uuid) to authenticated;
grant execute on function private.is_guardian_linked(uuid,uuid,boolean) to authenticated;
grant execute on function private.is_teacher_assigned(uuid,uuid) to authenticated;
grant execute on function private.can_read_student(uuid,uuid) to authenticated;
grant execute on function private.can_read_session(uuid,uuid) to authenticated;

-- Replace broad tenant-only SELECT policies with relationship-scoped policies.
drop policy if exists "members read teachers" on quran_academy.teachers;
drop policy if exists "members read students" on quran_academy.students;
drop policy if exists "members read guardians" on quran_academy.guardians;
drop policy if exists "members read student guardians" on quran_academy.student_guardians;
drop policy if exists "members read enrollments" on quran_academy.enrollments;
drop policy if exists "members read learning records" on quran_academy.learning_records;
drop policy if exists "members read assessments" on quran_academy.recitation_assessments;
drop policy if exists "members read assessment errors" on quran_academy.assessment_errors;
drop policy if exists "members read sessions" on quran_academy.sessions;
drop policy if exists "members read attendance" on quran_academy.attendance;
drop policy if exists "members read postponements" on quran_academy.postponement_requests;
drop policy if exists "members read teacher reviews" on quran_academy.teacher_reviews;
drop policy if exists "members read conversations" on quran_academy.conversations;
drop policy if exists "members read messages" on quran_academy.messages;
drop policy if exists "members read subscriptions" on quran_academy.subscriptions;
drop policy if exists "members read invoices" on quran_academy.invoices;
drop policy if exists "members read payments" on quran_academy.payments;
drop policy if exists "members read session credits" on quran_academy.session_credits;

create policy "scoped read teachers" on quran_academy.teachers for select to authenticated
using (private.is_academy_admin(academy_id) or membership_id in (
  select m.id from quran_academy.academy_memberships m where m.user_id=(select auth.uid()) and m.is_active
) or exists (select 1 from quran_academy.sessions s where s.academy_id=teachers.academy_id
  and s.teacher_id=teachers.id and private.can_read_student(s.academy_id,s.student_id)));

create policy "scoped read students" on quran_academy.students for select to authenticated
using (private.can_read_student(academy_id,id));

create policy "scoped read guardians" on quran_academy.guardians for select to authenticated
using (private.is_academy_admin(academy_id) or membership_id in (
  select m.id from quran_academy.academy_memberships m where m.user_id=(select auth.uid()) and m.is_active
));

create policy "scoped read student guardian links" on quran_academy.student_guardians for select to authenticated
using (private.is_academy_admin(academy_id)
  or private.is_guardian_linked(academy_id,student_id,false)
  or private.can_read_student(academy_id,student_id));

create policy "scoped read enrollments" on quran_academy.enrollments for select to authenticated
using (private.is_academy_admin(academy_id) or private.can_read_student(academy_id,student_id));

create policy "scoped read learning records" on quran_academy.learning_records for select to authenticated
using (private.can_read_student(academy_id,student_id));

drop policy if exists "members submit learning records" on quran_academy.learning_records;
create policy "assigned teachers submit learning records" on quran_academy.learning_records for insert to authenticated
with check (recorded_by=(select auth.uid()) and private.is_teacher_assigned(academy_id,student_id)
  and teacher_id in (select t.id from quran_academy.teachers t join quran_academy.academy_memberships m
    on m.id=t.membership_id where t.academy_id=learning_records.academy_id
      and m.user_id=(select auth.uid()) and m.is_active));

create policy "scoped read assessments" on quran_academy.recitation_assessments for select to authenticated
using (private.can_read_student(academy_id,student_id));

drop policy if exists "teachers create assessments" on quran_academy.recitation_assessments;
create policy "assigned teachers create assessments" on quran_academy.recitation_assessments for insert to authenticated
with check (private.is_teacher_assigned(academy_id,student_id)
  and teacher_id in (select t.id from quran_academy.teachers t join quran_academy.academy_memberships m
    on m.id=t.membership_id where t.academy_id=recitation_assessments.academy_id
      and m.user_id=(select auth.uid()) and m.is_active)
  and exists (select 1 from quran_academy.learning_records lr
    where lr.id=learning_record_id and lr.academy_id=recitation_assessments.academy_id
      and lr.student_id=recitation_assessments.student_id));

create policy "scoped read assessment errors" on quran_academy.assessment_errors for select to authenticated
using (exists (select 1 from quran_academy.recitation_assessments a
  where a.id=assessment_id and a.academy_id=assessment_errors.academy_id
    and private.can_read_student(a.academy_id,a.student_id)));

drop policy if exists "members create assessment errors" on quran_academy.assessment_errors;
create policy "assigned teachers create assessment errors" on quran_academy.assessment_errors for insert to authenticated
with check (exists (select 1 from quran_academy.recitation_assessments a
  where a.id=assessment_id and a.academy_id=assessment_errors.academy_id
    and private.is_teacher_assigned(a.academy_id,a.student_id)));

create policy homework_assignments_scoped_read on quran_academy.homework_assignments for select to authenticated
 using (private.is_academy_admin(academy_id) or private.can_read_student(academy_id,student_id));
create policy homework_assignments_staff_insert on quran_academy.homework_assignments for insert to authenticated
 with check (private.is_academy_admin(academy_id) or private.is_teacher_assigned(academy_id,student_id));
create policy homework_assignments_staff_update on quran_academy.homework_assignments for update to authenticated
 using (private.is_academy_admin(academy_id) or private.is_teacher_assigned(academy_id,student_id))
 with check (private.is_academy_admin(academy_id) or private.is_teacher_assigned(academy_id,student_id));
create policy homework_submissions_scoped_read on quran_academy.homework_submissions for select to authenticated
 using (private.is_academy_admin(academy_id) or private.can_read_student(academy_id,student_id));
grant select on quran_academy.homework_assignments,quran_academy.homework_submissions to authenticated;
drop policy if exists wird_learning_plans_scoped_read on quran_academy.student_learning_plans;
create policy wird_learning_plans_scoped_read on quran_academy.student_learning_plans
for select to authenticated
using (private.is_academy_admin(academy_id) or private.can_read_student(academy_id,student_id));
drop policy if exists wird_learning_plans_staff_insert on quran_academy.student_learning_plans;
create policy wird_learning_plans_staff_insert on quran_academy.student_learning_plans
for insert to authenticated
with check (
  created_by=(select auth.uid())
  and (private.is_academy_admin(academy_id) or private.is_teacher_assigned(academy_id,student_id))
);
drop policy if exists wird_learning_plans_staff_update on quran_academy.student_learning_plans;
create policy wird_learning_plans_staff_update on quran_academy.student_learning_plans
for update to authenticated
using (private.is_academy_admin(academy_id) or private.is_teacher_assigned(academy_id,student_id))
with check (private.is_academy_admin(academy_id) or private.is_teacher_assigned(academy_id,student_id));

drop policy if exists wird_learning_plan_days_scoped_read on quran_academy.learning_plan_days;
create policy wird_learning_plan_days_scoped_read on quran_academy.learning_plan_days
for select to authenticated
using (exists (
  select 1 from quran_academy.student_learning_plans p
  where p.academy_id=learning_plan_days.academy_id and p.id=learning_plan_days.plan_id
    and (private.is_academy_admin(p.academy_id) or private.can_read_student(p.academy_id,p.student_id))
));
drop policy if exists wird_learning_plan_days_staff_insert on quran_academy.learning_plan_days;
create policy wird_learning_plan_days_staff_insert on quran_academy.learning_plan_days
for insert to authenticated
with check (
  updated_by=(select auth.uid())
  and exists (select 1 from quran_academy.student_learning_plans p
    where p.academy_id=learning_plan_days.academy_id and p.id=learning_plan_days.plan_id
      and (private.is_academy_admin(p.academy_id) or private.is_teacher_assigned(p.academy_id,p.student_id)))
);
drop policy if exists wird_learning_plan_days_staff_update on quran_academy.learning_plan_days;
create policy wird_learning_plan_days_staff_update on quran_academy.learning_plan_days
for update to authenticated
using (exists (select 1 from quran_academy.student_learning_plans p
  where p.academy_id=learning_plan_days.academy_id and p.id=learning_plan_days.plan_id
    and (private.is_academy_admin(p.academy_id) or private.is_teacher_assigned(p.academy_id,p.student_id))))
with check (
  updated_by=(select auth.uid())
  and exists (select 1 from quran_academy.student_learning_plans p
    where p.academy_id=learning_plan_days.academy_id and p.id=learning_plan_days.plan_id
      and (private.is_academy_admin(p.academy_id) or private.is_teacher_assigned(p.academy_id,p.student_id)))
);

drop policy if exists wird_error_private_notes_staff_read on quran_academy.assessment_error_private_notes;
create policy wird_error_private_notes_staff_read on quran_academy.assessment_error_private_notes
for select to authenticated
using (
  private.is_academy_admin(academy_id)
  or (private.is_teacher_assigned(academy_id,(select a.student_id
      from quran_academy.assessment_errors e
      join quran_academy.recitation_assessments a on a.academy_id=e.academy_id and a.id=e.assessment_id
      where e.academy_id=assessment_error_private_notes.academy_id and e.id=assessment_error_private_notes.assessment_error_id))
      and exists (select 1 from quran_academy.teachers t join quran_academy.academy_memberships m
        on m.academy_id=t.academy_id and m.id=t.membership_id
        where t.academy_id=assessment_error_private_notes.academy_id
          and t.id=assessment_error_private_notes.teacher_id and m.user_id=(select auth.uid()) and m.is_active))
);
drop policy if exists wird_error_private_notes_teacher_insert on quran_academy.assessment_error_private_notes;
create policy wird_error_private_notes_teacher_insert on quran_academy.assessment_error_private_notes
for insert to authenticated
with check (
  author_user_id=(select auth.uid())
  and private.is_teacher_assigned(academy_id,(select a.student_id
      from quran_academy.assessment_errors e
      join quran_academy.recitation_assessments a on a.academy_id=e.academy_id and a.id=e.assessment_id
      where e.academy_id=assessment_error_private_notes.academy_id and e.id=assessment_error_private_notes.assessment_error_id))
  and exists (select 1 from quran_academy.teachers t join quran_academy.academy_memberships m
    on m.academy_id=t.academy_id and m.id=t.membership_id
    where t.academy_id=assessment_error_private_notes.academy_id
      and t.id=assessment_error_private_notes.teacher_id and m.user_id=(select auth.uid()) and m.is_active)
);

drop policy if exists wird_mushaf_checkpoint_read on quran_academy.mushaf_position_checkpoints;
create policy wird_mushaf_checkpoint_read on quran_academy.mushaf_position_checkpoints
for select to authenticated
using (private.is_academy_admin(academy_id) or exists (
  select 1 from quran_academy.sessions s
  where s.academy_id=mushaf_position_checkpoints.academy_id
    and s.id=mushaf_position_checkpoints.session_id
    and private.can_read_student(s.academy_id,s.student_id)
));
drop policy if exists wird_mushaf_checkpoint_teacher_write on quran_academy.mushaf_position_checkpoints;
create policy wird_mushaf_checkpoint_teacher_write on quran_academy.mushaf_position_checkpoints
for all to authenticated
using (exists (
  select 1 from quran_academy.sessions s
  where s.academy_id=mushaf_position_checkpoints.academy_id
    and s.id=mushaf_position_checkpoints.session_id
    and s.teacher_id=mushaf_position_checkpoints.teacher_id
    and private.is_teacher_assigned(s.academy_id,s.student_id)
    and exists (select 1 from quran_academy.teachers t join quran_academy.academy_memberships m
      on m.academy_id=t.academy_id and m.id=t.membership_id
      where t.academy_id=s.academy_id and t.id=s.teacher_id
        and m.user_id=(select auth.uid()) and m.is_active)
))
with check (
  updated_by=(select auth.uid())
  and exists (select 1 from quran_academy.sessions s
    join quran_academy.teachers t on t.academy_id=s.academy_id and t.id=s.teacher_id
    join quran_academy.academy_memberships m on m.academy_id=t.academy_id and m.id=t.membership_id
    where s.academy_id=mushaf_position_checkpoints.academy_id
      and s.id=mushaf_position_checkpoints.session_id
      and s.teacher_id=mushaf_position_checkpoints.teacher_id
      and m.user_id=(select auth.uid()) and m.is_active)
);

drop policy if exists wird_homework_attachments_read on quran_academy.homework_attachments;
create policy wird_homework_attachments_read on quran_academy.homework_attachments
for select to authenticated
using (private.is_academy_admin(academy_id) or private.can_read_student(academy_id,student_id));
drop policy if exists wird_homework_attachments_student_insert on quran_academy.homework_attachments;
create policy wird_homework_attachments_student_insert on quran_academy.homework_attachments
for insert to authenticated
with check (
  uploaded_by=(select auth.uid())
  and private.is_student_self(academy_id,student_id)
  and exists (select 1 from quran_academy.homework_assignments a
    where a.academy_id=homework_attachments.academy_id and a.id=homework_attachments.assignment_id
      and a.student_id=homework_attachments.student_id and a.status='assigned')
);
drop policy if exists wird_homework_attachments_student_update on quran_academy.homework_attachments;
create policy wird_homework_attachments_student_update on quran_academy.homework_attachments
for update to authenticated
using (private.is_student_self(academy_id,student_id) and uploaded_by=(select auth.uid()))
with check (private.is_student_self(academy_id,student_id) and uploaded_by=(select auth.uid()));
drop policy if exists wird_homework_attachments_student_delete on quran_academy.homework_attachments;
create policy wird_homework_attachments_student_delete on quran_academy.homework_attachments
for delete to authenticated
using (private.is_student_self(academy_id,student_id) and uploaded_by=(select auth.uid()));


create policy "scoped read sessions" on quran_academy.sessions for select to authenticated
using (private.can_read_student(academy_id,student_id));

create policy "scoped read attendance" on quran_academy.attendance for select to authenticated
using (private.can_read_student(academy_id,student_id));

drop policy if exists "members record attendance" on quran_academy.attendance;
create policy "assigned teachers record attendance" on quran_academy.attendance for insert to authenticated
with check (marked_by=(select auth.uid()) and private.is_teacher_assigned(academy_id,student_id)
  and exists (select 1 from quran_academy.sessions s where s.id=session_id
    and s.academy_id=attendance.academy_id and s.student_id=attendance.student_id
    and private.can_read_session(s.academy_id,s.id)));

create policy "scoped read postponements" on quran_academy.postponement_requests for select to authenticated
using (private.is_academy_admin(academy_id)
  or exists (select 1 from quran_academy.sessions s where s.id=session_id
    and s.academy_id=postponement_requests.academy_id
    and (private.is_student_self(s.academy_id,s.student_id)
      or private.is_guardian_linked(s.academy_id,s.student_id,true)
      or private.is_teacher_assigned(s.academy_id,s.student_id))));

drop policy if exists "members request postponements" on quran_academy.postponement_requests;
create policy "students and guardians request postponements" on quran_academy.postponement_requests for insert to authenticated
with check (requested_by=(select auth.uid()) and exists (select 1 from quran_academy.sessions s
  where s.id=session_id and s.academy_id=postponement_requests.academy_id
    and (private.is_student_self(s.academy_id,s.student_id)
      or private.is_guardian_linked(s.academy_id,s.student_id,true))));

create policy "scoped read teacher reviews" on quran_academy.teacher_reviews for select to authenticated
using (private.is_academy_admin(academy_id) or (is_visible and private.can_read_student(academy_id,student_id))
  or private.is_student_self(academy_id,student_id));

create policy "scoped read conversations" on quran_academy.conversations for select to authenticated
using (private.is_academy_admin(academy_id)
  or private.is_student_self(academy_id,student_id)
  or (private.is_teacher_assigned(academy_id,student_id) and exists (
    select 1 from quran_academy.teachers t
    join quran_academy.academy_memberships m on m.id=t.membership_id and m.academy_id=t.academy_id
    where t.id=conversations.teacher_id and t.academy_id=conversations.academy_id
      and m.user_id=(select auth.uid()) and m.is_active and m.role='teacher'
  )));

drop policy if exists "members create conversations" on quran_academy.conversations;
create policy "assigned participants create conversations" on quran_academy.conversations for insert to authenticated
with check (private.is_academy_admin(academy_id)
  or private.is_student_self(academy_id,student_id)
  or (private.is_teacher_assigned(academy_id,student_id)
    and exists (select 1 from quran_academy.teachers t join quran_academy.academy_memberships m
      on m.id=t.membership_id and m.academy_id=t.academy_id
      where t.id=conversations.teacher_id and t.academy_id=conversations.academy_id
        and m.user_id=(select auth.uid()) and m.is_active and m.role='teacher')));

create policy "scoped read messages" on quran_academy.messages for select to authenticated
using (private.is_academy_admin(academy_id) or exists (
  select 1 from quran_academy.conversations c where c.id=messages.conversation_id
    and c.academy_id=messages.academy_id
    and (private.is_student_self(c.academy_id,c.student_id)
      or (private.is_teacher_assigned(c.academy_id,c.student_id) and exists (
        select 1 from quran_academy.teachers t
        join quran_academy.academy_memberships m on m.id=t.membership_id and m.academy_id=t.academy_id
        where t.id=c.teacher_id and t.academy_id=c.academy_id
          and m.user_id=(select auth.uid()) and m.is_active and m.role='teacher'
      )))));

drop policy if exists "members send messages as self" on quran_academy.messages;
create policy "participants send messages as self" on quran_academy.messages for insert to authenticated
with check (sender_id=(select auth.uid()) and exists (
  select 1 from quran_academy.conversations c where c.id=messages.conversation_id
    and c.academy_id=messages.academy_id
    and (private.is_student_self(c.academy_id,c.student_id)
      or (private.is_teacher_assigned(c.academy_id,c.student_id) and exists (
        select 1 from quran_academy.teachers t
        join quran_academy.academy_memberships m on m.id=t.membership_id and m.academy_id=t.academy_id
        where t.id=c.teacher_id and t.academy_id=c.academy_id
          and m.user_id=(select auth.uid()) and m.is_active and m.role='teacher'
      )))));

create or replace function private.mark_conversation_messages_read(
  p_academy_id uuid,
  p_conversation_id uuid
) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_conversation quran_academy.conversations%rowtype;
  v_rows integer := 0;
begin
  if v_user_id is null then
    raise exception using errcode='42501', message='authenticated account required';
  end if;

  select c.* into v_conversation
  from quran_academy.conversations c
  where c.academy_id=p_academy_id and c.id=p_conversation_id;

  if not found then
    raise exception using errcode='42501', message='conversation is not available to this account';
  end if;

  if not (
    private.is_student_self(v_conversation.academy_id,v_conversation.student_id)
    or (
      private.is_teacher_assigned(v_conversation.academy_id,v_conversation.student_id)
      and exists (
        select 1
        from quran_academy.teachers t
        join quran_academy.academy_memberships m
          on m.id=t.membership_id and m.academy_id=t.academy_id
        where t.academy_id=v_conversation.academy_id
          and t.id=v_conversation.teacher_id
          and m.user_id=v_user_id and m.is_active and t.is_active
          and m.role='teacher'
      )
    )
  ) then
    raise exception using errcode='42501', message='only the assigned conversation participants may mark messages read';
  end if;

  update quran_academy.messages m
  set read_at=now()
  where m.academy_id=v_conversation.academy_id
    and m.conversation_id=v_conversation.id
    and m.sender_id<>v_user_id
    and m.read_at is null;

  get diagnostics v_rows = row_count;
  return v_rows;
end;
$$;

revoke all on function private.mark_conversation_messages_read(uuid,uuid) from public, anon;
grant execute on function private.mark_conversation_messages_read(uuid,uuid) to authenticated;

create or replace function quran_academy.mark_conversation_messages_read(
  p_academy_id uuid,
  p_conversation_id uuid
) returns integer
language sql
security invoker
set search_path = ''
as $$
  select private.mark_conversation_messages_read(p_academy_id,p_conversation_id);
$$;

revoke all on function quran_academy.mark_conversation_messages_read(uuid,uuid) from public, anon;
grant execute on function quran_academy.mark_conversation_messages_read(uuid,uuid) to authenticated;

create policy "scoped read subscriptions" on quran_academy.subscriptions for select to authenticated
using (private.is_academy_admin(academy_id) or private.can_read_student(academy_id,student_id));

create policy "scoped read invoices" on quran_academy.invoices for select to authenticated
using (private.is_academy_admin(academy_id)
  or private.is_student_self(academy_id,student_id)
  or private.is_guardian_linked(academy_id,student_id,true));

create policy "scoped read payments" on quran_academy.payments for select to authenticated
using (private.is_academy_admin(academy_id) or exists (
  select 1 from quran_academy.invoices i where i.id=invoice_id
    and i.academy_id=payments.academy_id
    and (private.is_student_self(i.academy_id,i.student_id)
      or private.is_guardian_linked(i.academy_id,i.student_id,true))));

create policy "scoped read session credits" on quran_academy.session_credits for select to authenticated
using (private.is_academy_admin(academy_id)
  or private.is_student_self(academy_id,student_id)
  or private.is_guardian_linked(academy_id,student_id,true));

-- Guard against reassignment/forged actor fields on updates to sensitive rows.
create or replace function private.prevent_sensitive_row_reassignment()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  old_row jsonb := to_jsonb(old);
  new_row jsonb := to_jsonb(new);
begin
  if old_row->'academy_id' is distinct from new_row->'academy_id' then
    raise exception 'academy_id is immutable';
  end if;
  if tg_table_name in ('learning_records','attendance','recitation_assessments','teacher_reviews','invoices','session_credits')
     and old_row->'student_id' is distinct from new_row->'student_id' then
    raise exception 'student_id is immutable';
  end if;
  if tg_table_name in ('learning_records','attendance','messages','postponement_requests')
     and (case tg_table_name
       when 'learning_records' then old_row->'recorded_by' is distinct from new_row->'recorded_by'
       when 'attendance' then old_row->'marked_by' is distinct from new_row->'marked_by'
       when 'messages' then old_row->'sender_id' is distinct from new_row->'sender_id'
       when 'postponement_requests' then old_row->'requested_by' is distinct from new_row->'requested_by'
       else false end) then
    raise exception 'actor identity is immutable';
  end if;
  return new;
end;
$$;
revoke all on function private.prevent_sensitive_row_reassignment() from public,anon;

drop trigger if exists protect_learning_records_identity on quran_academy.learning_records;
create trigger protect_learning_records_identity before update on quran_academy.learning_records
for each row execute function private.prevent_sensitive_row_reassignment();
drop trigger if exists protect_attendance_identity on quran_academy.attendance;
create trigger protect_attendance_identity before update on quran_academy.attendance
for each row execute function private.prevent_sensitive_row_reassignment();
drop trigger if exists protect_assessments_identity on quran_academy.recitation_assessments;
create trigger protect_assessments_identity before update on quran_academy.recitation_assessments
for each row execute function private.prevent_sensitive_row_reassignment();
drop trigger if exists protect_teacher_reviews_identity on quran_academy.teacher_reviews;
create trigger protect_teacher_reviews_identity before update on quran_academy.teacher_reviews
for each row execute function private.prevent_sensitive_row_reassignment();
drop trigger if exists protect_invoices_identity on quran_academy.invoices;
create trigger protect_invoices_identity before update on quran_academy.invoices
for each row execute function private.prevent_sensitive_row_reassignment();
drop trigger if exists protect_session_credits_identity on quran_academy.session_credits;
create trigger protect_session_credits_identity before update on quran_academy.session_credits
for each row execute function private.prevent_sensitive_row_reassignment();


create or replace function quran_academy.guardian_student_roster()
returns table(student_id uuid, student_name text, current_level text)
language sql stable security definer set search_path = ''
as $guardian$
  select s.id, p.full_name, s.current_level
  from quran_academy.student_guardians sg
  join quran_academy.guardians g on g.id=sg.guardian_id and g.academy_id=sg.academy_id
  join quran_academy.academy_memberships gm on gm.id=g.membership_id and gm.academy_id=g.academy_id
  join quran_academy.students s on s.id=sg.student_id and s.academy_id=sg.academy_id
  join quran_academy.academy_memberships sm on sm.id=s.membership_id and sm.academy_id=s.academy_id
  join quran_academy.profiles p on p.id=sm.user_id
  where gm.user_id=(select auth.uid()) and gm.is_active and gm.role='guardian'
    and sg.can_view_reports;
$guardian$;
revoke all on function quran_academy.guardian_student_roster() from public,anon;
grant execute on function quran_academy.guardian_student_roster() to authenticated;

-- Group 6 / finance: persisted manual transfer proofs and atomic review.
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
create index if not exists payment_submissions_invoice_created_idx on quran_academy.payment_submissions(academy_id,invoice_id,created_at desc);
alter table quran_academy.payment_submissions enable row level security;
drop policy if exists "students and admins read payment submissions" on quran_academy.payment_submissions;
create policy "students and admins read payment submissions" on quran_academy.payment_submissions for select to authenticated
 using (private.is_academy_admin(academy_id) or private.is_student_self(academy_id,student_id));
drop policy if exists "students submit own payment proofs" on quran_academy.payment_submissions;
create policy "students submit own payment proofs" on quran_academy.payment_submissions for insert to authenticated
 with check (submitted_by=(select auth.uid()) and status='pending' and reviewed_by is null and reviewed_at is null
  and private.is_student_self(academy_id,student_id)
  and exists(select 1 from quran_academy.invoices i where i.id=invoice_id and i.academy_id=payment_submissions.academy_id
   and i.student_id=payment_submissions.student_id and i.status in ('issued','partially_paid') and amount<=i.amount));
drop policy if exists "admins review payment submissions" on quran_academy.payment_submissions;
create policy "admins review payment submissions" on quran_academy.payment_submissions for update to authenticated
 using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));
create or replace function quran_academy.review_payment_submission(target_submission uuid, approve boolean)
returns void language plpgsql security definer set search_path = ''
as $$
declare row_data quran_academy.payment_submissions%rowtype; invoice_total numeric(12,2); paid_total numeric(12,2);
begin
 select * into row_data from quran_academy.payment_submissions where id=target_submission for update;
 if not found then raise exception 'Payment proof not found'; end if;
 if not private.is_academy_admin(row_data.academy_id) then raise exception 'Admin permission required'; end if;
 if row_data.status<>'pending' then raise exception 'Payment proof already reviewed'; end if;
 if approve then
  select amount into invoice_total from quran_academy.invoices where id=row_data.invoice_id and academy_id=row_data.academy_id and student_id=row_data.student_id for update;
  if invoice_total is null then raise exception 'Invoice not found'; end if;
  insert into quran_academy.payments(academy_id,invoice_id,amount,currency,method,reference,recorded_by)
   select row_data.academy_id,row_data.invoice_id,row_data.amount,i.currency,row_data.method,row_data.reference,(select auth.uid())
   from quran_academy.invoices i where i.id=row_data.invoice_id and i.academy_id=row_data.academy_id;
  select coalesce(sum(amount),0) into paid_total from quran_academy.payments where academy_id=row_data.academy_id and invoice_id=row_data.invoice_id;
  update quran_academy.invoices set status=case when paid_total>=invoice_total then 'paid' else 'partially_paid' end
   where id=row_data.invoice_id and academy_id=row_data.academy_id;
  update quran_academy.payment_submissions set status='accepted',reviewed_by=(select auth.uid()),reviewed_at=now() where id=target_submission;
 else
  update quran_academy.payment_submissions set status='rejected',reviewed_by=(select auth.uid()),reviewed_at=now() where id=target_submission;
 end if;
end;
$$;
revoke all on function quran_academy.review_payment_submission(uuid,boolean) from public,anon;
grant execute on function quran_academy.review_payment_submission(uuid,boolean) to authenticated;

-- Private per-account profile media. Storage DDL is conditional so the canonical
-- PostgreSQL schema can also be validated in the lightweight CI database.
do $$
begin
  if to_regclass('storage.buckets') is not null then
    execute $bucket$
      insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
      values ('profile-media', 'profile-media', false, 3145728, array['image/jpeg','image/png','image/webp','image/avif'])
      on conflict (id) do update set public=false, file_size_limit=excluded.file_size_limit, allowed_mime_types=excluded.allowed_mime_types
    $bucket$;
    execute $bucket2$
      insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
      values ('homework-private','homework-private',false,10485760,
        array['audio/mpeg','audio/mp4','audio/wav','audio/webm','image/jpeg','image/png','image/webp','application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
      on conflict (id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types
    $bucket2$;
  end if;
  if to_regclass('storage.objects') is not null then
    execute 'drop policy if exists "profile media read own folder" on storage.objects';
    execute 'drop policy if exists "profile media insert own folder" on storage.objects';
    execute 'drop policy if exists "profile media update own folder" on storage.objects';
    execute 'drop policy if exists "profile media delete own folder" on storage.objects';
    execute $p$ create policy "profile media read own folder" on storage.objects for select to authenticated using (bucket_id='profile-media' and (storage.foldername(name))[1]=(select auth.uid())::text) $p$;
    execute $p$ create policy "profile media insert own folder" on storage.objects for insert to authenticated with check (bucket_id='profile-media' and (storage.foldername(name))[1]=(select auth.uid())::text) $p$;
    execute $p$ create policy "profile media update own folder" on storage.objects for update to authenticated using (bucket_id='profile-media' and (storage.foldername(name))[1]=(select auth.uid())::text) with check (bucket_id='profile-media' and (storage.foldername(name))[1]=(select auth.uid())::text) $p$;
    execute $p$ create policy "profile media delete own folder" on storage.objects for delete to authenticated using (bucket_id='profile-media' and (storage.foldername(name))[1]=(select auth.uid())::text) $p$;
    execute 'drop policy if exists wird_homework_storage_read on storage.objects';
    execute $p$ create policy wird_homework_storage_read on storage.objects for select to authenticated
      using (bucket_id='homework-private' and exists (select 1 from quran_academy.homework_assignments a
        where a.academy_id::text=split_part(name,'/',1) and a.student_id::text=split_part(name,'/',2)
          and a.id::text=split_part(name,'/',3) and (private.is_academy_admin(a.academy_id) or private.can_read_student(a.academy_id,a.student_id)))) $p$;
    execute 'drop policy if exists wird_homework_storage_insert on storage.objects';
    execute $p$ create policy wird_homework_storage_insert on storage.objects for insert to authenticated
      with check (bucket_id='homework-private' and exists (select 1 from quran_academy.homework_assignments a
        where a.academy_id::text=split_part(name,'/',1) and a.student_id::text=split_part(name,'/',2)
          and a.id::text=split_part(name,'/',3) and a.status='assigned' and private.is_student_self(a.academy_id,a.student_id))) $p$;
    execute 'drop policy if exists wird_homework_storage_delete on storage.objects';
    execute $p$ create policy wird_homework_storage_delete on storage.objects for delete to authenticated
      using (bucket_id='homework-private' and exists (select 1 from quran_academy.homework_assignments a
        where a.academy_id::text=split_part(name,'/',1) and a.student_id::text=split_part(name,'/',2)
          and a.id::text=split_part(name,'/',3) and private.is_student_self(a.academy_id,a.student_id))) $p$;
  end if;
end $$;

-- Group 5 / item 19: durable in-app academy notifications and per-account read receipts.
create table if not exists quran_academy.academy_notifications (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 sender_user_id uuid not null references quran_academy.profiles(id),
 recipient_email text,
 title text not null check (char_length(btrim(title)) between 1 and 90),
 body text not null check (char_length(btrim(body)) between 1 and 500),
 created_at timestamptz not null default now()
);
create index if not exists academy_notifications_recipient_created_idx
 on quran_academy.academy_notifications(academy_id, lower(recipient_email), created_at desc);
create table if not exists quran_academy.academy_notification_reads (
 notification_id uuid not null references quran_academy.academy_notifications(id) on delete cascade,
 user_id uuid not null references quran_academy.profiles(id) on delete cascade,
 read_at timestamptz not null default now(),
 primary key(notification_id,user_id)
);
create index if not exists academy_notification_reads_user_idx
 on quran_academy.academy_notification_reads(user_id,read_at desc);
alter table quran_academy.academy_notifications enable row level security;
alter table quran_academy.academy_notification_reads enable row level security;
drop policy if exists "members read addressed academy notifications" on quran_academy.academy_notifications;
create policy "members read addressed academy notifications" on quran_academy.academy_notifications
 for select to authenticated
 using (
  private.is_academy_member(academy_id)
  and (
   private.is_academy_admin(academy_id)
   or recipient_email is null
   or lower(recipient_email)=lower((select auth.jwt()->>'email'))
  )
 );
drop policy if exists "admins create academy notifications" on quran_academy.academy_notifications;
create policy "admins create academy notifications" on quran_academy.academy_notifications
 for insert to authenticated
 with check (
  sender_user_id=(select auth.uid())
  and private.is_academy_admin(academy_id)
 );
drop policy if exists "users read own notification receipts" on quran_academy.academy_notification_reads;
create policy "users read own notification receipts" on quran_academy.academy_notification_reads
 for select to authenticated using (user_id=(select auth.uid()));
drop policy if exists "users create own notification receipts" on quran_academy.academy_notification_reads;
create policy "users create own notification receipts" on quran_academy.academy_notification_reads
 for insert to authenticated
 with check (
  user_id=(select auth.uid())
  and exists (
   select 1 from quran_academy.academy_notifications n
   where n.id=notification_id
    and private.is_academy_member(n.academy_id)
    and (private.is_academy_admin(n.academy_id) or n.recipient_email is null or lower(n.recipient_email)=lower((select auth.jwt()->>'email')))
  )
 );


-- Explicit Data API privileges for the notification tables created below the broad table grant.
grant select, insert on table quran_academy.academy_notifications to authenticated;
grant select, insert on table quran_academy.academy_notification_reads to authenticated;

-- OS-226 unique usernames
-- Stable Instagram-style usernames for every academy account.
begin;

alter table quran_academy.profiles
  add column if not exists username text;

-- Existing accounts receive deterministic, non-identifying handles; admins can
-- replace them with memorable handles such as @mohamed afterwards.
update quran_academy.profiles
set username = 'user_' || substr(replace(id::text, '-', ''), 1, 12)
where username is null or btrim(username) = '';

alter table quran_academy.profiles
  alter column username set not null;

alter table quran_academy.profiles
  add constraint profiles_username_format
  check (username = lower(username) and username ~ '^[a-z0-9_]{3,30}$');

create unique index if not exists profiles_username_unique
  on quran_academy.profiles (lower(username));

create or replace function private.assign_default_profile_username()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.username is null or btrim(new.username) = '' then
    new.username := 'user_' || substr(replace(coalesce(new.id, gen_random_uuid())::text, '-', ''), 1, 12);
  end if;
  new.username := lower(trim(both '@' from btrim(new.username)));
  return new;
end;
$$;

drop trigger if exists profiles_assign_default_username on quran_academy.profiles;
create trigger profiles_assign_default_username
before insert on quran_academy.profiles
for each row execute function private.assign_default_profile_username();

create or replace function quran_academy.academy_admin_set_username(
  p_academy_id uuid,
  p_target_user_id uuid,
  p_username text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_username text;
begin
  if (select auth.uid()) is null then
    raise exception using errcode = '42501', message = 'authentication required';
  end if;
  if not private.is_academy_admin(p_academy_id) then
    raise exception using errcode = '42501', message = 'academy admin access required';
  end if;
  if not exists (
    select 1 from quran_academy.academy_memberships m
    where m.academy_id = p_academy_id
      and m.user_id = p_target_user_id
      and m.is_active
  ) then
    raise exception using errcode = '42501', message = 'target must be an active member of this academy';
  end if;

  v_username := lower(trim(both '@' from btrim(coalesce(p_username, ''))));
  if v_username !~ '^[a-z0-9_]{3,30}$' then
    raise exception using errcode = '22023', message = 'username must be 3-30 characters: lowercase letters, numbers, or underscores';
  end if;

  update quran_academy.profiles
  set username = v_username, updated_at = now()
  where id = p_target_user_id;

  if not found then
    raise exception using errcode = 'P0002', message = 'profile not found';
  end if;
  return v_username;
exception
  when unique_violation then
    raise exception using errcode = '23505', message = 'username is already taken';
end;
$$;

revoke all on function private.assign_default_profile_username() from public, anon, authenticated;
revoke all on function quran_academy.academy_admin_set_username(uuid,uuid,text) from public, anon;
grant execute on function quran_academy.academy_admin_set_username(uuid,uuid,text) to authenticated;

-- Keep the academy-scoped directory contract and expose only the public handle.
drop function if exists quran_academy.academy_visible_people(uuid);
create or replace function quran_academy.academy_visible_people(p_academy_id uuid)
returns table(person_id uuid,user_id uuid,role text,full_name text,is_active boolean,current_level text,bio text,username text)
language sql stable security definer set search_path=''
as $$
 select case when m.role='student' then s.id else t.id end,
        m.user_id,m.role::text,p.full_name,
        case when m.role='student' then s.is_active else t.is_active end,
        s.current_level,t.bio,p.username
 from quran_academy.academy_memberships m
 join quran_academy.profiles p on p.id=m.user_id
 left join quran_academy.students s on s.academy_id=m.academy_id and s.membership_id=m.id and m.role='student'
 left join quran_academy.teachers t on t.academy_id=m.academy_id and t.membership_id=m.id and m.role='teacher'
 where m.academy_id=p_academy_id and m.is_active and m.role in ('student','teacher')
   and (private.is_academy_admin(m.academy_id)
     or m.user_id=(select auth.uid())
     or (m.role='student' and private.is_teacher_assigned(m.academy_id,s.id))
     or (m.role='teacher' and exists(
       select 1 from quran_academy.sessions x
       where x.academy_id=m.academy_id and x.teacher_id=t.id
         and private.is_student_self(x.academy_id,x.student_id)
     )));
$$;
revoke all on function quran_academy.academy_visible_people(uuid) from public,anon;
grant execute on function quran_academy.academy_visible_people(uuid) to authenticated;

commit;


-- OS-227 owner-managed packages and subscriptions
begin;
alter table quran_academy.plans
 add column if not exists description text not null default '',
 add column if not exists duration_days integer not null default 30,
 add column if not exists services jsonb not null default '[]'::jsonb,
 add column if not exists features jsonb not null default '[]'::jsonb,
 add column if not exists sort_order integer not null default 0,
 add column if not exists is_featured boolean not null default false,
 add column if not exists updated_at timestamptz not null default now();
alter table quran_academy.plans
 add constraint plans_duration_days_positive check(duration_days>0),
 add constraint plans_services_array check(jsonb_typeof(services)='array'),
 add constraint plans_features_array check(jsonb_typeof(features)='array');
alter table quran_academy.subscriptions
 add column if not exists sessions_remaining integer,
 add column if not exists sessions_total integer,
 add column if not exists assigned_by uuid references quran_academy.profiles(id),
 add column if not exists updated_at timestamptz not null default now();
update quran_academy.subscriptions s set sessions_total=p.sessions_included,sessions_remaining=p.sessions_included
from quran_academy.plans p where p.id=s.plan_id and p.sessions_included is not null and s.sessions_total is null;
create index if not exists plans_public_order_idx on quran_academy.plans(academy_id,is_active,sort_order,created_at);
create index if not exists subscriptions_student_status_idx on quran_academy.subscriptions(academy_id,student_id,status,ends_on);
create or replace function quran_academy.admin_assign_plan(p_academy_id uuid,p_student_id uuid,p_plan_id uuid,p_starts_on date default current_date)
returns uuid language plpgsql security invoker set search_path='' as $$
declare v_plan quran_academy.plans%rowtype; v_subscription uuid; v_end date;
begin
 if not private.is_academy_admin(p_academy_id) then raise exception using errcode='42501',message='academy admin access required'; end if;
 select * into v_plan from quran_academy.plans where id=p_plan_id and academy_id=p_academy_id and is_active;
 if not found then raise exception using errcode='22023',message='active plan not found'; end if;
 if not exists(select 1 from quran_academy.students where id=p_student_id and academy_id=p_academy_id and is_active) then raise exception using errcode='22023',message='active student not found'; end if;
 v_end:=p_starts_on+v_plan.duration_days-1;
 insert into quran_academy.subscriptions(academy_id,student_id,plan_id,starts_on,ends_on,status,sessions_total,sessions_remaining,assigned_by)
 values(p_academy_id,p_student_id,p_plan_id,p_starts_on,v_end,'active',v_plan.sessions_included,v_plan.sessions_included,(select auth.uid()))
 returning id into v_subscription;
 insert into quran_academy.audit_logs(academy_id,actor_id,action,entity_type,entity_id,after_data)
 values(p_academy_id,(select auth.uid()),'subscription.assigned','subscription',v_subscription,jsonb_build_object('student_id',p_student_id,'plan_id',p_plan_id,'sessions_total',v_plan.sessions_included,'ends_on',v_end));
 return v_subscription;
end;$$;
create or replace function quran_academy.admin_consume_subscription_session(p_academy_id uuid,p_student_id uuid,p_session_id uuid default null,p_reason text default 'completed session')
returns table(subscription_id uuid,sessions_remaining integer)
language plpgsql security invoker set search_path='' as $$
declare v_sub quran_academy.subscriptions%rowtype;
begin
 if not private.is_academy_admin(p_academy_id) then raise exception using errcode='42501',message='academy admin access required'; end if;
 if p_session_id is not null and not exists(select 1 from quran_academy.sessions where id=p_session_id and academy_id=p_academy_id and student_id=p_student_id) then
  raise exception using errcode='22023',message='session does not belong to student';
 end if;
 select * into v_sub from quran_academy.subscriptions
 where academy_id=p_academy_id and student_id=p_student_id and status='active'
 and starts_on<=current_date and (ends_on is null or ends_on>=current_date)
 and (sessions_remaining is null or sessions_remaining>0)
 order by ends_on asc nulls last,created_at asc for update limit 1;
 if not found then raise exception using errcode='P0002',message='no active subscription with remaining sessions'; end if;
 if v_sub.sessions_remaining is not null then
  update quran_academy.subscriptions set sessions_remaining=sessions_remaining-1,updated_at=now() where id=v_sub.id returning quran_academy.subscriptions.sessions_remaining into v_sub.sessions_remaining;
  insert into quran_academy.session_credits(academy_id,student_id,session_id,credit_delta,reason,created_by)
  values(p_academy_id,p_student_id,p_session_id,-1,left(coalesce(p_reason,'completed session'),200),(select auth.uid()));
 end if;
 insert into quran_academy.audit_logs(academy_id,actor_id,action,entity_type,entity_id,after_data)
 values(p_academy_id,(select auth.uid()),'subscription.session_consumed','subscription',v_sub.id,jsonb_build_object('student_id',p_student_id,'session_id',p_session_id,'sessions_remaining',v_sub.sessions_remaining));
 return query select v_sub.id,v_sub.sessions_remaining;
end;$$;
revoke all on function quran_academy.admin_assign_plan(uuid,uuid,uuid,date) from public,anon;
revoke all on function quran_academy.admin_consume_subscription_session(uuid,uuid,uuid,text) from public,anon;
grant execute on function quran_academy.admin_assign_plan(uuid,uuid,uuid,date) to authenticated;
grant execute on function quran_academy.admin_consume_subscription_session(uuid,uuid,uuid,text) to authenticated;
commit;

-- Public active package catalogue
create or replace function quran_academy.public_academy_plans(p_academy_slug text)
returns table(id uuid,name text,description text,price numeric,currency text,sessions_included integer,duration_days integer,services jsonb,features jsonb,is_featured boolean,sort_order integer)
language sql stable security definer set search_path=''
as $$
 select p.id,p.name,p.description,p.price,p.currency,p.sessions_included,p.duration_days,p.services,p.features,p.is_featured,p.sort_order
 from quran_academy.plans p join quran_academy.academies a on a.id=p.academy_id
 where a.slug=p_academy_slug and p.is_active order by p.sort_order,p.created_at;
$$;
revoke all on function quran_academy.public_academy_plans(text) from public;
grant usage on schema quran_academy to anon;
grant execute on function quran_academy.public_academy_plans(text) to anon,authenticated;




-- WIRD-040/042: public placement/contact requests and opt-in aggregate homepage metrics.
create table if not exists quran_academy.public_inquiries (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 request_type text not null check(request_type in ('placement','contact')),
 full_name text not null check(char_length(btrim(full_name)) between 2 and 100),
 contact text not null check(char_length(btrim(contact)) between 6 and 120),
 requested_level text check(requested_level is null or requested_level in ('beginner','intermediate','advanced')),
 message text not null default '' check(char_length(message)<=500),
 status text not null default 'pending' check(status in ('pending','contacted','reviewed','closed')),
 reviewed_by uuid references quran_academy.profiles(id),
 reviewed_at timestamptz,
 created_at timestamptz not null default now(),
 check((request_type='placement' and requested_level is not null) or request_type='contact'),
 check(request_type<>'contact' or char_length(btrim(message))>=3)
);
create index if not exists public_inquiries_admin_queue_idx on quran_academy.public_inquiries(academy_id,status,created_at desc);
create index if not exists public_inquiries_rate_limit_idx on quran_academy.public_inquiries(academy_id,lower(contact),created_at desc);
alter table quran_academy.public_inquiries enable row level security;
revoke all on quran_academy.public_inquiries from public,anon,authenticated;
grant select on quran_academy.public_inquiries to authenticated;
grant update(status,reviewed_by,reviewed_at) on quran_academy.public_inquiries to authenticated;
create policy public_inquiries_admin_read on quran_academy.public_inquiries for select to authenticated using(private.is_academy_admin(academy_id));
create policy public_inquiries_admin_review on quran_academy.public_inquiries for update to authenticated using(private.is_academy_admin(academy_id)) with check(private.is_academy_admin(academy_id));
create or replace function quran_academy.submit_public_inquiry(p_academy_id uuid,p_request_type text,p_full_name text,p_contact text,p_requested_level text default null,p_message text default '') returns uuid language plpgsql security definer set search_path='' as $$
declare v_id uuid;
begin
 if p_request_type not in ('placement','contact') then raise exception using errcode='22023',message='invalid request type'; end if;
 if length(btrim(coalesce(p_full_name,''))) not between 2 and 100 or length(btrim(coalesce(p_contact,''))) not between 6 and 120 or length(coalesce(p_message,''))>500 then raise exception using errcode='22023',message='invalid inquiry fields'; end if;
 if p_request_type='placement' and p_requested_level not in ('beginner','intermediate','advanced') then raise exception using errcode='22023',message='invalid requested level'; end if;
 if p_request_type='contact' and length(btrim(coalesce(p_message,'')))<3 then raise exception using errcode='22023',message='message is required'; end if;
 if not exists(select 1 from quran_academy.academies a where a.id=p_academy_id) then raise exception using errcode='22023',message='academy not found'; end if;
 if (select count(*) from quran_academy.public_inquiries i where i.academy_id=p_academy_id and lower(i.contact)=lower(btrim(p_contact)) and i.created_at>now()-interval '24 hours')>=3 then raise exception using errcode='42900',message='inquiry rate limit reached'; end if;
 insert into quran_academy.public_inquiries(academy_id,request_type,full_name,contact,requested_level,message) values(p_academy_id,p_request_type,btrim(p_full_name),btrim(p_contact),case when p_request_type='placement' then p_requested_level else null end,btrim(coalesce(p_message,''))) returning id into v_id;
 return v_id;
end;$$;
revoke all on function quran_academy.submit_public_inquiry(uuid,text,text,text,text,text) from public;
grant execute on function quran_academy.submit_public_inquiry(uuid,text,text,text,text,text) to anon,authenticated;
create table if not exists quran_academy.public_home_daily_events(academy_id uuid not null references quran_academy.academies(id) on delete cascade,event_date date not null default current_date,event_key text not null check(event_key in ('home_view','login_cta','placement_start','placement_submit','contact_submit','faq_open','plan_interaction')),event_count bigint not null default 0 check(event_count>=0),updated_at timestamptz not null default now(),primary key(academy_id,event_date,event_key));
alter table quran_academy.public_home_daily_events enable row level security;
revoke all on quran_academy.public_home_daily_events from public,anon,authenticated;
grant select on quran_academy.public_home_daily_events to authenticated;
create policy public_home_events_admin_read on quran_academy.public_home_daily_events for select to authenticated using(private.is_academy_admin(academy_id));
create or replace function quran_academy.record_public_home_event(p_academy_id uuid,p_event_key text) returns void language plpgsql security definer set search_path='' as $$
begin
 if p_event_key not in ('home_view','login_cta','placement_start','placement_submit','contact_submit','faq_open','plan_interaction') then raise exception using errcode='22023',message='invalid event'; end if;
 if not exists(select 1 from quran_academy.academies a where a.id=p_academy_id) then raise exception using errcode='22023',message='academy not found'; end if;
 insert into quran_academy.public_home_daily_events(academy_id,event_date,event_key,event_count,updated_at) values(p_academy_id,current_date,p_event_key,1,now()) on conflict(academy_id,event_date,event_key) do update set event_count=quran_academy.public_home_daily_events.event_count+1,updated_at=now();
end;$$;
revoke all on function quran_academy.record_public_home_event(uuid,text) from public;
grant execute on function quran_academy.record_public_home_event(uuid,text) to anon,authenticated;


create or replace function quran_academy.public_academy_plans(p_academy_id uuid)
returns table(id uuid,name text,description text,price numeric,currency text,sessions_included integer,duration_days integer,services jsonb,features jsonb,is_featured boolean,sort_order integer)
language sql stable security definer set search_path=''
as $$
 select p.id,p.name,p.description,p.price,p.currency,p.sessions_included,p.duration_days,p.services,p.features,p.is_featured,p.sort_order
 from quran_academy.plans p
 where p.academy_id=p_academy_id and p.is_active
 order by p.sort_order,p.created_at;
$$;
revoke all on function quran_academy.public_academy_plans(uuid) from public;
grant execute on function quran_academy.public_academy_plans(uuid) to anon,authenticated;




-- WIRD-043..045: persisted teacher availability, time-zone and recurrence foundations.
alter table quran_academy.teachers
  add column if not exists timezone text;

alter table quran_academy.sessions
  add column if not exists schedule_occurrence_id uuid,
  add column if not exists occurrence_local_date date;

create table if not exists quran_academy.teacher_availability (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references quran_academy.academies(id) on delete cascade,
  teacher_id uuid not null,
  weekday smallint not null check (weekday between 0 and 6),
  starts_local time not null,
  ends_local time not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (academy_id,teacher_id) references quran_academy.teachers(academy_id,id) on delete cascade,
  check (ends_local > starts_local),
  unique (academy_id,teacher_id,weekday,starts_local,ends_local)
);

create table if not exists quran_academy.session_series (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references quran_academy.academies(id) on delete cascade,
  teacher_id uuid not null,
  halaqa_id uuid,
  title text not null check (length(btrim(title)) between 1 and 160),
  timezone text not null,
  weekdays smallint[] not null check (
    cardinality(weekdays) between 1 and 7
    and weekdays <@ array[0,1,2,3,4,5,6]::smallint[]
  ),
  local_start_time time not null,
  duration_minutes smallint not null check (duration_minutes between 15 and 180),
  starts_on date not null,
  ends_on date not null,
  is_active boolean not null default true,
  created_by uuid not null references quran_academy.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (academy_id,teacher_id) references quran_academy.teachers(academy_id,id),
  foreign key (academy_id,halaqa_id) references quran_academy.halaqat(academy_id,id),
  check (ends_on >= starts_on),
  check (timezone <> '')
);

create index if not exists teacher_availability_lookup
  on quran_academy.teacher_availability(academy_id,teacher_id,weekday)
  where is_active;
create index if not exists session_series_lookup
  on quran_academy.session_series(academy_id,teacher_id,starts_on,ends_on)
  where is_active;
create unique index if not exists sessions_occurrence_student_unique
  on quran_academy.sessions(academy_id,schedule_occurrence_id,student_id)
  where schedule_occurrence_id is not null;
create index if not exists sessions_schedule_overlap_lookup
  on quran_academy.sessions(academy_id,teacher_id,starts_at,ends_at)
  where status <> 'cancelled';

alter table quran_academy.teacher_availability enable row level security;
alter table quran_academy.session_series enable row level security;

drop policy if exists "members read teacher availability" on quran_academy.teacher_availability;
create policy "members read teacher availability"
  on quran_academy.teacher_availability for select to authenticated
  using (private.is_academy_member(academy_id));

drop policy if exists "teacher or admin manage own availability" on quran_academy.teacher_availability;
create policy "teacher or admin manage own availability"
  on quran_academy.teacher_availability for all to authenticated
  using (
    private.is_academy_admin(academy_id)
    or exists (
      select 1
      from quran_academy.teachers t
      join quran_academy.academy_memberships m
        on m.academy_id=t.academy_id and m.id=t.membership_id
      where t.academy_id=teacher_availability.academy_id
        and t.id=teacher_availability.teacher_id
        and m.user_id=(select auth.uid())
        and m.is_active
    )
  )
  with check (
    private.is_academy_admin(academy_id)
    or exists (
      select 1
      from quran_academy.teachers t
      join quran_academy.academy_memberships m
        on m.academy_id=t.academy_id and m.id=t.membership_id
      where t.academy_id=teacher_availability.academy_id
        and t.id=teacher_availability.teacher_id
        and m.user_id=(select auth.uid())
        and m.is_active
    )
  );

drop policy if exists "members read session series" on quran_academy.session_series;
create policy "members read session series"
  on quran_academy.session_series for select to authenticated
  using (private.is_academy_member(academy_id));

drop policy if exists "admins manage session series" on quran_academy.session_series;
create policy "admins manage session series"
  on quran_academy.session_series for all to authenticated
  using (private.is_academy_admin(academy_id))
  with check (private.is_academy_admin(academy_id));

create or replace function private.enforce_wird_session_schedule_rules()
returns trigger
language plpgsql
set search_path=''
as $$
declare
  v_timezone text;
  v_start_local timestamp;
  v_end_local timestamp;
  v_weekday smallint;
  v_has_availability boolean;
  v_is_available boolean;
begin
  -- Group sessions are stored as one row per student. Reuse one occurrence id
  -- for rows in the same halaqa/time slot so that the teacher can teach the group.
  if new.schedule_occurrence_id is null and new.halaqa_id is not null then
    select s.schedule_occurrence_id into new.schedule_occurrence_id
    from quran_academy.sessions s
    where s.academy_id=new.academy_id
      and s.halaqa_id=new.halaqa_id
      and s.starts_at=new.starts_at
      and s.ends_at=new.ends_at
      and s.status <> 'cancelled'
      and s.id is distinct from new.id
      and s.schedule_occurrence_id is not null
    order by s.created_at
    limit 1;
    if new.schedule_occurrence_id is null then
      new.schedule_occurrence_id := gen_random_uuid();
    end if;
  end if;

  -- Stable lock ordering serializes simultaneous writes for the same teacher/student.
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(new.academy_id::text || ':teacher:' || new.teacher_id::text, 0)
  );
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(new.academy_id::text || ':student:' || new.student_id::text, 0)
  );

  select coalesce(nullif(t.timezone,''), a.timezone, 'Africa/Cairo')
    into v_timezone
  from quran_academy.teachers t
  join quran_academy.academies a on a.id=t.academy_id
  where t.academy_id=new.academy_id and t.id=new.teacher_id;

  if v_timezone is null or not exists (
    select 1 from pg_catalog.pg_timezone_names z where z.name=v_timezone
  ) then
    raise exception using errcode='22023', message='Teacher timezone is invalid';
  end if;

  if new.starts_at is null or new.ends_at is null or new.ends_at <= new.starts_at then
    raise exception using errcode='22007', message='Session time range is invalid';
  end if;

  v_start_local := new.starts_at at time zone v_timezone;
  v_end_local := new.ends_at at time zone v_timezone;
  v_weekday := extract(dow from v_start_local)::smallint;

  select exists (
    select 1 from quran_academy.teacher_availability av
    where av.academy_id=new.academy_id and av.teacher_id=new.teacher_id and av.is_active
  ) into v_has_availability;

  if v_has_availability then
    select exists (
      select 1
      from quran_academy.teacher_availability av
      where av.academy_id=new.academy_id
        and av.teacher_id=new.teacher_id
        and av.is_active
        and av.weekday=v_weekday
        and v_start_local::date=v_end_local::date
        and v_start_local::time >= av.starts_local
        and v_end_local::time <= av.ends_local
    ) into v_is_available;

    if not v_is_available then
      raise exception using errcode='23P01', message='Session is outside teacher availability';
    end if;
  end if;

  if exists (
    select 1
    from quran_academy.sessions s
    where s.academy_id=new.academy_id
      and s.id is distinct from new.id
      and s.status <> 'cancelled'
      and s.starts_at < new.ends_at
      and s.ends_at > new.starts_at
      and (
        s.teacher_id=new.teacher_id
        or s.student_id=new.student_id
      )
      and (
        new.schedule_occurrence_id is null
        or s.schedule_occurrence_id is distinct from new.schedule_occurrence_id
      )
  ) then
    raise exception using errcode='23P01', message='Session conflicts with another teacher or student session';
  end if;

  return new;
end;
$$;

drop trigger if exists enforce_wird_session_schedule_rules on quran_academy.sessions;
create trigger enforce_wird_session_schedule_rules
before insert or update of academy_id,teacher_id,student_id,starts_at,ends_at,status,schedule_occurrence_id
on quran_academy.sessions
for each row execute function private.enforce_wird_session_schedule_rules();

grant select,insert,update,delete on quran_academy.teacher_availability to authenticated;
grant select,insert,update,delete on quran_academy.session_series to authenticated;



-- WIRD-084: keep the clean bootstrap schema in parity with the ordered migration.
create or replace function quran_academy.create_student_learning_plan_with_days(
  p_academy_id uuid,
  p_plan_id uuid,
  p_student_id uuid,
  p_teacher_id uuid,
  p_learning_path text,
  p_daily_target_amount numeric,
  p_daily_target_unit text,
  p_starts_on date
) returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_existing record;
  v_day_count integer;
begin
  if v_actor is null then
    raise exception 'Authentication is required to create a learning plan' using errcode = '28000';
  end if;
  if p_academy_id is null or p_plan_id is null or p_student_id is null
     or p_teacher_id is null or p_starts_on is null then
    raise exception 'Learning plan identity and start date are required' using errcode = '22004';
  end if;
  if p_learning_path not in ('memorization','revision','recitation') then
    raise exception 'Invalid learning path' using errcode = '22023';
  end if;
  if p_daily_target_amount is null or p_daily_target_amount <= 0 then
    raise exception 'Daily target must be positive' using errcode = '22023';
  end if;
  if p_daily_target_unit not in ('ayah','page','juz','minute') then
    raise exception 'Invalid daily target unit' using errcode = '22023';
  end if;

  insert into quran_academy.student_learning_plans(
    id,academy_id,student_id,teacher_id,learning_path,daily_target_amount,
    daily_target_unit,starts_on,created_by
  ) values (
    p_plan_id,p_academy_id,p_student_id,p_teacher_id,p_learning_path,
    p_daily_target_amount,p_daily_target_unit,p_starts_on,v_actor
  )
  on conflict (id) do nothing;

  -- The client UUID is the retry key. Reuse is accepted only for the same
  -- immutable plan identity; it never changes ownership or plan parameters.
  select academy_id,student_id,teacher_id,learning_path,daily_target_amount,
         daily_target_unit,starts_on,created_by
    into v_existing
  from quran_academy.student_learning_plans
  where academy_id=p_academy_id and id=p_plan_id;

  if not found
     or v_existing.student_id is distinct from p_student_id
     or v_existing.teacher_id is distinct from p_teacher_id
     or v_existing.learning_path is distinct from p_learning_path
     or v_existing.daily_target_amount is distinct from p_daily_target_amount
     or v_existing.daily_target_unit is distinct from p_daily_target_unit
     or v_existing.starts_on is distinct from p_starts_on
     or v_existing.created_by is distinct from v_actor then
    raise exception 'Plan request ID is already bound to a different or unauthorized plan' using errcode = '23505';
  end if;

  insert into quran_academy.learning_plan_days(
    academy_id,plan_id,plan_date,planned_amount,completed_amount,status,
    rescheduled_to,learner_note,updated_by
  )
  select p_academy_id,p_plan_id,p_starts_on + day_offset,
         p_daily_target_amount,0,'planned',null,null,v_actor
  from generate_series(0,6) as days(day_offset)
  on conflict (academy_id,plan_id,plan_date) do nothing;

  select count(*) into v_day_count
  from quran_academy.learning_plan_days
  where academy_id=p_academy_id and plan_id=p_plan_id
    and plan_date >= p_starts_on and plan_date < p_starts_on + 7;

  if v_day_count <> 7 or exists (
    select 1
    from quran_academy.learning_plan_days
    where academy_id=p_academy_id and plan_id=p_plan_id
      and plan_date >= p_starts_on and plan_date < p_starts_on + 7
      and planned_amount is distinct from p_daily_target_amount
  ) then
    raise exception 'Learning plan must contain exactly seven matching initial days' using errcode = '23514';
  end if;

  return p_plan_id;
end;
$$;

revoke all on function quran_academy.create_student_learning_plan_with_days(uuid,uuid,uuid,uuid,text,numeric,text,date) from public, anon;
grant execute on function quran_academy.create_student_learning_plan_with_days(uuid,uuid,uuid,uuid,text,numeric,text,date) to authenticated;




-- WIRD-025..027 role-scoped lesson plans, recitation errors and halaqa progress.
begin;

-- WIRD-025: link a daily plan entry to the lesson that it supports.
alter table quran_academy.learning_plan_days
  add column if not exists session_id uuid,
  add column if not exists assessment_id uuid;
alter table quran_academy.learning_plan_days
  drop constraint if exists wird025_plan_day_session_fk;
alter table quran_academy.learning_plan_days
  add constraint wird025_plan_day_session_fk
  foreign key (academy_id,session_id)
  references quran_academy.sessions(academy_id,id) on delete set null (session_id);
alter table quran_academy.learning_plan_days
  drop constraint if exists wird025_plan_day_assessment_fk;
alter table quran_academy.learning_plan_days
  add constraint wird025_plan_day_assessment_fk
  foreign key (academy_id,assessment_id)
  references quran_academy.recitation_assessments(academy_id,id) on delete set null (assessment_id);

-- WIRD-026: make a recitation assessment traceable to the lesson where it was recorded.
alter table quran_academy.learning_records
  add column if not exists session_id uuid;
alter table quran_academy.learning_records
  drop constraint if exists wird026_learning_record_session_fk;
alter table quran_academy.learning_records
  add constraint wird026_learning_record_session_fk
  foreign key (academy_id,session_id)
  references quran_academy.sessions(academy_id,id) on delete set null;
create index if not exists learning_records_session_idx
  on quran_academy.learning_records(academy_id,session_id,student_id)
  where session_id is not null;

-- These helpers are also included in the clean bootstrap schema so both schema paths
-- enforce the same relationship-level visibility.
create or replace function private.is_student_self(target_academy uuid,target_student uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from quran_academy.students s
    join quran_academy.academy_memberships m on m.id=s.membership_id and m.academy_id=s.academy_id
    where s.academy_id=target_academy and s.id=target_student
      and m.user_id=(select auth.uid()) and m.is_active and m.role='student'
  );
$$;

create or replace function private.is_teacher_assigned(target_academy uuid,target_student uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from quran_academy.teachers t
    join quran_academy.academy_memberships m on m.id=t.membership_id and m.academy_id=t.academy_id
    where t.academy_id=target_academy and m.user_id=(select auth.uid())
      and m.is_active and m.role='teacher' and (
        exists (select 1 from quran_academy.sessions s
          where s.academy_id=target_academy and s.student_id=target_student
            and s.teacher_id=t.id and s.status<>'cancelled')
        or exists (select 1 from quran_academy.enrollments e
          join quran_academy.halaqat h on h.id=e.halaqa_id and h.academy_id=e.academy_id
          where e.academy_id=target_academy and e.student_id=target_student
            and e.status='active' and h.teacher_id=t.id and h.is_active)
      )
  );
$$;

create or replace function private.can_read_student(target_academy uuid,target_student uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select private.is_academy_admin(target_academy)
    or private.is_student_self(target_academy,target_student)
    or private.is_teacher_assigned(target_academy,target_student)
    or exists (
      select 1 from quran_academy.student_guardians sg
      join quran_academy.guardians g on g.id=sg.guardian_id and g.academy_id=sg.academy_id
      join quran_academy.academy_memberships m on m.id=g.membership_id and m.academy_id=g.academy_id
      where sg.academy_id=target_academy and sg.student_id=target_student
        and m.user_id=(select auth.uid()) and m.is_active and m.role='guardian'
        and sg.can_view_reports
    );
$$;

revoke all on function private.is_student_self(uuid,uuid) from public,anon;
revoke all on function private.is_teacher_assigned(uuid,uuid) from public,anon;
revoke all on function private.can_read_student(uuid,uuid) from public,anon;
grant execute on function private.is_student_self(uuid,uuid) to authenticated;
grant execute on function private.is_teacher_assigned(uuid,uuid) to authenticated;
grant execute on function private.can_read_student(uuid,uuid) to authenticated;

-- Remove tenant-wide reads before adding the student/teacher relationship scope.
drop policy if exists "members read enrollments" on quran_academy.enrollments;
drop policy if exists "scoped read enrollments" on quran_academy.enrollments;
create policy wird025_scoped_read_enrollments on quran_academy.enrollments
for select to authenticated
using (private.is_academy_admin(academy_id) or private.can_read_student(academy_id,student_id));

drop policy if exists "members read sessions" on quran_academy.sessions;
drop policy if exists "scoped read sessions" on quran_academy.sessions;
create policy wird025_scoped_read_sessions on quran_academy.sessions
for select to authenticated
using (private.can_read_student(academy_id,student_id));

drop policy if exists "members read attendance" on quran_academy.attendance;
drop policy if exists "scoped read attendance" on quran_academy.attendance;
create policy wird025_scoped_read_attendance on quran_academy.attendance
for select to authenticated
using (private.can_read_student(academy_id,student_id));

drop policy if exists "members record attendance" on quran_academy.attendance;
drop policy if exists "assigned teachers record attendance" on quran_academy.attendance;
create policy wird025_assigned_teachers_record_attendance on quran_academy.attendance
for insert to authenticated
with check (
  marked_by=(select auth.uid())
  and private.is_teacher_assigned(academy_id,student_id)
  and exists (select 1 from quran_academy.sessions s
    join quran_academy.teachers t on t.id=s.teacher_id and t.academy_id=s.academy_id
    join quran_academy.academy_memberships m on m.id=t.membership_id and m.academy_id=t.academy_id
    where s.academy_id=attendance.academy_id and s.id=attendance.session_id
      and s.student_id=attendance.student_id and m.user_id=(select auth.uid()) and m.is_active)
);

drop policy if exists "admins or marking user update attendance" on quran_academy.attendance;
create policy wird025_staff_update_attendance on quran_academy.attendance
for update to authenticated
using (private.is_academy_admin(academy_id) or
  (private.is_teacher_assigned(academy_id,student_id) and marked_by=(select auth.uid())))
with check (private.is_academy_admin(academy_id) or
  (private.is_teacher_assigned(academy_id,student_id) and marked_by=(select auth.uid())));

drop policy if exists "members read learning records" on quran_academy.learning_records;
drop policy if exists "scoped read learning records" on quran_academy.learning_records;
create policy wird025_scoped_read_learning_records on quran_academy.learning_records
for select to authenticated using (private.can_read_student(academy_id,student_id));

drop policy if exists "members submit learning records" on quran_academy.learning_records;
drop policy if exists "assigned teachers submit learning records" on quran_academy.learning_records;
create policy wird025_assigned_teachers_submit_learning_records on quran_academy.learning_records
for insert to authenticated
with check (
  recorded_by=(select auth.uid())
  and private.is_teacher_assigned(academy_id,student_id)
  and teacher_id in (select t.id from quran_academy.teachers t
    join quran_academy.academy_memberships m on m.id=t.membership_id and m.academy_id=t.academy_id
    where t.academy_id=learning_records.academy_id and m.user_id=(select auth.uid()) and m.is_active)
  and (session_id is null or exists (select 1 from quran_academy.sessions s
    where s.academy_id=learning_records.academy_id and s.id=learning_records.session_id
      and s.student_id=learning_records.student_id and s.teacher_id=learning_records.teacher_id))
);

drop policy if exists "members read assessments" on quran_academy.recitation_assessments;
drop policy if exists "scoped read assessments" on quran_academy.recitation_assessments;
create policy wird025_scoped_read_assessments on quran_academy.recitation_assessments
for select to authenticated using (private.can_read_student(academy_id,student_id));

drop policy if exists "teachers create assessments" on quran_academy.recitation_assessments;
drop policy if exists "assigned teachers create assessments" on quran_academy.recitation_assessments;
create policy wird025_assigned_teachers_create_assessments on quran_academy.recitation_assessments
for insert to authenticated
with check (
  private.is_teacher_assigned(academy_id,student_id)
  and teacher_id in (select t.id from quran_academy.teachers t
    join quran_academy.academy_memberships m on m.id=t.membership_id and m.academy_id=t.academy_id
    where t.academy_id=recitation_assessments.academy_id and m.user_id=(select auth.uid()) and m.is_active)
  and exists (select 1 from quran_academy.learning_records lr
    where lr.id=learning_record_id and lr.academy_id=recitation_assessments.academy_id
      and lr.student_id=recitation_assessments.student_id)
);

drop policy if exists "members read assessment errors" on quran_academy.assessment_errors;
drop policy if exists "scoped read assessment errors" on quran_academy.assessment_errors;
create policy wird026_scoped_read_assessment_errors on quran_academy.assessment_errors
for select to authenticated
using (exists (select 1 from quran_academy.recitation_assessments a
  where a.id=assessment_id and a.academy_id=assessment_errors.academy_id
    and private.can_read_student(a.academy_id,a.student_id)));

drop policy if exists "members create assessment errors" on quran_academy.assessment_errors;
drop policy if exists "assigned teachers create assessment errors" on quran_academy.assessment_errors;
create policy wird026_assigned_teacher_insert_assessment_errors on quran_academy.assessment_errors
for insert to authenticated
with check (exists (
  select 1 from quran_academy.recitation_assessments a
  join quran_academy.teachers t on t.id=a.teacher_id and t.academy_id=a.academy_id
  join quran_academy.academy_memberships m on m.id=t.membership_id and m.academy_id=t.academy_id
  where a.id=assessment_id and a.academy_id=assessment_errors.academy_id
    and private.is_teacher_assigned(a.academy_id,a.student_id)
    and m.user_id=(select auth.uid()) and m.is_active)
);

create or replace function private.validate_learning_record_session()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare v_student uuid; v_teacher uuid;
begin
  if new.session_id is null then return new; end if;
  select s.student_id,s.teacher_id into v_student,v_teacher
  from quran_academy.sessions s
  where s.academy_id=new.academy_id and s.id=new.session_id;
  if not found or v_student is distinct from new.student_id or v_teacher is distinct from new.teacher_id then
    raise exception 'Learning record session must match its student and teacher' using errcode='23514';
  end if;
  return new;
end;
$$;
drop trigger if exists wird026_validate_learning_record_session on quran_academy.learning_records;
create trigger wird026_validate_learning_record_session
before insert or update of session_id,student_id,teacher_id on quran_academy.learning_records
for each row execute function private.validate_learning_record_session();

create or replace function private.validate_learning_plan_day_session()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare v_student uuid; v_session_student uuid; v_assessment_student uuid; v_assessment_session uuid;
begin
  select p.student_id into v_student from quran_academy.student_learning_plans p
  where p.academy_id=new.academy_id and p.id=new.plan_id;
  if v_student is null then raise exception 'Learning plan day must belong to an existing plan' using errcode='23503'; end if;
  if new.session_id is not null then
    select s.student_id into v_session_student from quran_academy.sessions s
    where s.academy_id=new.academy_id and s.id=new.session_id;
    if v_session_student is distinct from v_student then
      raise exception 'Plan day session must belong to the plan student' using errcode='23514';
    end if;
  end if;
  if new.assessment_id is not null then
    select ra.student_id,lr.session_id into v_assessment_student,v_assessment_session
    from quran_academy.recitation_assessments ra
    join quran_academy.learning_records lr on lr.academy_id=ra.academy_id and lr.id=ra.learning_record_id
    where ra.academy_id=new.academy_id and ra.id=new.assessment_id;
    if v_assessment_student is distinct from v_student then
      raise exception 'Plan day assessment must belong to the plan student' using errcode='23514';
    end if;
    if new.session_id is not null and v_assessment_session is distinct from new.session_id then
      raise exception 'Plan day assessment must belong to the linked lesson' using errcode='23514';
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists wird025_validate_plan_day_session on quran_academy.learning_plan_days;
create trigger wird025_validate_plan_day_session
before insert or update of session_id,plan_id,academy_id on quran_academy.learning_plan_days
for each row execute function private.validate_learning_plan_day_session();

-- WIRD-026: one transaction creates the lesson-linked assessment, error and private note.
create or replace function quran_academy.record_session_recitation_error(
  p_academy_id uuid,
  p_session_id uuid,
  p_surah_id smallint,
  p_ayah_number smallint,
  p_error_category text,
  p_note text,
  p_repeat_count integer default 1,
  p_correction_plan text default null,
  p_student_feedback text default null,
  p_private_note text default null
) returns uuid
language plpgsql security invoker set search_path = ''
as $$
declare
  v_student_id uuid;
  v_teacher_id uuid;
  v_learning_record_id uuid;
  v_assessment_id uuid;
  v_error_id uuid;
  v_actor uuid := (select auth.uid());
begin
  if v_actor is null then raise exception 'Authentication required' using errcode='42501'; end if;
  if p_error_category not in ('forgetting','tajweed','articulation','pause','other') then
    raise exception 'Invalid recitation error category' using errcode='22023';
  end if;
  if p_surah_id is null or p_surah_id < 1 or p_surah_id > 114
     or p_ayah_number is null or p_ayah_number < 1
     or not exists (select 1 from quran_academy.quran_surahs q
       where q.id=p_surah_id and p_ayah_number<=q.ayah_count) then
    raise exception 'Invalid Quran surah or ayah reference' using errcode='22023';
  end if;
  if nullif(btrim(coalesce(p_note,'')),'') is null then
    raise exception 'A learner-facing recitation note is required' using errcode='22023';
  end if;
  if p_repeat_count is null or p_repeat_count < 1 or p_repeat_count > 100 then
    raise exception 'Invalid recitation error repeat count' using errcode='22023';
  end if;
  if length(btrim(coalesce(p_note,''))) > 2000
     or length(btrim(coalesce(p_correction_plan,''))) > 2000
     or length(btrim(coalesce(p_student_feedback,''))) > 2000
     or length(btrim(coalesce(p_private_note,''))) > 2000 then
    raise exception 'Recitation error notes are too long' using errcode='22023';
  end if;
  select s.student_id,s.teacher_id into v_student_id,v_teacher_id
  from quran_academy.sessions s
  where s.academy_id=p_academy_id and s.id=p_session_id and s.status<>'cancelled';
  if not found or not private.is_teacher_assigned(p_academy_id,v_student_id)
     or not exists (select 1 from quran_academy.teachers t
       join quran_academy.academy_memberships m on m.id=t.membership_id and m.academy_id=t.academy_id
       where t.academy_id=p_academy_id and t.id=v_teacher_id
         and m.user_id=v_actor and m.is_active and m.role='teacher') then
    raise exception 'Teacher is not assigned to this lesson' using errcode='42501';
  end if;

  insert into quran_academy.learning_records(
    academy_id,student_id,teacher_id,session_id,record_type,riwayah_code,
    surah_from,ayah_from,surah_to,ayah_to,notes,recorded_by,approval_status
  ) values (
    p_academy_id,v_student_id,v_teacher_id,p_session_id,'recitation','hafs',
    p_surah_id,p_ayah_number,p_surah_id,p_ayah_number,
    nullif(btrim(coalesce(p_note,'')),''),v_actor,'pending'
  ) returning id into v_learning_record_id;

  insert into quran_academy.recitation_assessments(
    academy_id,learning_record_id,student_id,teacher_id
  ) values (p_academy_id,v_learning_record_id,v_student_id,v_teacher_id)
  returning id into v_assessment_id;

  insert into quran_academy.assessment_errors(
    academy_id,assessment_id,surah_id,ayah_number,error_category,correction_note,
    repeat_count,correction_plan,student_feedback
  ) values (
    p_academy_id,v_assessment_id,p_surah_id,p_ayah_number,p_error_category,
    nullif(btrim(coalesce(p_note,'')),''),p_repeat_count,
    nullif(btrim(coalesce(p_correction_plan,'')),''),nullif(btrim(coalesce(p_student_feedback,'')),'')
  ) returning id into v_error_id;

  if nullif(btrim(coalesce(p_private_note,'')),'') is not null then
    insert into quran_academy.assessment_error_private_notes(
      academy_id,assessment_error_id,teacher_id,author_user_id,note
    ) values (p_academy_id,v_error_id,v_teacher_id,v_actor,btrim(p_private_note));
  end if;
  return v_error_id;
end;
$$;
revoke all on function quran_academy.record_session_recitation_error(uuid,uuid,smallint,smallint,text,text,integer,text,text,text) from public,anon;
grant execute on function quran_academy.record_session_recitation_error(uuid,uuid,smallint,smallint,text,text,integer,text,text,text) to authenticated;

-- WIRD-027: one row per enrolled learner. RLS on every joined table keeps a
-- student to their own row while assigned teachers/admins see the group roster.
create or replace function quran_academy.halaqa_learning_progress()
returns table(
  halaqa_id uuid,
  halaqa_name text,
  student_id uuid,
  attendance_total bigint,
  attendance_present bigint,
  assessment_count bigint,
  planned_wird_days bigint,
  completed_wird_days bigint,
  error_count bigint
)
language sql stable security invoker set search_path = ''
as $$
  select h.id,h.name,e.student_id,
    (select count(*) from quran_academy.sessions s
      where s.academy_id=h.academy_id and s.halaqa_id=h.id and s.student_id=e.student_id and s.status<>'cancelled'),
    (select count(*) from quran_academy.sessions s
      join quran_academy.attendance a on a.academy_id=s.academy_id and a.session_id=s.id and a.student_id=e.student_id
      where s.academy_id=h.academy_id and s.halaqa_id=h.id and s.student_id=e.student_id and a.status in ('present','late')),
    (select count(*) from quran_academy.learning_records lr
      join quran_academy.sessions s on s.academy_id=lr.academy_id and s.id=lr.session_id
      join quran_academy.recitation_assessments ra on ra.academy_id=lr.academy_id and ra.learning_record_id=lr.id
      where lr.academy_id=h.academy_id and lr.student_id=e.student_id and s.halaqa_id=h.id),
    (select count(*) from quran_academy.learning_plan_days d
      join quran_academy.student_learning_plans p on p.academy_id=d.academy_id and p.id=d.plan_id
      where d.academy_id=h.academy_id and p.student_id=e.student_id and p.is_active),
    (select count(*) from quran_academy.learning_plan_days d
      join quran_academy.student_learning_plans p on p.academy_id=d.academy_id and p.id=d.plan_id
      where d.academy_id=h.academy_id and p.student_id=e.student_id and p.is_active and d.status='completed'),
    (select count(*) from quran_academy.assessment_errors er
      join quran_academy.recitation_assessments ra on ra.academy_id=er.academy_id and ra.id=er.assessment_id
      join quran_academy.learning_records lr on lr.academy_id=ra.academy_id and lr.id=ra.learning_record_id
      join quran_academy.sessions s on s.academy_id=lr.academy_id and s.id=lr.session_id
      where er.academy_id=h.academy_id and ra.student_id=e.student_id and s.halaqa_id=h.id)
  from quran_academy.halaqat h
  join quran_academy.enrollments e on e.academy_id=h.academy_id and e.halaqa_id=h.id and e.status='active'
  where h.academy_id in (select m.academy_id from quran_academy.academy_memberships m
    where m.user_id=(select auth.uid()) and m.is_active)
    and private.can_read_student(h.academy_id,e.student_id)
  order by h.name,e.student_id;
$$;
revoke all on function quran_academy.halaqa_learning_progress() from public,anon;
grant execute on function quran_academy.halaqa_learning_progress() to authenticated;


alter table quran_academy.postponement_requests
  add column if not exists client_request_key uuid;

create unique index if not exists postponement_request_client_key_unique
  on quran_academy.postponement_requests(academy_id,requested_by,client_request_key)
  where client_request_key is not null;

-- Serialize concurrent submits for the same student/session, then reuse an
-- identical pending request or reject a conflicting one.
create or replace function quran_academy.create_postponement_request(
  p_academy_id uuid,
  p_session_id uuid,
  p_proposed_starts_at timestamptz,
  p_reason text,
  p_client_request_key uuid
) returns table(request_id uuid, request_created_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
  v_student_id uuid;
  v_session_student_id uuid;
  v_existing quran_academy.postponement_requests%rowtype;
  v_reason text := btrim(coalesce(p_reason,''));
begin
  if v_actor is null then
    raise exception 'Authentication required' using errcode='42501';
  end if;
  if p_academy_id is null or p_session_id is null or p_client_request_key is null
     or p_proposed_starts_at is null or p_proposed_starts_at <= pg_catalog.now()
     or length(v_reason) not between 1 and 500 then
    raise exception 'Invalid postponement request' using errcode='22023';
  end if;

  select s.id into v_student_id
  from quran_academy.academy_memberships m
  join quran_academy.students s
    on s.academy_id=m.academy_id and s.membership_id=m.id
  where m.academy_id=p_academy_id and m.user_id=v_actor
    and m.role='student' and m.is_active and s.is_active;
  if not found then
    raise exception 'Active student membership required' using errcode='42501';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_academy_id::text||':postponement:'||v_actor::text||':'||p_session_id::text,0)
  );

  select * into v_existing
  from quran_academy.postponement_requests r
  where r.academy_id=p_academy_id and r.requested_by=v_actor
    and r.client_request_key=p_client_request_key
  limit 1;
  if found then
    if v_existing.session_id<>p_session_id
       or v_existing.proposed_starts_at is distinct from p_proposed_starts_at
       or v_existing.reason<>v_reason then
      raise exception 'Idempotency key was reused with a different request' using errcode='23505';
    end if;
    return query select v_existing.id,v_existing.created_at;
    return;
  end if;

  select s.student_id into v_session_student_id
  from quran_academy.sessions s
  where s.academy_id=p_academy_id and s.id=p_session_id
    and s.status='planned'
  for update;
  if not found or v_session_student_id<>v_student_id then
    raise exception 'Student may request only their own planned session' using errcode='42501';
  end if;

  select * into v_existing
  from quran_academy.postponement_requests r
  where r.academy_id=p_academy_id and r.session_id=p_session_id
    and r.requested_by=v_actor and r.status='pending'
  order by r.created_at desc limit 1
  for update;
  if found then
    if v_existing.proposed_starts_at=p_proposed_starts_at and v_existing.reason=v_reason then
      return query select v_existing.id,v_existing.created_at;
      return;
    end if;
    raise exception 'A different postponement request is already pending' using errcode='23505';
  end if;

  return query
  insert into quran_academy.postponement_requests(
    academy_id,session_id,requested_by,proposed_starts_at,reason,client_request_key
  ) values (
    p_academy_id,p_session_id,v_actor,p_proposed_starts_at,v_reason,p_client_request_key
  ) returning id,created_at;
end;
$$;

create or replace function quran_academy.decide_postponement_request(
  p_academy_id uuid,
  p_request_id uuid,
  p_decision text,
  p_note text default null
) returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
  v_request quran_academy.postponement_requests%rowtype;
  v_starts_at timestamptz;
  v_ends_at timestamptz;
  v_duration interval;
begin
  if v_actor is null or not private.is_academy_admin(p_academy_id) then
    raise exception 'Active academy administrator required' using errcode='42501';
  end if;
  if p_decision is null or p_decision not in ('approved','rejected') then
    raise exception 'Invalid postponement decision' using errcode='22023';
  end if;
  if length(btrim(coalesce(p_note,'')))>2000 then
    raise exception 'Decision note is too long' using errcode='22023';
  end if;

  select * into v_request
  from quran_academy.postponement_requests r
  where r.academy_id=p_academy_id and r.id=p_request_id
  for update;
  if not found or v_request.status<>'pending' then
    raise exception 'Request is missing or already decided' using errcode='55000';
  end if;

  if p_decision='approved' then
    select s.starts_at,s.ends_at into v_starts_at,v_ends_at
    from quran_academy.sessions s
    where s.academy_id=p_academy_id and s.id=v_request.session_id
    for update;
    if not found or v_request.proposed_starts_at is null
       or v_request.proposed_starts_at<=pg_catalog.now() then
      raise exception 'The requested session time is no longer valid' using errcode='22023';
    end if;
    v_duration:=v_ends_at-v_starts_at;
    if v_duration<=interval '0 seconds' then
      raise exception 'The original session duration is invalid' using errcode='22023';
    end if;
    update quran_academy.sessions
    set starts_at=v_request.proposed_starts_at,
        ends_at=v_request.proposed_starts_at+v_duration
    where academy_id=p_academy_id and id=v_request.session_id;
  end if;

  update quran_academy.postponement_requests
  set status=p_decision::quran_academy.postponement_status,
      reviewed_by=v_actor,reviewed_at=pg_catalog.now(),
      decision_note=nullif(btrim(coalesce(p_note,'')),'')
  where academy_id=p_academy_id and id=p_request_id and status='pending';

  if not found then
    raise exception 'Request decision lost a concurrent update' using errcode='40001';
  end if;
  return p_decision;
end;
$$;

-- Prevent direct REST writes from bypassing the transactional RPC boundary.
drop policy if exists "members request postponements" on quran_academy.postponement_requests;
drop policy if exists "admins decide postponements" on quran_academy.postponement_requests;
revoke insert,update on quran_academy.postponement_requests from public,anon,authenticated;

revoke all on function quran_academy.create_postponement_request(uuid,uuid,timestamptz,text,uuid) from public,anon;
revoke all on function quran_academy.decide_postponement_request(uuid,uuid,text,text) from public,anon;
grant execute on function quran_academy.create_postponement_request(uuid,uuid,timestamptz,text,uuid) to authenticated;
grant execute on function quran_academy.decide_postponement_request(uuid,uuid,text,text) to authenticated;


commit;


begin;

-- Daily exercises are a teacher-reviewed continuation of the existing assessment-error ledger.
create table if not exists quran_academy.daily_learning_exercises (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null,
  student_id uuid not null,
  teacher_id uuid not null,
  assessment_id uuid not null,
  assessment_error_id uuid not null,
  title text not null check (length(btrim(title)) between 1 and 120),
  instructions text not null check (length(btrim(instructions)) between 1 and 1200),
  status text not null default 'draft' check (status in ('draft','approved')),
  created_by uuid not null references quran_academy.profiles(id),
  approved_by uuid references quran_academy.profiles(id),
  created_at timestamptz not null default statement_timestamp(),
  approved_at timestamptz,
  updated_at timestamptz not null default statement_timestamp(),
  unique (academy_id,id),
  foreign key (academy_id,student_id) references quran_academy.students(academy_id,id) on delete cascade,
  foreign key (academy_id,teacher_id) references quran_academy.teachers(academy_id,id),
  foreign key (academy_id,assessment_id) references quran_academy.recitation_assessments(academy_id,id) on delete cascade,
  foreign key (academy_id,assessment_error_id) references quran_academy.assessment_errors(academy_id,id) on delete cascade,
  check ((status='approved' and approved_by is not null and approved_at is not null)
      or (status='draft' and approved_by is null and approved_at is null))
);
create index if not exists daily_learning_exercises_student_idx
  on quran_academy.daily_learning_exercises(academy_id,student_id,status,created_at desc);
create index if not exists daily_learning_exercises_assessment_idx
  on quran_academy.daily_learning_exercises(academy_id,assessment_id,created_at desc);

create table if not exists quran_academy.daily_exercise_completions (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null,
  exercise_id uuid not null,
  student_id uuid not null,
  note text check (note is null or length(btrim(note))<=500),
  completed_at timestamptz not null default statement_timestamp(),
  created_at timestamptz not null default statement_timestamp(),
  unique (academy_id,id),
  unique (academy_id,exercise_id,student_id),
  foreign key (academy_id,exercise_id)
    references quran_academy.daily_learning_exercises(academy_id,id) on delete cascade,
  foreign key (academy_id,student_id)
    references quran_academy.students(academy_id,id) on delete cascade
);
create index if not exists daily_exercise_completions_student_idx
  on quran_academy.daily_exercise_completions(academy_id,student_id,completed_at desc);

create or replace function private.validate_daily_learning_exercise()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_student_id uuid;
  v_teacher_id uuid;
  v_error_assessment_id uuid;
begin
  select a.student_id,a.teacher_id into v_student_id,v_teacher_id
  from quran_academy.recitation_assessments a
  where a.academy_id=new.academy_id and a.id=new.assessment_id;
  if not found or v_student_id is distinct from new.student_id or v_teacher_id is distinct from new.teacher_id then
    raise exception 'Daily exercise must match its source assessment student and teacher' using errcode='23514';
  end if;
  select e.assessment_id into v_error_assessment_id
  from quran_academy.assessment_errors e
  where e.academy_id=new.academy_id and e.id=new.assessment_error_id;
  if not found or v_error_assessment_id is distinct from new.assessment_id then
    raise exception 'Daily exercise error must belong to its source assessment' using errcode='23514';
  end if;
  if new.status='approved' and new.approved_by is distinct from (select auth.uid()) then
    raise exception 'Daily exercise approval must be attributed to the authenticated staff member' using errcode='42501';
  end if;
  return new;
end;
$;
revoke all on function private.validate_daily_learning_exercise() from public,anon,authenticated;
drop trigger if exists wird_daily_exercise_source_guard on quran_academy.daily_learning_exercises;
create trigger wird_daily_exercise_source_guard
before insert or update of academy_id,student_id,teacher_id,assessment_id,assessment_error_id
on quran_academy.daily_learning_exercises
for each row execute function private.validate_daily_learning_exercise();

alter table quran_academy.daily_learning_exercises enable row level security;
alter table quran_academy.daily_exercise_completions enable row level security;
revoke all on quran_academy.daily_learning_exercises from anon;
revoke all on quran_academy.daily_exercise_completions from anon;
grant select,insert,update on quran_academy.daily_learning_exercises to authenticated;
grant select,insert,update on quran_academy.daily_exercise_completions to authenticated;

drop policy if exists wird_daily_exercises_scoped_read on quran_academy.daily_learning_exercises;
create policy wird_daily_exercises_scoped_read on quran_academy.daily_learning_exercises
for select to authenticated
using (
  private.is_academy_admin(academy_id)
  or private.is_teacher_assigned(academy_id,student_id)
  or (private.is_student_self(academy_id,student_id) and status='approved')
);

drop policy if exists wird_daily_exercises_staff_insert on quran_academy.daily_learning_exercises;
create policy wird_daily_exercises_staff_insert on quran_academy.daily_learning_exercises
for insert to authenticated
with check (
  created_by=(select auth.uid())
  and (
    private.is_academy_admin(academy_id)
    or (
      private.is_teacher_assigned(academy_id,student_id)
      and exists (
        select 1 from quran_academy.teachers t
        join quran_academy.academy_memberships m
          on m.academy_id=t.academy_id and m.id=t.membership_id
        where t.academy_id=daily_learning_exercises.academy_id
          and t.id=daily_learning_exercises.teacher_id
          and m.user_id=(select auth.uid()) and m.is_active and m.role='teacher'
      )
    )
  )
);

drop policy if exists wird_daily_exercises_staff_update on quran_academy.daily_learning_exercises;
create policy wird_daily_exercises_staff_update on quran_academy.daily_learning_exercises
for update to authenticated
using (
  private.is_academy_admin(academy_id)
  or (
    private.is_teacher_assigned(academy_id,student_id)
    and exists (
      select 1 from quran_academy.teachers t
      join quran_academy.academy_memberships m
        on m.academy_id=t.academy_id and m.id=t.membership_id
      where t.academy_id=daily_learning_exercises.academy_id
        and t.id=daily_learning_exercises.teacher_id
        and m.user_id=(select auth.uid()) and m.is_active and m.role='teacher'
    )
  )
)
with check (
  private.is_academy_admin(academy_id)
  or (
    private.is_teacher_assigned(academy_id,student_id)
    and exists (
      select 1 from quran_academy.teachers t
      join quran_academy.academy_memberships m
        on m.academy_id=t.academy_id and m.id=t.membership_id
      where t.academy_id=daily_learning_exercises.academy_id
        and t.id=daily_learning_exercises.teacher_id
        and m.user_id=(select auth.uid()) and m.is_active and m.role='teacher'
    )
  )
);

drop policy if exists wird_daily_exercise_completions_scoped_read on quran_academy.daily_exercise_completions;
create policy wird_daily_exercise_completions_scoped_read on quran_academy.daily_exercise_completions
for select to authenticated
using (
  private.is_academy_admin(academy_id)
  or private.is_teacher_assigned(academy_id,student_id)
  or private.is_student_self(academy_id,student_id)
);

drop policy if exists wird_daily_exercise_completions_student_insert on quran_academy.daily_exercise_completions;
create policy wird_daily_exercise_completions_student_insert on quran_academy.daily_exercise_completions
for insert to authenticated
with check (
  private.is_student_self(academy_id,student_id)
  and exists (
    select 1 from quran_academy.daily_learning_exercises e
    where e.academy_id=daily_exercise_completions.academy_id
      and e.id=daily_exercise_completions.exercise_id
      and e.student_id=daily_exercise_completions.student_id
      and e.status='approved'
  )
);

drop policy if exists wird_daily_exercise_completions_student_update on quran_academy.daily_exercise_completions;
create policy wird_daily_exercise_completions_student_update on quran_academy.daily_exercise_completions
for update to authenticated
using (private.is_student_self(academy_id,student_id))
with check (
  private.is_student_self(academy_id,student_id)
  and exists (
    select 1 from quran_academy.daily_learning_exercises e
    where e.academy_id=daily_exercise_completions.academy_id
      and e.id=daily_exercise_completions.exercise_id
      and e.student_id=daily_exercise_completions.student_id
      and e.status='approved'
  )
);

commit;
