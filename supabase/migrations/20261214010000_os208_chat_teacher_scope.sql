-- OS-208: bind teacher access to the exact teacher_id on each chat conversation.
-- A teacher assigned to a student must not read or write another teacher's thread.
begin;
drop policy if exists "scoped read conversations" on quran_academy.conversations;
drop policy if exists "assigned participants create conversations" on quran_academy.conversations;
drop policy if exists "scoped read messages" on quran_academy.messages;
drop policy if exists "participants send messages as self" on quran_academy.messages;
drop policy if exists "scoped read conversations" on quran_academy.conversations;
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
drop policy if exists "assigned participants create conversations" on quran_academy.conversations;
create policy "assigned participants create conversations" on quran_academy.conversations for insert to authenticated
with check (private.is_academy_admin(academy_id)
  or private.is_student_self(academy_id,student_id)
  or (private.is_teacher_assigned(academy_id,student_id)
    and exists (select 1 from quran_academy.teachers t join quran_academy.academy_memberships m
      on m.id=t.membership_id and m.academy_id=t.academy_id
      where t.id=conversations.teacher_id and t.academy_id=conversations.academy_id
        and m.user_id=(select auth.uid()) and m.is_active and m.role='teacher')));

drop policy if exists "scoped read messages" on quran_academy.messages;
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
drop policy if exists "participants send messages as self" on quran_academy.messages;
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
commit;
