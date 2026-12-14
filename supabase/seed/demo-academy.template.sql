-- Owner-configured demo seed. This script NEVER creates Auth users or changes membership roles.
-- Run with psql only after the owner has verified the real account UUIDs and approved the session.
-- Required psql variables:
--   academy_id, admin_user_id, teacher_user_id, student_user_id
--   halaqa_name, session_title, session_starts_at, session_ends_at, session_operation_id
\set ON_ERROR_STOP on
\if :{?academy_id}
\else
  \echo 'Missing required psql variable: academy_id'
  \quit 3
\endif
\if :{?admin_user_id}
\else
  \echo 'Missing required psql variable: admin_user_id'
  \quit 3
\endif
\if :{?teacher_user_id}
\else
  \echo 'Missing required psql variable: teacher_user_id'
  \quit 3
\endif
\if :{?student_user_id}
\else
  \echo 'Missing required psql variable: student_user_id'
  \quit 3
\endif
\if :{?halaqa_name}
\else
  \echo 'Missing required psql variable: halaqa_name'
  \quit 3
\endif
\if :{?session_title}
\else
  \echo 'Missing required psql variable: session_title'
  \quit 3
\endif
\if :{?session_starts_at}
\else
  \echo 'Missing required psql variable: session_starts_at'
  \quit 3
\endif
\if :{?session_ends_at}
\else
  \echo 'Missing required psql variable: session_ends_at'
  \quit 3
\endif
\if :{?session_operation_id}
\else
  \echo 'Missing required psql variable: session_operation_id'
  \quit 3
\endif

begin;
select set_config('wird.demo.academy_id', :'academy_id', true);
select set_config('wird.demo.admin_user_id', :'admin_user_id', true);
select set_config('wird.demo.teacher_user_id', :'teacher_user_id', true);
select set_config('wird.demo.student_user_id', :'student_user_id', true);
select set_config('wird.demo.halaqa_name', :'halaqa_name', true);
select set_config('wird.demo.session_title', :'session_title', true);
select set_config('wird.demo.session_starts_at', :'session_starts_at', true);
select set_config('wird.demo.session_ends_at', :'session_ends_at', true);
select set_config('wird.demo.session_operation_id', :'session_operation_id', true);

do $$
declare
  v_academy uuid := current_setting('wird.demo.academy_id')::uuid;
  v_admin uuid := current_setting('wird.demo.admin_user_id')::uuid;
  v_teacher_user uuid := current_setting('wird.demo.teacher_user_id')::uuid;
  v_student_user uuid := current_setting('wird.demo.student_user_id')::uuid;
  v_teacher_membership uuid;
  v_student_membership uuid;
  v_teacher uuid;
  v_student uuid;
  v_halaqa uuid;
  v_admin_profile uuid;
  v_halaqa_name text := current_setting('wird.demo.halaqa_name');
  v_session_title text := current_setting('wird.demo.session_title');
  v_starts timestamptz := current_setting('wird.demo.session_starts_at')::timestamptz;
  v_ends timestamptz := current_setting('wird.demo.session_ends_at')::timestamptz;
  v_operation uuid := current_setting('wird.demo.session_operation_id')::uuid;
begin
  if v_starts <= now() or v_ends <= v_starts then
    raise exception 'Choose a future session window with ends_at after starts_at';
  end if;
  if length(btrim(v_halaqa_name)) not between 2 and 120 or length(btrim(v_session_title)) not between 2 and 180 then
    raise exception 'Halaqa name and session title must be meaningful';
  end if;

  select id into v_admin_profile from quran_academy.profiles where id=v_admin;
  if v_admin_profile is null or not exists (
    select 1 from quran_academy.academy_memberships
    where academy_id=v_academy and user_id=v_admin and is_active and role::text in ('owner','admin')
  ) then
    raise exception 'admin_user_id must be an existing active owner/admin profile in this academy';
  end if;

  select id into v_teacher_membership from quran_academy.academy_memberships
  where academy_id=v_academy and user_id=v_teacher_user and is_active and role::text='teacher';
  if v_teacher_membership is null or not exists(select 1 from quran_academy.profiles where id=v_teacher_user) then
    raise exception 'teacher_user_id must be an existing active teacher profile in this academy';
  end if;

  select id into v_student_membership from quran_academy.academy_memberships
  where academy_id=v_academy and user_id=v_student_user and is_active and role::text='student';
  if v_student_membership is null or not exists(select 1 from quran_academy.profiles where id=v_student_user) then
    raise exception 'student_user_id must be an existing active student profile in this academy';
  end if;

  insert into quran_academy.teachers(academy_id,membership_id)
  values(v_academy,v_teacher_membership)
  on conflict(academy_id,membership_id) do nothing;
  select id into v_teacher from quran_academy.teachers
  where academy_id=v_academy and membership_id=v_teacher_membership;

  insert into quran_academy.students(academy_id,membership_id)
  values(v_academy,v_student_membership)
  on conflict(academy_id,membership_id) do nothing;
  select id into v_student from quran_academy.students
  where academy_id=v_academy and membership_id=v_student_membership;

  select id into v_halaqa from quran_academy.halaqat
  where academy_id=v_academy and name=v_halaqa_name
  order by created_at, id
  limit 1;

  if v_halaqa is null then
    insert into quran_academy.halaqat(academy_id,name,teacher_id,is_active)
    values(v_academy,v_halaqa_name,v_teacher,true)
    returning id into v_halaqa;
  else
    update quran_academy.halaqat
    set teacher_id=v_teacher,is_active=true
    where academy_id=v_academy and id=v_halaqa;
  end if;

  if not exists(select 1 from quran_academy.enrollments where academy_id=v_academy and student_id=v_student and halaqa_id=v_halaqa and status='active') then
    insert into quran_academy.enrollments(academy_id,student_id,halaqa_id,status)
    values(v_academy,v_student,v_halaqa,'active');
  end if;

  insert into quran_academy.sessions(
    academy_id,halaqa_id,student_id,teacher_id,title,mode,status,starts_at,ends_at,created_by,client_operation_id
  ) values (
    v_academy,v_halaqa,v_student,v_teacher,v_session_title,'in_person','planned',v_starts,v_ends,v_admin,v_operation
  ) on conflict(academy_id,client_operation_id) do nothing;
end
$$;
commit;

-- This is a one-teacher/one-student pilot seed using existing Auth identities and
-- pre-existing active academy memberships. It intentionally refuses to create
-- accounts, profiles, or role assignments. Expand only with owner-approved IDs.
