-- OS-206: object-level authorization for students, teachers and guardians.
-- Apply only to the dedicated Wird Academy Supabase project after review.
begin;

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
  or private.is_teacher_assigned(academy_id,student_id));

drop policy if exists "members create conversations" on quran_academy.conversations;
create policy "assigned participants create conversations" on quran_academy.conversations for insert to authenticated
with check (private.is_academy_admin(academy_id)
  or private.is_student_self(academy_id,student_id)
  or (private.is_teacher_assigned(academy_id,student_id)
    and exists (select 1 from quran_academy.teachers t join quran_academy.academy_memberships m
      on m.id=t.membership_id where t.id=teacher_id and m.user_id=(select auth.uid()))));

create policy "scoped read messages" on quran_academy.messages for select to authenticated
using (private.is_academy_admin(academy_id) or exists (
  select 1 from quran_academy.conversations c where c.id=conversation_id
    and c.academy_id=messages.academy_id
    and (private.is_student_self(c.academy_id,c.student_id)
      or private.is_teacher_assigned(c.academy_id,c.student_id))));

drop policy if exists "members send messages as self" on quran_academy.messages;
create policy "participants send messages as self" on quran_academy.messages for insert to authenticated
with check (sender_id=(select auth.uid()) and exists (
  select 1 from quran_academy.conversations c where c.id=conversation_id
    and c.academy_id=messages.academy_id
    and (private.is_student_self(c.academy_id,c.student_id)
      or private.is_teacher_assigned(c.academy_id,c.student_id))));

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


commit;
