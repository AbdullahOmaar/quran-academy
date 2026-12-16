-- WIRD-043..045 schema, tenancy and authorization contract.
begin;
do $$
begin
  if not exists (select 1 from information_schema.columns where table_schema='quran_academy' and table_name='teachers' and column_name='timezone') then
    raise exception 'WIRD-043 teacher timezone column missing';
  end if;
  if not exists (select 1 from information_schema.columns where table_schema='quran_academy' and table_name='sessions' and column_name='schedule_occurrence_id') then
    raise exception 'WIRD-045 session occurrence identity missing';
  end if;
  if not exists (select 1 from information_schema.tables where table_schema='quran_academy' and table_name='teacher_availability') then
    raise exception 'WIRD-043 availability table missing';
  end if;
  if not exists (select 1 from information_schema.tables where table_schema='quran_academy' and table_name='session_series') then
    raise exception 'WIRD-045 session series table missing';
  end if;
  if not exists (select 1 from pg_policies where schemaname='quran_academy' and tablename='teacher_availability' and policyname='teacher or admin manage own availability') then
    raise exception 'WIRD-043 teacher/admin availability policy missing';
  end if;
  if not exists (select 1 from pg_policies where schemaname='quran_academy' and tablename='session_series' and policyname='admins manage session series') then
    raise exception 'WIRD-045 admin series policy missing';
  end if;
  if not exists (select 1 from pg_trigger where tgname='enforce_wird_session_schedule_rules' and not tgisinternal) then
    raise exception 'WIRD-044 schedule enforcement trigger missing';
  end if;
end $$;
rollback;
