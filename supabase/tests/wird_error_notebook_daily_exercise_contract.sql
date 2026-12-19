-- WIRD: daily practice must extend the canonical assessment-error ledger with strict role scope.
do $$
declare
  v_table text;
  v_rls boolean;
  v_count integer;
  v_expr text;
begin
  foreach v_table in array array['daily_learning_exercises','daily_exercise_completions'] loop
    if to_regclass('quran_academy.'||v_table) is null then
      raise exception 'Daily exercise table missing: %',v_table;
    end if;
    select relrowsecurity into v_rls from pg_class where oid=to_regclass('quran_academy.'||v_table);
    if not coalesce(v_rls,false) then raise exception 'RLS disabled on %',v_table; end if;
  end loop;

  select count(*) into v_count from pg_trigger
  where tgrelid='quran_academy.daily_learning_exercises'::regclass
    and tgname='wird_daily_exercise_source_guard' and not tgisinternal;
  if v_count<>1 then raise exception 'Daily exercise must validate assessment/error/student/teacher linkage'; end if;

  select qual into v_expr from pg_policies
  where schemaname='quran_academy' and tablename='daily_learning_exercises'
    and policyname='wird_daily_exercises_scoped_read';
  if v_expr is null or position('is_academy_admin' in v_expr)=0
     or position('is_teacher_assigned' in v_expr)=0
     or position('is_student_self' in v_expr)=0
     or position('approved' in v_expr)=0 then
    raise exception 'Exercise reads must be admin/assigned-teacher scoped and student-approved only';
  end if;

  select count(*) into v_count from pg_policies
  where schemaname='quran_academy' and tablename='daily_learning_exercises'
    and policyname='wird_daily_exercises_staff_insert';
  if v_count<>1 then raise exception 'Only staff can create exercise drafts'; end if;
  select count(*) into v_count from pg_policies
  where schemaname='quran_academy' and tablename='daily_learning_exercises'
    and policyname='wird_daily_exercises_staff_update';
  if v_count<>1 then raise exception 'Only staff can edit/approve exercises'; end if;

  select qual into v_expr from pg_policies
  where schemaname='quran_academy' and tablename='daily_exercise_completions'
    and policyname='wird_daily_exercise_completions_scoped_read';
  if v_expr is null or position('is_student_self' in v_expr)=0
     or position('is_teacher_assigned' in v_expr)=0
     or position('is_academy_admin' in v_expr)=0 then
    raise exception 'Completion reads must be self/assigned-teacher/admin scoped';
  end if;

  select with_check into v_expr from pg_policies
  where schemaname='quran_academy' and tablename='daily_exercise_completions'
    and policyname='wird_daily_exercise_completions_student_insert';
  if v_expr is null or position('is_student_self' in v_expr)=0
     or position('approved' in v_expr)=0 then
    raise exception 'Students may complete only their own approved exercise';
  end if;
  select count(*) into v_count from pg_policies
  where schemaname='quran_academy' and tablename='daily_exercise_completions'
    and policyname='wird_daily_exercise_completions_student_update';
  if v_count<>1 then raise exception 'Completion retry/update must remain student scoped'; end if;

  if has_table_privilege('anon','quran_academy.daily_learning_exercises','SELECT')
     or has_table_privilege('anon','quran_academy.daily_exercise_completions','SELECT') then
    raise exception 'Anonymous role must not read daily exercises or completions';
  end if;
  if exists(select 1 from pg_policies where schemaname='quran_academy'
    and tablename='daily_learning_exercises' and cmd='INSERT'
    and position('is_student_self' in coalesce(with_check,''))>0) then
    raise exception 'Students must not create or approve exercise content';
  end if;
end;
$$;
