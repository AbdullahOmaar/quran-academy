begin;

-- WIRD-084: create the plan and its initial seven days in one RLS-respecting transaction.
create or replace function quran_academy.create_student_learning_plan_with_days(
  p_academy_id uuid,
  p_plan_id uuid,
  p_student_id uuid,
  p_teacher_id uuid,
  p_learning_path text,
  p_daily_target_amount numeric,
  p_daily_target_unit text,
  p_starts_on date
) returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_existing record;
  v_day_count integer;
begin
  if v_actor is null then
    raise exception 'Authentication is required to create a learning plan' using errcode = '28000';
  end if;
  if p_academy_id is null or p_plan_id is null or p_student_id is null
     or p_teacher_id is null or p_starts_on is null then
    raise exception 'Learning plan identity and start date are required' using errcode = '22004';
  end if;
  if p_learning_path not in ('memorization','revision','recitation') then
    raise exception 'Invalid learning path' using errcode = '22023';
  end if;
  if p_daily_target_amount is null or p_daily_target_amount <= 0 then
    raise exception 'Daily target must be positive' using errcode = '22023';
  end if;
  if p_daily_target_unit not in ('ayah','page','juz','minute') then
    raise exception 'Invalid daily target unit' using errcode = '22023';
  end if;

  insert into quran_academy.student_learning_plans(
    id,academy_id,student_id,teacher_id,learning_path,daily_target_amount,
    daily_target_unit,starts_on,created_by
  ) values (
    p_plan_id,p_academy_id,p_student_id,p_teacher_id,p_learning_path,
    p_daily_target_amount,p_daily_target_unit,p_starts_on,v_actor
  )
  on conflict (id) do nothing;

  -- The client UUID is the retry key. Reuse is accepted only for the same
  -- immutable plan identity; it never changes ownership or plan parameters.
  select academy_id,student_id,teacher_id,learning_path,daily_target_amount,
         daily_target_unit,starts_on,created_by
    into v_existing
  from quran_academy.student_learning_plans
  where academy_id=p_academy_id and id=p_plan_id;

  if not found
     or v_existing.student_id is distinct from p_student_id
     or v_existing.teacher_id is distinct from p_teacher_id
     or v_existing.learning_path is distinct from p_learning_path
     or v_existing.daily_target_amount is distinct from p_daily_target_amount
     or v_existing.daily_target_unit is distinct from p_daily_target_unit
     or v_existing.starts_on is distinct from p_starts_on
     or v_existing.created_by is distinct from v_actor then
    raise exception 'Plan request ID is already bound to a different or unauthorized plan' using errcode = '23505';
  end if;

  insert into quran_academy.learning_plan_days(
    academy_id,plan_id,plan_date,planned_amount,completed_amount,status,
    rescheduled_to,learner_note,updated_by
  )
  select p_academy_id,p_plan_id,p_starts_on + day_offset,
         p_daily_target_amount,0,'planned',null,null,v_actor
  from generate_series(0,6) as days(day_offset)
  on conflict (academy_id,plan_id,plan_date) do nothing;

  select count(*) into v_day_count
  from quran_academy.learning_plan_days
  where academy_id=p_academy_id and plan_id=p_plan_id
    and plan_date >= p_starts_on and plan_date < p_starts_on + 7;

  if v_day_count <> 7 or exists (
    select 1
    from quran_academy.learning_plan_days
    where academy_id=p_academy_id and plan_id=p_plan_id
      and plan_date >= p_starts_on and plan_date < p_starts_on + 7
      and planned_amount is distinct from p_daily_target_amount
  ) then
    raise exception 'Learning plan must contain exactly seven matching initial days' using errcode = '23514';
  end if;

  return p_plan_id;
end;
$$;

revoke all on function quran_academy.create_student_learning_plan_with_days(uuid,uuid,uuid,uuid,text,numeric,text,date) from public, anon;
grant execute on function quran_academy.create_student_learning_plan_with_days(uuid,uuid,uuid,uuid,text,numeric,text,date) to authenticated;

commit;
