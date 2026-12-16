-- OS-224 contest lifecycle schema, privilege and transition contract.
-- Runs only after the complete ordered migration chain on disposable CI PostgreSQL.
begin;

do $os224$
declare
  v_config text;
  v_is_definer boolean;
  v_definition text;
  v_constraint text;
  v_write_policy_count integer;
begin
  if not has_function_privilege('authenticated','quran_academy.set_memorization_contest_status(uuid,text,text)','EXECUTE')
     or not has_function_privilege('authenticated','quran_academy.join_memorization_contest(uuid)','EXECUTE')
     or not has_function_privilege('authenticated','quran_academy.review_memorization_contest_entry(uuid,numeric,text)','EXECUTE') then
    raise exception 'Authenticated role must execute the three validated contest lifecycle RPCs';
  end if;
  if has_function_privilege('anon','quran_academy.set_memorization_contest_status(uuid,text,text)','EXECUTE')
     or has_function_privilege('anon','quran_academy.join_memorization_contest(uuid)','EXECUTE')
     or has_function_privilege('anon','quran_academy.review_memorization_contest_entry(uuid,numeric,text)','EXECUTE') then
    raise exception 'Anonymous role must not execute contest lifecycle RPCs';
  end if;

  if (
    select count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='quran_academy'
      and p.proname in ('set_memorization_contest_status','join_memorization_contest','review_memorization_contest_entry')
      and p.prosecdef
      and coalesce(array_to_string(p.proconfig,','),'') like '%search_path=%'
  ) <> 3 then
    raise exception 'All contest lifecycle RPCs must be SECURITY DEFINER with fixed search_path';
  end if;

  select count(*) into v_write_policy_count
  from pg_policies
  where schemaname='quran_academy'
    and tablename='memorization_contests'
    and cmd in ('UPDATE','DELETE','ALL');
  if v_write_policy_count <> 0 then
    raise exception 'Contest lifecycle updates/deletes must not be available through direct table policies';
  end if;

  select count(*) into v_write_policy_count
  from pg_policies
  where schemaname='quran_academy'
    and tablename='memorization_contest_entries'
    and cmd in ('INSERT','UPDATE','DELETE','ALL');
  if v_write_policy_count <> 0 then
    raise exception 'Contest entries must be changed only through validated RPCs';
  end if;

  if has_table_privilege('authenticated','quran_academy.memorization_contests','UPDATE')
     or has_table_privilege('authenticated','quran_academy.memorization_contests','DELETE')
     or has_table_privilege('authenticated','quran_academy.memorization_contest_entries','INSERT')
     or has_table_privilege('authenticated','quran_academy.memorization_contest_entries','UPDATE')
     or has_table_privilege('authenticated','quran_academy.memorization_contest_entries','DELETE') then
    raise exception 'Authenticated users must not bypass contest lifecycle RPCs with direct DML';
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname='quran_academy' and tablename='memorization_contests'
      and policyname='contest_admin_insert' and cmd='INSERT'
  ) or not exists (
    select 1 from pg_policies
    where schemaname='quran_academy' and tablename='memorization_contests'
      and policyname='contest_member_read' and cmd='SELECT'
  ) then
    raise exception 'Contest creation and member-read policies are missing';
  end if;

  if to_regclass('quran_academy.memorization_contest_entries_safe') is null then
    raise exception 'Role-filtered contest entry view is missing';
  end if;
  if not exists (
    select 1 from pg_class
    where oid='quran_academy.memorization_contest_entries_safe'::regclass
      and coalesce(reloptions,'{}') @> array['security_barrier=true']
  ) then
    raise exception 'Contest entry view must retain its security barrier';
  end if;

  select pg_get_constraintdef(oid) into v_constraint
  from pg_constraint
  where conrelid='quran_academy.memorization_contests'::regclass
    and conname='memorization_contests_cancel_reason_check';
  if v_constraint is null or v_constraint not ilike '%length%' or v_constraint not ilike '%500%' then
    raise exception 'Contest cancellation reason length constraint is missing';
  end if;

  select pg_get_constraintdef(oid) into v_constraint
  from pg_constraint
  where conrelid='quran_academy.memorization_contest_entries'::regclass
    and conname='memorization_contest_entries_score_check';
  if v_constraint is null or v_constraint not ilike '%score%' or v_constraint not ilike '%100%' then
    raise exception 'Contest score range constraint is missing';
  end if;

  v_definition := lower(pg_get_functiondef('quran_academy.set_memorization_contest_status(uuid,text,text)'::regprocedure));
  if position('statement_timestamp()' in v_definition)=0
     or position('all contest entries must be reviewed before completion' in v_definition)=0
     or position('a contest with entries cannot be cancelled' in v_definition)=0
     or position('completed or cancelled contests are terminal' in v_definition)=0 then
    raise exception 'Contest completion/cancellation transition guards are incomplete';
  end if;

  v_definition := lower(pg_get_functiondef('quran_academy.join_memorization_contest(uuid)'::regprocedure));
  if position('v_contest.status <> ''published''' in v_definition)=0
     or position('v_contest.starts_at' in v_definition)=0
     or position('v_contest.ends_at' in v_definition)=0
     or position('on conflict (academy_id,contest_id,student_id) do nothing' in v_definition)=0 then
    raise exception 'Contest join window or idempotency guard is missing';
  end if;

  v_definition := lower(pg_get_functiondef('quran_academy.review_memorization_contest_entry(uuid,numeric,text)'::regprocedure));
  if position('p_score < 0' in v_definition)=0
     or position('p_score > 100' in v_definition)=0
     or position('private.is_teacher_assigned' in v_definition)=0
     or position('v_contest.status <> ''published''' in v_definition)=0 then
    raise exception 'Contest review score or assigned-teacher guard is missing';
  end if;
end
$os224$;

rollback;
