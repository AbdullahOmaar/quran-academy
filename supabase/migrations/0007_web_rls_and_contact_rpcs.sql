-- RLS recursion fixes and role-safe lookup RPCs for web UI.
begin;

-- Conversation membership checks must bypass RLS to avoid self-referential policy recursion.
create or replace function quran_academy.qa_is_conversation_member(p_tenant uuid,p_conversation uuid)
returns boolean language sql stable security definer set search_path=quran_academy as $$
  select exists(
    select 1 from conversation_participants cp
    join tenant_memberships m on m.tenant_id=cp.tenant_id and m.id=cp.membership_id
    where cp.tenant_id=p_tenant and cp.conversation_id=p_conversation
      and m.person_id=current_person_id() and m.status='active'
  )
$$;
create or replace function quran_academy.qa_is_conversation_creator(p_tenant uuid,p_conversation uuid)
returns boolean language sql stable security definer set search_path=quran_academy as $$
  select exists(select 1 from conversations c where c.tenant_id=p_tenant
    and c.id=p_conversation and c.created_by_person_id=current_person_id())
$$;

drop policy if exists qa_conversations_read on quran_academy.conversations;
create policy qa_conversations_read on quran_academy.conversations for select to authenticated
  using (quran_academy.qa_is_conversation_member(tenant_id,id));
drop policy if exists qa_conversation_participants_read on quran_academy.conversation_participants;
create policy qa_conversation_participants_read on quran_academy.conversation_participants for select to authenticated
  using (quran_academy.qa_is_conversation_member(tenant_id,conversation_id));
drop policy if exists qa_conversation_participants_insert on quran_academy.conversation_participants;
create policy qa_conversation_participants_insert on quran_academy.conversation_participants for insert to authenticated
  with check (quran_academy.qa_is_conversation_creator(tenant_id,conversation_id)
    and exists(select 1 from quran_academy.tenant_memberships m where m.tenant_id=tenant_id and m.id=membership_id and m.status='active'));
drop policy if exists qa_messages_read on quran_academy.messages;
create policy qa_messages_read on quran_academy.messages for select to authenticated
  using (quran_academy.qa_is_conversation_member(tenant_id,conversation_id));
drop policy if exists qa_messages_insert on quran_academy.messages;
create policy qa_messages_insert on quran_academy.messages for insert to authenticated
  with check (sender_person_id=quran_academy.current_person_id()
    and quran_academy.qa_is_conversation_member(tenant_id,conversation_id));
drop policy if exists qa_conversation_participant_update on quran_academy.conversation_participants;
create policy qa_conversation_participant_update on quran_academy.conversation_participants for update to authenticated
  using (exists(select 1 from quran_academy.tenant_memberships m where m.tenant_id=tenant_id and m.id=membership_id and m.person_id=quran_academy.current_person_id() and m.status='active'))
  with check (exists(select 1 from quran_academy.tenant_memberships m where m.tenant_id=tenant_id and m.id=membership_id and m.person_id=quran_academy.current_person_id() and m.status='active'));

-- A student may evaluate the teacher attached to their own session; a teacher
-- may evaluate only a student attending a session they teach.
drop policy if exists qa_evaluations_insert on quran_academy.evaluations;
create policy qa_evaluations_insert on quran_academy.evaluations for insert to authenticated
  with check (
    evaluator_person_id=quran_academy.current_person_id()
    and (
      (evaluation_type='student' and student_profile_id is not null and teacher_profile_id is null
       and exists(select 1 from quran_academy.academy_sessions s
         join quran_academy.session_participants sp on sp.tenant_id=s.tenant_id and sp.session_id=s.id
         where s.tenant_id=tenant_id and s.id=session_id
           and sp.student_profile_id=student_profile_id
           and quran_academy.qa_teacher_owns(s.tenant_id,s.teacher_profile_id)))
      or
      (evaluation_type='teacher' and teacher_profile_id is not null and student_profile_id is null
       and exists(select 1 from quran_academy.academy_sessions s
         join quran_academy.session_participants sp on sp.tenant_id=s.tenant_id and sp.session_id=s.id
         where s.tenant_id=tenant_id and s.id=session_id
           and s.teacher_profile_id=teacher_profile_id
           and quran_academy.qa_student_owns(sp.tenant_id,sp.student_profile_id)))
    )
  );

create or replace function quran_academy.qa_chat_contacts(p_tenant uuid)
returns table(membership_id uuid, person_id uuid, display_name text, role text)
language sql stable security definer set search_path=quran_academy as $$
  select m.id,p.id,p.display_name,m.role
  from tenant_memberships m join persons p on p.id=m.person_id
  where m.tenant_id=p_tenant and m.status='active'
    and m.person_id<>current_person_id()
    and (
      qa_is_admin(p_tenant)
      or m.role in ('student','teacher','owner','admin')
    )
    and exists(select 1 from tenant_memberships mine where mine.tenant_id=p_tenant
      and mine.person_id=current_person_id() and mine.status='active')
  order by p.display_name
$$;

create or replace function quran_academy.qa_assigned_students(p_tenant uuid)
returns table(student_profile_id uuid, display_name text)
language sql stable security definer set search_path=quran_academy as $$
  select distinct sp.id,p.display_name
  from student_profiles sp join persons p on p.id=sp.person_id
  where sp.tenant_id=p_tenant and (
    qa_is_admin(p_tenant) or qa_teacher_assigned_student(p_tenant,sp.id)
  )
  order by p.display_name
$$;

grant execute on function quran_academy.qa_chat_contacts(uuid) to authenticated;
grant execute on function quran_academy.qa_assigned_students(uuid) to authenticated;
grant execute on function quran_academy.qa_is_conversation_member(uuid,uuid) to authenticated;

commit;
