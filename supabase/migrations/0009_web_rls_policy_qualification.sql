-- Correct outer-row qualification in RLS policies; keep all private reads scoped.
begin;

drop policy if exists qa_sessions_read on quran_academy.academy_sessions;
create policy qa_sessions_read on quran_academy.academy_sessions for select to authenticated
  using (
    quran_academy.qa_is_admin(academy_sessions.tenant_id)
    or quran_academy.qa_teacher_owns(academy_sessions.tenant_id,academy_sessions.teacher_profile_id)
    or exists(select 1 from quran_academy.session_participants sp
      where sp.tenant_id=academy_sessions.tenant_id
        and sp.session_id=academy_sessions.id
        and quran_academy.qa_student_owns(sp.tenant_id,sp.student_profile_id))
  );

drop policy if exists qa_participants_read on quran_academy.session_participants;
create policy qa_participants_read on quran_academy.session_participants for select to authenticated
  using (
    quran_academy.qa_is_admin(session_participants.tenant_id)
    or quran_academy.qa_student_owns(session_participants.tenant_id,session_participants.student_profile_id)
    or exists(select 1 from quran_academy.academy_sessions s
      where s.tenant_id=session_participants.tenant_id
        and s.id=session_participants.session_id
        and quran_academy.qa_teacher_owns(s.tenant_id,s.teacher_profile_id))
  );

drop policy if exists qa_evaluations_insert on quran_academy.evaluations;
create policy qa_evaluations_insert on quran_academy.evaluations for insert to authenticated
  with check (
    evaluations.evaluator_person_id=quran_academy.current_person_id()
    and (
      (evaluations.evaluation_type='student' and evaluations.student_profile_id is not null and evaluations.teacher_profile_id is null
       and exists(select 1 from quran_academy.academy_sessions s
         join quran_academy.session_participants sp on sp.tenant_id=s.tenant_id and sp.session_id=s.id
         where s.tenant_id=evaluations.tenant_id and s.id=evaluations.session_id
           and sp.student_profile_id=evaluations.student_profile_id
           and quran_academy.qa_teacher_owns(s.tenant_id,s.teacher_profile_id)))
      or
      (evaluations.evaluation_type='teacher' and evaluations.teacher_profile_id is not null and evaluations.student_profile_id is null
       and exists(select 1 from quran_academy.academy_sessions s
         join quran_academy.session_participants sp on sp.tenant_id=s.tenant_id and sp.session_id=s.id
         where s.tenant_id=evaluations.tenant_id and s.id=evaluations.session_id
           and s.teacher_profile_id=evaluations.teacher_profile_id
           and quran_academy.qa_student_owns(sp.tenant_id,sp.student_profile_id)))
    )
  );

-- Conversation participants are added only through qa_create_conversation (SECURITY DEFINER).
drop policy if exists qa_conversation_participants_insert on quran_academy.conversation_participants;
create policy qa_conversation_participants_insert on quran_academy.conversation_participants for insert to authenticated
  with check (false);

drop policy if exists qa_conversation_participant_update on quran_academy.conversation_participants;
create policy qa_conversation_participant_update on quran_academy.conversation_participants for update to authenticated
  using (exists(select 1 from quran_academy.tenant_memberships m
    where m.tenant_id=conversation_participants.tenant_id
      and m.id=conversation_participants.membership_id
      and m.person_id=quran_academy.current_person_id() and m.status='active'))
  with check (exists(select 1 from quran_academy.tenant_memberships m
    where m.tenant_id=conversation_participants.tenant_id
      and m.id=conversation_participants.membership_id
      and m.person_id=quran_academy.current_person_id() and m.status='active'));

create or replace function quran_academy.qa_touch_conversation()
returns trigger language plpgsql security definer set search_path=quran_academy as $$
begin
  update conversations set updated_at=now() where tenant_id=new.tenant_id and id=new.conversation_id;
  return new;
end $$;
drop trigger if exists qa_message_touch_conversation on quran_academy.messages;
create trigger qa_message_touch_conversation after insert on quran_academy.messages
for each row execute function quran_academy.qa_touch_conversation();

commit;
