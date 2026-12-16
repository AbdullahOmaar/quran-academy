-- WIRD-048..052 learning-loop schema and privacy contract.
do $$
declare
  v_table text;
  v_rls boolean;
  v_count integer;
begin
  foreach v_table in array array[
    'student_learning_plans','learning_plan_days','assessment_error_private_notes',
    'mushaf_position_checkpoints','homework_attachments'
  ] loop
    if to_regclass('quran_academy.'||v_table) is null then
      raise exception 'Required learning-loop table missing: %',v_table;
    end if;
    select relrowsecurity into v_rls from pg_class where oid=to_regclass('quran_academy.'||v_table);
    if not coalesce(v_rls,false) then raise exception 'RLS disabled on %',v_table; end if;
  end loop;
  if not exists(select 1 from information_schema.columns where table_schema='quran_academy' and table_name='academies' and column_name='default_daily_goal_amount') then
    raise exception 'Admin-configurable daily default is missing';
  end if;
  if not exists(select 1 from pg_constraint where conrelid='quran_academy.academies'::regclass and conname='academies_default_daily_goal_check') then
    raise exception 'Daily default must be either unset or a valid positive amount/unit pair';
  end if;
  if not exists(select 1 from information_schema.columns where table_schema='quran_academy' and table_name='assessment_errors' and column_name='repeat_count') then
    raise exception 'Recitation error repeat count missing';
  end if;
  if not exists(select 1 from pg_constraint where conrelid='quran_academy.assessment_errors'::regclass and conname='assessment_errors_word_reference_pending') then
    raise exception 'Unapproved corpus must not permit word-level references';
  end if;
  select count(*) into v_count from pg_policies where schemaname='quran_academy' and tablename='assessment_error_private_notes' and policyname='wird_error_private_notes_staff_read';
  if v_count<>1 then raise exception 'Private teacher note staff-only read policy missing'; end if;
  select count(*) into v_count from pg_policies where schemaname='quran_academy' and tablename='assessment_error_private_notes' and policyname like '%student%';
  if v_count<>0 then raise exception 'Student access policy must not exist for private teacher notes'; end if;
  select count(*) into v_count from pg_policies where schemaname='quran_academy' and tablename='homework_attachments' and policyname in ('wird_homework_attachments_read','wird_homework_attachments_student_insert','wird_homework_attachments_student_update','wird_homework_attachments_student_delete');
  if v_count<>4 then raise exception 'Homework attachment row policies incomplete'; end if;
  if exists(select 1 from information_schema.tables where table_schema='quran_academy' and table_name='mushaf_text') then
    raise exception 'Batch must not introduce unlicensed Quran text';
  end if;
end;
$$;

do $$
begin
  if has_table_privilege('anon','quran_academy.assessment_error_private_notes','SELECT')
    or has_table_privilege('anon','quran_academy.homework_attachments','SELECT')
    or has_table_privilege('anon','quran_academy.student_learning_plans','SELECT') then
    raise exception 'Anonymous role must not read learning-loop records';
  end if;
end;
$$;
