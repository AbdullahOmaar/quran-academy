-- P-3A-12: verify atomic request creation and admin decision database contract.
do $p3a12$
declare
  v_create oid := to_regprocedure('quran_academy.create_postponement_request(uuid,uuid,timestamptz,text,uuid)');
  v_decide oid := to_regprocedure('quran_academy.decide_postponement_request(uuid,uuid,text,text)');
  v_create_def text;
  v_decide_def text;
begin
  if v_create is null or v_decide is null then
    raise exception 'P-3A-12 postponement RPCs are missing';
  end if;
  if not (select prosecdef from pg_proc where oid=v_create)
     or not (select prosecdef from pg_proc where oid=v_decide) then
    raise exception 'P-3A-12 RPCs must be SECURITY DEFINER';
  end if;
  if not has_function_privilege('authenticated',v_create,'EXECUTE')
     or not has_function_privilege('authenticated',v_decide,'EXECUTE') then
    raise exception 'Authenticated users must be able to invoke the guarded RPCs';
  end if;
  if has_function_privilege('anon',v_create,'EXECUTE')
     or has_function_privilege('anon',v_decide,'EXECUTE') then
    raise exception 'Anonymous users must not invoke postponement RPCs';
  end if;
  if has_table_privilege('authenticated','quran_academy.postponement_requests','INSERT')
     or has_table_privilege('authenticated','quran_academy.postponement_requests','UPDATE') then
    raise exception 'Direct REST writes must not bypass the atomic postponement RPCs';
  end if;
  if not exists (
    select 1 from pg_attribute
    where attrelid='quran_academy.postponement_requests'::regclass
      and attname='client_request_key' and not attisdropped
  ) then raise exception 'Idempotency key column is missing'; end if;
  if not exists (
    select 1 from pg_indexes
    where schemaname='quran_academy' and indexname='postponement_request_client_key_unique'
  ) then raise exception 'Idempotency unique index is missing'; end if;

  select pg_get_functiondef(v_create) into v_create_def;
  select pg_get_functiondef(v_decide) into v_decide_def;
  if position('pg_advisory_xact_lock' in v_create_def)=0
     or position('client_request_key' in v_create_def)=0
     or position('status=''planned''' in v_create_def)=0
     or position('role=''student''' in v_create_def)=0 then
    raise exception 'Request RPC must serialize retries and enforce active student/own planned session';
  end if;
  if position('for update' in lower(v_decide_def))=0
     or position('update quran_academy.sessions' in lower(v_decide_def))=0
     or position('update quran_academy.postponement_requests' in lower(v_decide_def))=0
     or position('private.is_academy_admin' in v_decide_def)=0 then
    raise exception 'Decision RPC must lock and update session + request in one transaction for admins';
  end if;
end
$p3a12$;
