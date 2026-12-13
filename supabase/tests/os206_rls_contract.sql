-- OS-206 RLS regression contract. Run after supabase/schema.sql + the OS-206 migration
-- in a disposable local Supabase database. The test fixture is intentionally isolated.
begin;
do $$
declare
  policy_count integer;
begin
  select count(*) into policy_count
  from pg_policies
  where schemaname='quran_academy'
    and policyname in ('scoped read students','scoped read sessions','scoped read attendance',
      'scoped read learning records','scoped read assessments','scoped read invoices',
      'scoped read payments','scoped read conversations','scoped read messages');
  if policy_count <> 9 then
    raise exception 'OS-206 expected 9 role-scoped policies, found %', policy_count;
  end if;

  if not exists (select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='private' and p.proname='is_student_self') then
    raise exception 'Missing student self identity predicate';
  end if;
  if not exists (select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='private' and p.proname='is_guardian_linked') then
    raise exception 'Missing guardian relationship predicate';
  end if;
  if not exists (select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='private' and p.proname='is_teacher_assigned') then
    raise exception 'Missing assigned-teacher predicate';
  end if;
  if not exists (select 1 from pg_trigger where tgname='protect_learning_records_identity' and not tgisinternal) then
    raise exception 'Missing immutable learning-record actor trigger';
  end if;
end $$;
rollback;
