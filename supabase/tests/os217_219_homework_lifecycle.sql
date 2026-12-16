-- OS-217..219 schema contract. Run after the ordered migration chain on disposable PostgreSQL.
begin;

do $$
declare
  v_options text[];
  v_write_policy_count integer;
begin
  if to_regclass('quran_academy.homework_assignments_with_state') is null then
    raise exception 'Server-derived homework state view is missing';
  end if;
  select reloptions into v_options
  from pg_class
  where oid = 'quran_academy.homework_assignments_with_state'::regclass;
  if not coalesce(v_options @> array['security_invoker=true'], false) then
    raise exception 'Homework state view must execute with invoker privileges';
  end if;

  if to_regclass('quran_academy.homework_submission_requests') is null
     or to_regclass('quran_academy.homework_review_events') is null then
    raise exception 'Homework idempotency or review-history table is missing';
  end if;
  if not exists (
    select 1 from information_schema.columns
    where table_schema='quran_academy' and table_name='homework_submissions'
      and column_name='submission_version' and data_type='integer'
  ) then
    raise exception 'Homework submission version column is missing';
  end if;

  if not has_function_privilege('authenticated','quran_academy.submit_homework_assignment(uuid,text,text,uuid)','EXECUTE')
     or not has_function_privilege('authenticated','quran_academy.review_homework_submission(uuid,text,text,uuid)','EXECUTE') then
    raise exception 'Authenticated role cannot execute the homework lifecycle RPCs';
  end if;
  if has_function_privilege('anon','quran_academy.submit_homework_assignment(uuid,text,text,uuid)','EXECUTE')
     or has_function_privilege('anon','quran_academy.review_homework_submission(uuid,text,text,uuid)','EXECUTE') then
    raise exception 'Anonymous role must not execute homework lifecycle RPCs';
  end if;

  if has_table_privilege('authenticated','quran_academy.homework_submissions','INSERT')
     or has_table_privilege('authenticated','quran_academy.homework_submissions','UPDATE')
     or has_table_privilege('authenticated','quran_academy.homework_submissions','DELETE') then
    raise exception 'Homework submissions must be written only through validated RPCs';
  end if;

  select count(*) into v_write_policy_count
  from pg_policies
  where schemaname='quran_academy'
    and tablename='homework_review_events'
    and cmd in ('INSERT','UPDATE','DELETE','ALL');
  if v_write_policy_count <> 0 then
    raise exception 'Homework review history must be append-only for clients';
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname='quran_academy' and tablename='homework_review_events'
      and policyname='homework_review_events_scoped_read' and cmd='SELECT'
  ) then
    raise exception 'Homework review history RLS read policy is missing';
  end if;

  if not exists (
    select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='private' and p.proname='can_read_homework_notification' and p.prosecdef
      and coalesce(array_to_string(p.proconfig,','),'') like '%search_path=%'
  ) then
    raise exception 'Homework notification recipient authorization helper must be SECURITY DEFINER with a fixed search path';
  end if;

  if not exists (
    select 1 from information_schema.columns
    where table_schema='quran_academy' and table_name='academy_notifications'
      and column_name='recipient_user_id'
  ) or not exists (
    select 1 from information_schema.columns
    where table_schema='quran_academy' and table_name='academy_notifications'
      and column_name='idempotency_key'
  ) or not exists (
    select 1 from information_schema.columns
    where table_schema='quran_academy' and table_name='academy_notifications'
      and column_name='source_path'
  ) then
    raise exception 'Addressed, idempotent homework notification metadata is missing';
  end if;

  if not exists (
    select 1 from pg_indexes
    where schemaname='quran_academy' and tablename='academy_notifications'
      and indexname='academy_notifications_idempotency_idx'
  ) then
    raise exception 'Homework notification idempotency index is missing';
  end if;

  if not exists (
    select 1 from pg_trigger
    where tgname='homework_assignment_notification_after_insert' and not tgisinternal
  ) or not exists (
    select 1 from pg_trigger
    where tgname='homework_submission_notification_after_insert' and not tgisinternal
  ) or not exists (
    select 1 from pg_trigger
    where tgname='homework_review_notification_after_insert' and not tgisinternal
  ) then
    raise exception 'Homework assignment/submission/review notification triggers are incomplete';
  end if;
end;
$$;

rollback;
