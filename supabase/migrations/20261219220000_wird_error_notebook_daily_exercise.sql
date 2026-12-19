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
