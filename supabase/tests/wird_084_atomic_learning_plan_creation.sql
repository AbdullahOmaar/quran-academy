-- WIRD-084: atomic plan creation, retry safety and RLS execution contract.
begin;

do $$
begin
  if not has_function_privilege('authenticated','quran_academy.create_student_learning_plan_with_days(uuid,uuid,uuid,uuid,text,numeric,text,date)','EXECUTE') then
    raise exception 'Authenticated role cannot execute atomic learning-plan creation';
  end if;
  if has_function_privilege('anon','quran_academy.create_student_learning_plan_with_days(uuid,uuid,uuid,uuid,text,numeric,text,date)','EXECUTE') then
    raise exception 'Anonymous role must not execute atomic learning-plan creation';
  end if;
  if exists (
    select 1 from pg_proc p
    join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='quran_academy'
      and p.proname='create_student_learning_plan_with_days'
      and p.prosecdef
  ) then
    raise exception 'Atomic learning-plan RPC must remain SECURITY INVOKER and preserve RLS';
  end if;
end;
$$;

-- A forced failure on day three must roll back the parent and all earlier days.
create function public.wird084_reject_third_day()
returns trigger
language plpgsql
as $$
begin
  if new.plan_date = current_date + 2 then
    raise exception 'WIRD-084 injected day-three failure';
  end if;
  return new;
end;
$$;
create trigger wird084_reject_third_day
before insert on quran_academy.learning_plan_days
for each row execute function public.wird084_reject_third_day();

set local role authenticated;
select set_config('request.jwt.claim.sub','6d000000-0000-4000-8000-000000000013',true);
do $$
declare
  v_error text;
  v_plan_id uuid := '84000000-0000-4000-8000-000000000084';
begin
  begin
    perform quran_academy.create_student_learning_plan_with_days(
      '51000000-0000-4000-8000-000000000001',v_plan_id,
      '59000000-0000-4000-8000-000000000009',
      '56000000-0000-4000-8000-000000000006',
      'memorization',2,'ayah',current_date
    );
  exception when others then
    v_error := sqlerrm;
  end;
  if v_error is null or v_error not like '%WIRD-084 injected day-three failure%' then
    raise exception 'Expected injected day-three failure, received %',coalesce(v_error,'no error');
  end if;
  if exists(select 1 from quran_academy.student_learning_plans where id=v_plan_id)
     or exists(select 1 from quran_academy.learning_plan_days where plan_id=v_plan_id) then
    raise exception 'Failed seven-day creation left a parent plan or partial days behind';
  end if;
end;
$$;
reset role;
drop trigger wird084_reject_third_day on quran_academy.learning_plan_days;
drop function public.wird084_reject_third_day();

-- A successful request creates exactly seven days; the same UUID retries safely.
set local role authenticated;
select set_config('request.jwt.claim.sub','6d000000-0000-4000-8000-000000000013',true);
do $$
declare
  v_plan_id uuid := '84000000-0000-4000-8000-000000000085';
  v_first uuid;
  v_retry uuid;
  v_count integer;
  v_error text;
begin
  v_first := quran_academy.create_student_learning_plan_with_days(
    '51000000-0000-4000-8000-000000000001',v_plan_id,
    '59000000-0000-4000-8000-000000000009',
    '56000000-0000-4000-8000-000000000006',
    'revision',3,'ayah',current_date
  );
  v_retry := quran_academy.create_student_learning_plan_with_days(
    '51000000-0000-4000-8000-000000000001',v_plan_id,
    '59000000-0000-4000-8000-000000000009',
    '56000000-0000-4000-8000-000000000006',
    'revision',3,'ayah',current_date
  );
  if v_first is distinct from v_plan_id or v_retry is distinct from v_plan_id then
    raise exception 'A retry with the same plan UUID must return the original plan';
  end if;
  select count(*) into v_count from quran_academy.learning_plan_days
  where plan_id=v_plan_id and academy_id='51000000-0000-4000-8000-000000000001';
  if v_count <> 7 then raise exception 'Expected exactly seven plan days after retry, found %',v_count; end if;

  update quran_academy.learning_plan_days
  set completed_amount=1,status='completed',updated_by=auth.uid()
  where academy_id='51000000-0000-4000-8000-000000000001'
    and plan_id=v_plan_id and plan_date=current_date;
  v_retry := quran_academy.create_student_learning_plan_with_days(
    '51000000-0000-4000-8000-000000000001',v_plan_id,
    '59000000-0000-4000-8000-000000000009',
    '56000000-0000-4000-8000-000000000006',
    'revision',3,'ayah',current_date
  );
  if not exists (
    select 1 from quran_academy.learning_plan_days
    where plan_id=v_plan_id and plan_date=current_date
      and completed_amount=1 and status='completed'
  ) then
    raise exception 'Idempotent retry must preserve learner progress already recorded on an existing day';
  end if;

  begin
    perform quran_academy.create_student_learning_plan_with_days(
      '51000000-0000-4000-8000-000000000001',v_plan_id,
      '59000000-0000-4000-8000-000000000009',
      '56000000-0000-4000-8000-000000000006',
      'revision',4,'ayah',current_date
    );
  exception when unique_violation then
    v_error := sqlerrm;
  end;
  if v_error is null then raise exception 'Reusing a plan UUID with different immutable fields must fail'; end if;
  select count(*) into v_count from quran_academy.learning_plan_days
  where plan_id=v_plan_id and academy_id='51000000-0000-4000-8000-000000000001';
  if v_count <> 7 then raise exception 'Mismatched retry must not mutate the existing seven days'; end if;
end;
$$;
reset role;

-- A teacher without an active assignment to this student cannot create a plan.
set local role authenticated;
select set_config('request.jwt.claim.sub','6e000000-0000-4000-8000-000000000014',true);
do $$
declare
  v_error text;
begin
  begin
    perform quran_academy.create_student_learning_plan_with_days(
      '51000000-0000-4000-8000-000000000001',
      '84000000-0000-4000-8000-000000000086',
      '7c000000-0000-4000-8000-000000000028',
      '71000000-0000-4000-8000-000000000017',
      'memorization',1,'ayah',current_date
    );
  exception when insufficient_privilege then
    v_error := sqlerrm;
  end;
  if v_error is null then raise exception 'Unassigned teacher must not create a student learning plan'; end if;
end;
$$;
reset role;

rollback;
