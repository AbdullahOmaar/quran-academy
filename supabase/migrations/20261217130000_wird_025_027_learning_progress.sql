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

commit;
