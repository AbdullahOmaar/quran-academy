begin;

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

alter table quran_academy.student_learning_plans enable row level security;
alter table quran_academy.learning_plan_days enable row level security;
alter table quran_academy.assessment_error_private_notes enable row level security;
alter table quran_academy.mushaf_position_checkpoints enable row level security;
alter table quran_academy.homework_attachments enable row level security;

revoke all on quran_academy.student_learning_plans from anon;
revoke all on quran_academy.learning_plan_days from anon;
revoke all on quran_academy.assessment_error_private_notes from anon,authenticated;
revoke all on quran_academy.mushaf_position_checkpoints from anon;
revoke all on quran_academy.homework_attachments from anon;
grant select,insert,update on quran_academy.student_learning_plans to authenticated;
grant select,insert,update on quran_academy.learning_plan_days to authenticated;
grant select,insert on quran_academy.assessment_error_private_notes to authenticated;
grant select,insert,update on quran_academy.mushaf_position_checkpoints to authenticated;
grant select,insert,update,delete on quran_academy.homework_attachments to authenticated;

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

-- The private bucket is optional in plain PostgreSQL CI; create it when Supabase Storage is present.
do $storage$
begin
  if to_regclass('storage.buckets') is not null then
    execute $bucket$
      insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
      values ('homework-private','homework-private',false,10485760,
        array['audio/mpeg','audio/mp4','audio/wav','audio/webm','image/jpeg','image/png','image/webp','application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
      on conflict (id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types
    $bucket$;
  end if;
  if to_regclass('storage.objects') is not null then
    execute 'drop policy if exists wird_homework_storage_read on storage.objects';
    execute $policy$
      create policy wird_homework_storage_read on storage.objects for select to authenticated
      using (bucket_id='homework-private' and exists (
        select 1 from quran_academy.homework_assignments a
        where a.academy_id::text=split_part(name,'/',1)
          and a.student_id::text=split_part(name,'/',2)
          and a.id::text=split_part(name,'/',3)
          and (private.is_academy_admin(a.academy_id) or private.can_read_student(a.academy_id,a.student_id))
      ))
    $policy$;
    execute 'drop policy if exists wird_homework_storage_insert on storage.objects';
    execute $policy$
      create policy wird_homework_storage_insert on storage.objects for insert to authenticated
      with check (bucket_id='homework-private' and exists (
        select 1 from quran_academy.homework_assignments a
        where a.academy_id=split_part(name,'/',1)::uuid
          and a.student_id=split_part(name,'/',2)::uuid
          and a.id=split_part(name,'/',3)::uuid
          and a.status='assigned' and private.is_student_self(a.academy_id,a.student_id)
      ))
    $policy$;
    execute 'drop policy if exists wird_homework_storage_delete on storage.objects';
    execute $policy$
      create policy wird_homework_storage_delete on storage.objects for delete to authenticated
      using (bucket_id='homework-private' and exists (
        select 1 from quran_academy.homework_assignments a
        where a.academy_id=split_part(name,'/',1)::uuid
          and a.student_id=split_part(name,'/',2)::uuid
          and a.id=split_part(name,'/',3)::uuid
          and private.is_student_self(a.academy_id,a.student_id)
      ))
    $policy$;
  end if;
end;
$storage$;

commit;
