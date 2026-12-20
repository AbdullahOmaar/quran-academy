-- OS-211 optimized directory contract: authorization semantics and hot-path indexes.
begin;

do $os211$
declare
  v_oid oid := 'quran_academy.academy_visible_people(uuid)'::regprocedure;
  v_result text;
  v_definition text;
  v_config text[];
  v_security_definer boolean;
  v_public_execute boolean;
  v_index_count integer;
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
  if position('actor as materialized' in v_definition)=0
     or position('m.academy_id=p_academy_id' in v_definition)=0
     or position('m.is_active' in v_definition)=0
     or position('m.role in' in v_definition)=0
     or position('auth.uid()' in v_definition)=0
     or position('private.is_academy_admin' in v_definition)=0
     or position('x.student_id=a.student_id' in v_definition)=0
     or position('x.teacher_id=t.id' in v_definition)=0
     or position('se.student_id=s.id' in v_definition)=0
     or position('se.teacher_id=a.teacher_id' in v_definition)=0
     or position('e.student_id=s.id' in v_definition)=0
     or position('e.status=''active''' in v_definition)=0
     or position('h.teacher_id=a.teacher_id' in v_definition)=0
     or position('h.is_active' in v_definition)=0
     or position('p.username' in v_definition)=0 then
    raise exception 'OS-211 optimized directory RPC lost academy, active-membership, role, identity or assignment predicates';
  end if;
  if position('private.is_teacher_assigned' in v_definition)>0
     or position('private.is_student_self' in v_definition)>0 then
    raise exception 'OS-211 directory RPC must not invoke per-row authorization helpers on the hot path';
  end if;

  select count(*) into v_index_count
  from pg_indexes
  where schemaname='quran_academy'
    and indexname in (
      'sessions_academy_student_teacher_lookup',
      'sessions_academy_teacher_student_lookup',
      'enrollments_academy_student_active_halaqa_lookup'
    );
  if v_index_count<>3 then
    raise exception 'OS-211 relationship lookup indexes missing: expected 3, found %',v_index_count;
  end if;
end
$os211$;

rollback;
