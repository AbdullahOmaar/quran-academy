begin;

alter table quran_academy.memorization_contests
  add column if not exists cancel_reason text,
  add column if not exists completed_at timestamptz,
  add column if not exists completed_by uuid references quran_academy.profiles(id),
  add column if not exists cancelled_at timestamptz,
  add column if not exists cancelled_by uuid references quran_academy.profiles(id);

alter table quran_academy.memorization_contests
  drop constraint if exists memorization_contests_cancel_reason_check;
alter table quran_academy.memorization_contests
  add constraint memorization_contests_cancel_reason_check
  check (cancel_reason is null or length(btrim(cancel_reason)) between 5 and 500);

alter table quran_academy.memorization_contest_entries
  drop constraint if exists memorization_contest_entries_score_check;
alter table quran_academy.memorization_contest_entries
  add constraint memorization_contest_entries_score_check
  check (score is null or score between 0 and 100);

-- Lifecycle mutations and participation are server-validated; clients retain read and explicit-create access only.
drop policy if exists contest_admin_write on quran_academy.memorization_contests;
create policy contest_admin_insert
  on quran_academy.memorization_contests for insert to authenticated
  with check (
    private.is_academy_admin(academy_id)
    and created_by = auth.uid()
  );

drop policy if exists contest_member_read on quran_academy.memorization_contests;
create policy contest_member_read
  on quran_academy.memorization_contests for select to authenticated
  using (
    exists (
      select 1
      from quran_academy.academy_memberships m
      where m.academy_id = memorization_contests.academy_id
        and m.user_id = auth.uid()
        and m.is_active
    )
    and (
      status = 'published'
      or private.is_academy_admin(academy_id)
      or exists (
        select 1
        from quran_academy.memorization_contest_entries e
        join quran_academy.students s
          on s.academy_id = e.academy_id and s.id = e.student_id
        join quran_academy.academy_memberships m
          on m.academy_id = s.academy_id and m.id = s.membership_id
        where e.academy_id = memorization_contests.academy_id
          and e.contest_id = memorization_contests.id
          and s.is_active
          and m.user_id = auth.uid()
          and m.is_active
      )
    )
  );

drop policy if exists contest_entry_student_insert on quran_academy.memorization_contest_entries;
drop policy if exists contest_entry_staff_update on quran_academy.memorization_contest_entries;

revoke insert, update, delete on quran_academy.memorization_contests from anon, authenticated;
grant select, insert on quran_academy.memorization_contests to authenticated;
revoke select, insert, update, delete on quran_academy.memorization_contest_entries from public, anon, authenticated;
grant select (id, academy_id, contest_id, student_id, score, reviewed_at, created_at)
  on quran_academy.memorization_contest_entries to authenticated;

create or replace view quran_academy.memorization_contest_entries_safe
with (security_barrier = true, security_invoker = false) as
select
  e.id,
  e.academy_id,
  e.contest_id,
  e.student_id,
  e.score,
  case
    when private.is_academy_admin(e.academy_id)
      or private.is_teacher_assigned(e.academy_id, e.student_id)
    then e.teacher_note
    else null
  end as teacher_note,
  e.reviewed_at,
  e.created_at
from quran_academy.memorization_contest_entries e
where private.is_academy_admin(e.academy_id)
   or private.is_teacher_assigned(e.academy_id, e.student_id)
   or private.is_student_self(e.academy_id, e.student_id);

revoke all on quran_academy.memorization_contest_entries_safe from public, anon;
grant select on quran_academy.memorization_contest_entries_safe to authenticated;

create or replace function quran_academy.set_memorization_contest_status(
  p_contest_id uuid,
  p_status text,
  p_cancel_reason text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $contest_transition$
declare
  v_contest quran_academy.memorization_contests%rowtype;
  v_actor uuid := auth.uid();
begin
  if v_actor is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  select * into v_contest
  from quran_academy.memorization_contests c
  where c.id = p_contest_id
  for update;
  if not found then
    raise exception 'Contest not found' using errcode = 'P0002';
  end if;
  if not private.is_academy_admin(v_contest.academy_id) then
    raise exception 'Academy administrator access required' using errcode = '42501';
  end if;

  if p_status = 'published' then
    if v_contest.status <> 'draft' then
      raise exception 'Only a draft contest can be published' using errcode = '22023';
    end if;
    if v_contest.ends_at <= statement_timestamp() then
      raise exception 'An expired contest cannot be published' using errcode = '22023';
    end if;
    update quran_academy.memorization_contests
      set status = 'published', updated_at = statement_timestamp()
      where id = p_contest_id and academy_id = v_contest.academy_id;

  elsif p_status = 'completed' then
    if v_contest.status <> 'published' then
      raise exception 'Only a published contest can be completed' using errcode = '22023';
    end if;
    if v_contest.ends_at > statement_timestamp() then
      raise exception 'Contest completion is available after the entry window ends' using errcode = '22023';
    end if;
    if exists (
      select 1 from quran_academy.memorization_contest_entries e
      where e.academy_id = v_contest.academy_id
        and e.contest_id = p_contest_id
        and (e.score is null or e.reviewed_at is null)
    ) then
      raise exception 'All contest entries must be reviewed before completion' using errcode = '22023';
    end if;
    update quran_academy.memorization_contests
      set status = 'completed',
          completed_at = statement_timestamp(),
          completed_by = v_actor,
          updated_at = statement_timestamp()
      where id = p_contest_id and academy_id = v_contest.academy_id;

  elsif p_status = 'cancelled' then
    if v_contest.status not in ('draft','published') then
      raise exception 'Completed or cancelled contests are terminal' using errcode = '22023';
    end if;
    if exists (
      select 1 from quran_academy.memorization_contest_entries e
      where e.academy_id = v_contest.academy_id and e.contest_id = p_contest_id
    ) then
      raise exception 'A contest with entries cannot be cancelled; review and complete it instead' using errcode = '22023';
    end if;
    if nullif(btrim(p_cancel_reason), '') is null
       or length(btrim(p_cancel_reason)) < 5
       or length(btrim(p_cancel_reason)) > 500 then
      raise exception 'Cancellation reason must contain 5 to 500 characters' using errcode = '22023';
    end if;
    update quran_academy.memorization_contests
      set status = 'cancelled',
          cancel_reason = btrim(p_cancel_reason),
          cancelled_at = statement_timestamp(),
          cancelled_by = v_actor,
          updated_at = statement_timestamp()
      where id = p_contest_id and academy_id = v_contest.academy_id;

  else
    raise exception 'Unsupported contest transition' using errcode = '22023';
  end if;

  return p_contest_id;
end;
$contest_transition$;

create or replace function quran_academy.join_memorization_contest(p_contest_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $contest_join$
declare
  v_contest quran_academy.memorization_contests%rowtype;
  v_student_id uuid;
  v_entry_id uuid;
  v_actor uuid := auth.uid();
begin
  if v_actor is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  select * into v_contest
  from quran_academy.memorization_contests c
  where c.id = p_contest_id
  for update;
  if not found then
    raise exception 'Contest not found' using errcode = 'P0002';
  end if;

  if v_contest.status <> 'published'
     or statement_timestamp() < v_contest.starts_at
     or statement_timestamp() >= v_contest.ends_at then
    raise exception 'Contest is not accepting entries at this time' using errcode = '22023';
  end if;

  select s.id into v_student_id
  from quran_academy.students s
  join quran_academy.academy_memberships m
    on m.academy_id = s.academy_id and m.id = s.membership_id
  where s.academy_id = v_contest.academy_id
    and m.user_id = v_actor
    and m.role = 'student'
    and m.is_active
    and s.is_active
  limit 1;

  if v_student_id is null then
    raise exception 'An active student membership is required to join a contest' using errcode = '42501';
  end if;

  insert into quran_academy.memorization_contest_entries(academy_id,contest_id,student_id)
  values (v_contest.academy_id,p_contest_id,v_student_id)
  on conflict (academy_id,contest_id,student_id) do nothing
  returning id into v_entry_id;

  if v_entry_id is null then
    select e.id into v_entry_id
    from quran_academy.memorization_contest_entries e
    where e.academy_id = v_contest.academy_id
      and e.contest_id = p_contest_id
      and e.student_id = v_student_id;
  end if;

  return v_entry_id;
end;
$contest_join$;

create or replace function quran_academy.review_memorization_contest_entry(
  p_entry_id uuid,
  p_score numeric,
  p_teacher_note text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $contest_review$
declare
  v_entry quran_academy.memorization_contest_entries%rowtype;
  v_contest quran_academy.memorization_contests%rowtype;
  v_actor uuid := auth.uid();
begin
  if v_actor is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if p_score is null or p_score < 0 or p_score > 100 then
    raise exception 'Contest score must be between 0 and 100' using errcode = '22023';
  end if;
  if length(coalesce(p_teacher_note,'')) > 1000 then
    raise exception 'Teacher note cannot exceed 1000 characters' using errcode = '22023';
  end if;

  select * into v_entry
  from quran_academy.memorization_contest_entries e
  where e.id = p_entry_id
  limit 1;
  if not found then
    raise exception 'Contest entry not found' using errcode = 'P0002';
  end if;

  select * into v_contest
  from quran_academy.memorization_contests c
  where c.id = v_entry.contest_id
    and c.academy_id = v_entry.academy_id
  for update;
  if not found then
    raise exception 'Contest not found' using errcode = 'P0002';
  end if;
  select * into v_entry
  from quran_academy.memorization_contest_entries e
  where e.id = p_entry_id
  for update;

  if v_contest.status <> 'published'
     or v_contest.ends_at > statement_timestamp() then
    raise exception 'Contest entries can be reviewed only after the entry window closes and before completion' using errcode = '22023';
  end if;
  if v_entry.score is not null or v_entry.reviewed_at is not null then
    raise exception 'Contest entry has already been reviewed' using errcode = '22023';
  end if;
  if not private.is_academy_admin(v_entry.academy_id) and not exists (
    select 1
    from quran_academy.teachers t
    join quran_academy.academy_memberships m
      on m.academy_id = t.academy_id and m.id = t.membership_id
    where t.academy_id = v_entry.academy_id
      and m.user_id = v_actor
      and m.role = 'teacher'
      and m.is_active
      and t.is_active
      and private.is_teacher_assigned(v_entry.academy_id,v_entry.student_id)
  ) then
    raise exception 'Only an academy admin or the currently assigned teacher can review this entry' using errcode = '42501';
  end if;

  update quran_academy.memorization_contest_entries
    set score = p_score,
        teacher_note = nullif(btrim(p_teacher_note),''),
        reviewed_by = v_actor,
        reviewed_at = statement_timestamp()
    where id = p_entry_id
      and academy_id = v_entry.academy_id;

  return p_entry_id;
end;
$contest_review$;

revoke all on function quran_academy.set_memorization_contest_status(uuid,text,text) from public, anon;
revoke all on function quran_academy.join_memorization_contest(uuid) from public, anon;
revoke all on function quran_academy.review_memorization_contest_entry(uuid,numeric,text) from public, anon;
grant execute on function quran_academy.set_memorization_contest_status(uuid,text,text) to authenticated;
grant execute on function quran_academy.join_memorization_contest(uuid) to authenticated;
grant execute on function quran_academy.review_memorization_contest_entry(uuid,numeric,text) to authenticated;

commit;
