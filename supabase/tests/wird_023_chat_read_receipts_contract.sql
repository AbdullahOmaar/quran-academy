-- WIRD-023: secure participant-only chat read receipt contract.
do $$
declare
  v_private_oid oid := to_regprocedure('private.mark_conversation_messages_read(uuid,uuid)');
  v_public_oid oid := to_regprocedure('quran_academy.mark_conversation_messages_read(uuid,uuid)');
  v_def text;
  v_wrapper_def text;
  v_config text[];
  v_wrapper_config text[];
begin
  if v_private_oid is null or v_public_oid is null then
    raise exception 'WIRD-023 private read receipt helper or exposed RPC is missing';
  end if;

  select pg_get_functiondef(v_private_oid), p.proconfig
    into v_def, v_config
  from pg_proc p where p.oid=v_private_oid;
  select pg_get_functiondef(v_public_oid), p.proconfig into v_wrapper_def, v_wrapper_config
  from pg_proc p where p.oid=v_public_oid;

  if not (select prosecdef from pg_proc where oid=v_private_oid) then
    raise exception 'WIRD-023 private helper must be SECURITY DEFINER';
  end if;
  if (select prosecdef from pg_proc where oid=v_public_oid) then
    raise exception 'WIRD-023 exposed RPC must be SECURITY INVOKER';
  end if;
  if v_config is null or not ('search_path=""'=any(v_config)) then
    raise exception 'WIRD-023 private helper must pin an empty search_path';
  end if;
  if v_wrapper_config is null or not ('search_path=""'=any(v_wrapper_config)) then
    raise exception 'WIRD-023 exposed invoker wrapper must pin an empty search_path';
  end if;
  if v_def not like '%auth.uid()%'
     or v_def not like '%private.is_student_self%'
     or v_def not like '%private.is_teacher_assigned%'
     or v_def not like '%v_conversation.teacher_id%'
     or v_def !~* 'm\.sender_id[[:space:]]*<>[[:space:]]*v_user_id'
     or v_def !~* 'm\.read_at[[:space:]]+is[[:space:]]+null'
     or v_def !~* 'm\.conversation_id[[:space:]]*=[[:space:]]*v_conversation\.id' then
    raise exception 'WIRD-023 private helper must scope the exact assigned participant and update only unread incoming messages';
  end if;
  if v_wrapper_def not like '%private.mark_conversation_messages_read%' then
    raise exception 'WIRD-023 exposed invoker RPC must delegate to the private helper';
  end if;
  if has_function_privilege('anon',v_private_oid,'EXECUTE')
     or has_function_privilege('anon',v_public_oid,'EXECUTE')
     or not has_function_privilege('authenticated',v_private_oid,'EXECUTE')
     or not has_function_privilege('authenticated',v_public_oid,'EXECUTE') then
    raise exception 'WIRD-023 helper and RPC must be executable by authenticated callers only';
  end if;
  if exists (
    select 1 from pg_policies
    where schemaname='quran_academy' and tablename='messages' and cmd='UPDATE'
  ) then
    raise exception 'WIRD-023 must not add a broad messages UPDATE policy';
  end if;
end;
$$;
