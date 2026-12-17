-- WIRD-023: secure participant-only chat read receipt contract.
do $$
declare
  v_oid oid := to_regprocedure('quran_academy.mark_conversation_messages_read(uuid,uuid)');
  v_def text;
  v_config text[];
begin
  if v_oid is null then
    raise exception 'WIRD-023 chat read receipt RPC is missing';
  end if;

  select pg_get_functiondef(v_oid), p.proconfig
    into v_def, v_config
  from pg_proc p where p.oid=v_oid;

  if not (select prosecdef from pg_proc where oid=v_oid) then
    raise exception 'WIRD-023 read receipt RPC must be SECURITY DEFINER';
  end if;
  if v_config is null or not exists (
    select 1 from unnest(v_config) item where item like 'search_path=%'
  ) then
    raise exception 'WIRD-023 read receipt RPC must pin an empty search_path';
  end if;
  if v_def not like '%auth.uid()%'
     or v_def not like '%private.is_student_self%'
     or v_def not like '%private.is_teacher_assigned%'
     or v_def not like '%v_conversation.teacher_id%'
     or v_def !~* 'm\\.sender_id[[:space:]]*<>[[:space:]]*v_user_id'
     or v_def !~* 'm\\.read_at[[:space:]]+is[[:space:]]+null'
     or v_def !~* 'm\\.conversation_id[[:space:]]*=[[:space:]]*v_conversation\\.id' then
    raise exception 'WIRD-023 RPC must scope the exact assigned participant and update only unread incoming messages';
  end if;
  if has_function_privilege('anon',v_oid,'EXECUTE')
     or not has_function_privilege('authenticated',v_oid,'EXECUTE') then
    raise exception 'WIRD-023 RPC must be executable only by authenticated callers';
  end if;
  if exists (
    select 1 from pg_policies
    where schemaname='quran_academy' and tablename='messages' and cmd='UPDATE'
  ) then
    raise exception 'WIRD-023 must not add a broad messages UPDATE policy';
  end if;
end;
$$;
