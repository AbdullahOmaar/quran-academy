-- LOOP-1304 items 17-20: contests, recitation library, homework and periodic reports.
-- No guardian role, guardian policy, or parent-facing access is introduced.
begin;

create table if not exists quran_academy.memorization_contests (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 title text not null check (length(btrim(title)) between 2 and 160),
 description text,
 starts_at timestamptz not null,
 ends_at timestamptz not null,
 scoring_rule text not null default 'teacher_review' check (scoring_rule in ('teacher_review','completed_records')),
 status text not null default 'draft' check (status in ('draft','published','completed','cancelled')),
 created_by uuid not null references quran_academy.profiles(id),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique (academy_id,id),
 check (ends_at > starts_at)
);
create table if not exists quran_academy.memorization_contest_entries (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null,
 contest_id uuid not null,
 student_id uuid not null,
 submitted_record_id uuid,
 score numeric(8,2) check (score is null or score >= 0),
 teacher_note text,
 reviewed_by uuid references quran_academy.profiles(id),
 reviewed_at timestamptz,
 created_at timestamptz not null default now(),
 unique (academy_id,id),
 unique (academy_id,contest_id,student_id),
 foreign key (academy_id,contest_id) references quran_academy.memorization_contests(academy_id,id) on delete cascade,
 foreign key (academy_id,student_id) references quran_academy.students(academy_id,id),
 foreign key (academy_id,submitted_record_id) references quran_academy.learning_records(academy_id,id)
);

create table if not exists quran_academy.recitation_audio (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 title text not null check (length(btrim(title)) between 2 and 180),
 reciter text not null check (length(btrim(reciter)) between 2 and 120),
 surah_id smallint references quran_academy.quran_surahs(id),
 riwayah_code text references quran_academy.riwayat(code),
 audio_url text not null,
 duration_seconds integer check (duration_seconds is null or duration_seconds > 0),
 source_name text,
 license_note text,
 is_published boolean not null default false,
 created_by uuid not null references quran_academy.profiles(id),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique (academy_id,id)
);

create table if not exists quran_academy.homework_assignments (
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
create table if not exists quran_academy.homework_submissions (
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

create table if not exists quran_academy.periodic_student_reports (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 student_id uuid not null,
 period_start date not null,
 period_end date not null,
 generated_by uuid not null references quran_academy.profiles(id),
 generated_at timestamptz not null default now(),
 summary jsonb not null default '{}'::jsonb,
 attendance_rate numeric(5,2) check (attendance_rate is null or attendance_rate between 0 and 100),
 completed_sessions integer not null default 0 check (completed_sessions >= 0),
 approved_records integer not null default 0 check (approved_records >= 0),
 homework_submitted integer not null default 0 check (homework_submitted >= 0),
 homework_overdue integer not null default 0 check (homework_overdue >= 0),
 unique (academy_id,id),
 unique (academy_id,student_id,period_start,period_end),
 foreign key (academy_id,student_id) references quran_academy.students(academy_id,id),
 check (period_end >= period_start)
);

create index if not exists contests_academy_window_idx on quran_academy.memorization_contests(academy_id,status,starts_at,ends_at);
create index if not exists contest_entries_student_idx on quran_academy.memorization_contest_entries(academy_id,student_id,created_at desc);
create index if not exists recitation_audio_catalog_idx on quran_academy.recitation_audio(academy_id,is_published,surah_id);
create index if not exists homework_due_idx on quran_academy.homework_assignments(academy_id,student_id,due_at,status);
create index if not exists homework_submissions_student_idx on quran_academy.homework_submissions(academy_id,student_id,submitted_at desc);
create index if not exists periodic_reports_student_idx on quran_academy.periodic_student_reports(academy_id,student_id,period_end desc);

alter table quran_academy.memorization_contests enable row level security;
alter table quran_academy.memorization_contest_entries enable row level security;
alter table quran_academy.recitation_audio enable row level security;
alter table quran_academy.homework_assignments enable row level security;
alter table quran_academy.homework_submissions enable row level security;
alter table quran_academy.periodic_student_reports enable row level security;

-- Contest visibility: authenticated academy members can read published contests.
create policy contest_member_read on quran_academy.memorization_contests for select to authenticated
 using (exists(select 1 from quran_academy.academy_memberships m where m.academy_id=memorization_contests.academy_id and m.user_id=(select auth.uid()) and m.is_active)
   and (status='published' or private.is_academy_admin(academy_id)));
create policy contest_admin_write on quran_academy.memorization_contests for all to authenticated
 using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));
create policy contest_entry_scoped_read on quran_academy.memorization_contest_entries for select to authenticated
 using (private.is_academy_admin(academy_id) or private.is_student_self(academy_id,student_id) or private.is_teacher_assigned(academy_id,student_id));
create policy contest_entry_student_insert on quran_academy.memorization_contest_entries for insert to authenticated
 with check (private.is_student_self(academy_id,student_id) and exists(select 1 from quran_academy.memorization_contests c where c.academy_id=memorization_contest_entries.academy_id and c.id=contest_id and c.status='published'));
create policy contest_entry_staff_update on quran_academy.memorization_contest_entries for update to authenticated
 using (private.is_academy_admin(academy_id) or private.is_teacher_assigned(academy_id,student_id))
 with check (private.is_academy_admin(academy_id) or private.is_teacher_assigned(academy_id,student_id));

create policy recitation_audio_member_read on quran_academy.recitation_audio for select to authenticated
 using (is_published and exists(select 1 from quran_academy.academy_memberships m where m.academy_id=recitation_audio.academy_id and m.user_id=(select auth.uid()) and m.is_active));
create policy recitation_audio_admin_write on quran_academy.recitation_audio for all to authenticated
 using (private.is_academy_admin(academy_id)) with check (private.is_academy_admin(academy_id));

create policy homework_scoped_read on quran_academy.homework_assignments for select to authenticated
 using (private.is_academy_admin(academy_id) or private.is_student_self(academy_id,student_id) or private.is_teacher_assigned(academy_id,student_id));
create policy homework_staff_insert on quran_academy.homework_assignments for insert to authenticated
 with check (private.is_academy_admin(academy_id) or (private.is_teacher_assigned(academy_id,student_id) and exists(select 1 from quran_academy.teachers t join quran_academy.academy_memberships m on m.id=t.membership_id and m.academy_id=t.academy_id where t.academy_id=homework_assignments.academy_id and t.id=teacher_id and m.user_id=(select auth.uid()) and m.is_active)));
create policy homework_staff_update on quran_academy.homework_assignments for update to authenticated
 using (private.is_academy_admin(academy_id) or private.is_teacher_assigned(academy_id,student_id))
 with check (private.is_academy_admin(academy_id) or private.is_teacher_assigned(academy_id,student_id));

create policy homework_submission_scoped_read on quran_academy.homework_submissions for select to authenticated
 using (private.is_academy_admin(academy_id) or private.is_student_self(academy_id,student_id) or private.is_teacher_assigned(academy_id,student_id));
create policy homework_submission_student_insert on quran_academy.homework_submissions for insert to authenticated
 with check (private.is_student_self(academy_id,student_id) and exists(select 1 from quran_academy.homework_assignments a where a.academy_id=homework_submissions.academy_id and a.id=assignment_id and a.student_id=homework_submissions.student_id and a.status='assigned'));
create policy homework_submission_staff_update on quran_academy.homework_submissions for update to authenticated
 using (private.is_academy_admin(academy_id) or private.is_teacher_assigned(academy_id,student_id))
 with check (private.is_academy_admin(academy_id) or private.is_teacher_assigned(academy_id,student_id));

create policy periodic_report_scoped_read on quran_academy.periodic_student_reports for select to authenticated
 using (private.is_academy_admin(academy_id) or private.is_student_self(academy_id,student_id) or private.is_teacher_assigned(academy_id,student_id));
create policy periodic_report_staff_write on quran_academy.periodic_student_reports for all to authenticated
 using (private.is_academy_admin(academy_id) or private.is_teacher_assigned(academy_id,student_id))
 with check (private.is_academy_admin(academy_id) or private.is_teacher_assigned(academy_id,student_id));

grant select,insert,update,delete on quran_academy.memorization_contests to authenticated;
grant select,insert,update,delete on quran_academy.memorization_contest_entries to authenticated;
grant select,insert,update,delete on quran_academy.recitation_audio to authenticated;
grant select,insert,update,delete on quran_academy.homework_assignments to authenticated;
grant select,insert,update,delete on quran_academy.homework_submissions to authenticated;
grant select,insert,update,delete on quran_academy.periodic_student_reports to authenticated;

commit;
