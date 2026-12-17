-- WIRD-023: recipient-scoped read receipts using the existing messages.read_at column.
-- The SECURITY DEFINER implementation stays in the non-exposed private schema.
-- The exposed quran_academy RPC is SECURITY INVOKER and delegates to that private helper.
-- No table, column, or broad UPDATE policy is added.
begin;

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

commit;
