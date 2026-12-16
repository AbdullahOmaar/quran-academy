-- OS-220..221 report snapshot privilege and provenance contract.
begin;

do $$
declare
  v_is_definer boolean;
  v_config text;
begin
  if not has_function_privilege('authenticated','quran_academy.academy_report_snapshot(uuid)','EXECUTE') then
    raise exception 'Authenticated role cannot execute the academy report snapshot';
  end if;
  if has_function_privilege('anon','quran_academy.academy_report_snapshot(uuid)','EXECUTE') then
    raise exception 'Anonymous role must not execute the academy report snapshot';
  end if;

  select p.prosecdef, array_to_string(p.proconfig,',')
  into v_is_definer,v_config
  from pg_proc p join pg_namespace n on n.oid=p.pronamespace
  where n.nspname='quran_academy' and p.proname='academy_report_snapshot';
  if v_is_definer is distinct from false then
    raise exception 'Academy report snapshot must run as invoker so RLS remains active';
  end if;
  if coalesce(v_config,'') not like '%search_path=%' then
    raise exception 'Academy report snapshot must have a fixed empty search_path';
  end if;

  if not exists (
    select 1 from information_schema.parameters
    where specific_schema='quran_academy'
      and specific_name like 'academy_report_snapshot%'
      and parameter_name='p_academy_id'
      and data_type='uuid'
  ) then
    raise exception 'Report snapshot must require an explicit academy scope';
  end if;
end;
$$;

rollback;
