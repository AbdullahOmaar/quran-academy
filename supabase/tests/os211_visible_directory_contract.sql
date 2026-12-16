-- OS-211 directory RPC contract: narrow response shape and authenticated academy/role scope.
begin;

do $os211$
declare
  v_oid oid := 'quran_academy.academy_visible_people(uuid)'::regprocedure;
  v_result text;
  v_definition text;
  v_config text[];
  v_security_definer boolean;
  v_public_execute boolean;
begin
  select pg_get_function_result(p.oid),pg_get_functiondef(p.oid),p.proconfig,p.prosecdef
    into v_result,v_definition,v_config,v_security_definer
  from pg_proc p where p.oid=v_oid;

  if v_result <> 'TABLE(person_id uuid, user_id uuid, role text, full_name text, is_active boolean, username text)' then
    raise exception 'OS-211 directory RPC must expose only identity fields and public username; got %',v_result;
  end if;
  if not v_security_definer or coalesce(array_to_string(v_config,','),'') not like '%search_path=%' then
    raise exception 'OS-211 directory RPC must be SECURITY DEFINER with a fixed search_path';
  end if;
  if coalesce(array_to_string(v_config,','),'') not like '%search_path=""%' then
    raise exception 'OS-211 directory RPC search_path must be empty';
  end if;
  if not has_function_privilege('authenticated',v_oid,'EXECUTE') then
    raise exception 'Authenticated members must execute the directory RPC';
  end if;
  if has_function_privilege('anon',v_oid,'EXECUTE') then
    raise exception 'Anonymous users must not execute the directory RPC';
  end if;

  select exists(
    select 1
    from pg_proc p
    cross join lateral aclexplode(coalesce(p.proacl,acldefault('f',p.proowner))) acl
    where p.oid=v_oid and acl.grantee=0 and acl.privilege_type='EXECUTE'
  ) into v_public_execute;
  if v_public_execute then
    raise exception 'PUBLIC must not execute the directory RPC';
  end if;

  v_definition := lower(v_definition);
  if position('m.academy_id=p_academy_id' in v_definition)=0
     or position('m.is_active' in v_definition)=0
     or position('m.role in' in v_definition)=0
     or position('student' in v_definition)=0
     or position('teacher' in v_definition)=0
     or position('auth.uid()' in v_definition)=0
     or position('private.is_academy_admin' in v_definition)=0
     or position('private.is_teacher_assigned' in v_definition)=0
     or position('private.is_student_self' in v_definition)=0
     or position('p.username' in v_definition)=0 then
    raise exception 'OS-211 directory RPC lost its academy, active-membership, username, or role authorization predicates';
  end if;
  if position('bio' in v_definition)>0 or position('current_level' in v_definition)>0 then
    raise exception 'OS-211 directory RPC definition still references fields not required by the directory';
  end if;
end
$os211$;

rollback;
