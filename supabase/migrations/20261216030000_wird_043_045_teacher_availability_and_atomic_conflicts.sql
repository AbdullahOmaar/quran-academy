
-- WIRD-043..045: persisted teacher availability, time-zone and recurrence foundations.
alter table quran_academy.teachers
  add column if not exists timezone text;

alter table quran_academy.sessions
  add column if not exists schedule_occurrence_id uuid,
  add column if not exists occurrence_local_date date;

create table if not exists quran_academy.teacher_availability (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references quran_academy.academies(id) on delete cascade,
  teacher_id uuid not null,
  weekday smallint not null check (weekday between 0 and 6),
  starts_local time not null,
  ends_local time not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (academy_id,teacher_id) references quran_academy.teachers(academy_id,id) on delete cascade,
  check (ends_local > starts_local),
  unique (academy_id,teacher_id,weekday,starts_local,ends_local)
);

create table if not exists quran_academy.session_series (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references quran_academy.academies(id) on delete cascade,
  teacher_id uuid not null,
  halaqa_id uuid,
  title text not null check (length(btrim(title)) between 1 and 160),
  timezone text not null,
  weekdays smallint[] not null check (
    cardinality(weekdays) between 1 and 7
    and weekdays <@ array[0,1,2,3,4,5,6]::smallint[]
  ),
  local_start_time time not null,
  duration_minutes smallint not null check (duration_minutes between 15 and 180),
  starts_on date not null,
  ends_on date not null,
  is_active boolean not null default true,
  created_by uuid not null references quran_academy.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (academy_id,teacher_id) references quran_academy.teachers(academy_id,id),
  foreign key (academy_id,halaqa_id) references quran_academy.halaqat(academy_id,id),
  check (ends_on >= starts_on),
  check (timezone <> '')
);

create index if not exists teacher_availability_lookup
  on quran_academy.teacher_availability(academy_id,teacher_id,weekday)
  where is_active;
create index if not exists session_series_lookup
  on quran_academy.session_series(academy_id,teacher_id,starts_on,ends_on)
  where is_active;
create unique index if not exists sessions_occurrence_student_unique
  on quran_academy.sessions(academy_id,schedule_occurrence_id,student_id)
  where schedule_occurrence_id is not null;
create index if not exists sessions_schedule_overlap_lookup
  on quran_academy.sessions(academy_id,teacher_id,starts_at,ends_at)
  where status <> 'cancelled';

alter table quran_academy.teacher_availability enable row level security;
alter table quran_academy.session_series enable row level security;

drop policy if exists "members read teacher availability" on quran_academy.teacher_availability;
create policy "members read teacher availability"
  on quran_academy.teacher_availability for select to authenticated
  using (private.is_academy_member(academy_id));

drop policy if exists "teacher or admin manage own availability" on quran_academy.teacher_availability;
create policy "teacher or admin manage own availability"
  on quran_academy.teacher_availability for all to authenticated
  using (
    private.is_academy_admin(academy_id)
    or exists (
      select 1
      from quran_academy.teachers t
      join quran_academy.academy_memberships m
        on m.academy_id=t.academy_id and m.id=t.membership_id
      where t.academy_id=teacher_availability.academy_id
        and t.id=teacher_availability.teacher_id
        and m.user_id=(select auth.uid())
        and m.is_active
    )
  )
  with check (
    private.is_academy_admin(academy_id)
    or exists (
      select 1
      from quran_academy.teachers t
      join quran_academy.academy_memberships m
        on m.academy_id=t.academy_id and m.id=t.membership_id
      where t.academy_id=teacher_availability.academy_id
        and t.id=teacher_availability.teacher_id
        and m.user_id=(select auth.uid())
        and m.is_active
    )
  );

drop policy if exists "members read session series" on quran_academy.session_series;
create policy "members read session series"
  on quran_academy.session_series for select to authenticated
  using (private.is_academy_member(academy_id));

drop policy if exists "admins manage session series" on quran_academy.session_series;
create policy "admins manage session series"
  on quran_academy.session_series for all to authenticated
  using (private.is_academy_admin(academy_id))
  with check (private.is_academy_admin(academy_id));

create or replace function private.enforce_wird_session_schedule_rules()
returns trigger
language plpgsql
set search_path=''
as $$
declare
  v_timezone text;
  v_start_local timestamp;
  v_end_local timestamp;
  v_weekday smallint;
  v_has_availability boolean;
  v_is_available boolean;
begin
  -- Group sessions are stored as one row per student. Reuse one occurrence id
  -- for rows in the same halaqa/time slot so that the teacher can teach the group.
  if new.schedule_occurrence_id is null and new.halaqa_id is not null then
    select s.schedule_occurrence_id into new.schedule_occurrence_id
    from quran_academy.sessions s
    where s.academy_id=new.academy_id
      and s.halaqa_id=new.halaqa_id
      and s.starts_at=new.starts_at
      and s.ends_at=new.ends_at
      and s.status <> 'cancelled'
      and s.id is distinct from new.id
      and s.schedule_occurrence_id is not null
    order by s.created_at
    limit 1;
    if new.schedule_occurrence_id is null then
      new.schedule_occurrence_id := gen_random_uuid();
    end if;
  end if;

  -- Stable lock ordering serializes simultaneous writes for the same teacher/student.
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(new.academy_id::text || ':teacher:' || new.teacher_id::text, 0)
  );
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(new.academy_id::text || ':student:' || new.student_id::text, 0)
  );

  select coalesce(nullif(t.timezone,''), a.timezone, 'Africa/Cairo')
    into v_timezone
  from quran_academy.teachers t
  join quran_academy.academies a on a.id=t.academy_id
  where t.academy_id=new.academy_id and t.id=new.teacher_id;

  if v_timezone is null or not exists (
    select 1 from pg_catalog.pg_timezone_names z where z.name=v_timezone
  ) then
    raise exception using errcode='22023', message='Teacher timezone is invalid';
  end if;

  if new.starts_at is null or new.ends_at is null or new.ends_at <= new.starts_at then
    raise exception using errcode='22007', message='Session time range is invalid';
  end if;

  v_start_local := new.starts_at at time zone v_timezone;
  v_end_local := new.ends_at at time zone v_timezone;
  v_weekday := extract(dow from v_start_local)::smallint;

  select exists (
    select 1 from quran_academy.teacher_availability av
    where av.academy_id=new.academy_id and av.teacher_id=new.teacher_id and av.is_active
  ) into v_has_availability;

  if v_has_availability then
    select exists (
      select 1
      from quran_academy.teacher_availability av
      where av.academy_id=new.academy_id
        and av.teacher_id=new.teacher_id
        and av.is_active
        and av.weekday=v_weekday
        and v_start_local::date=v_end_local::date
        and v_start_local::time >= av.starts_local
        and v_end_local::time <= av.ends_local
    ) into v_is_available;

    if not v_is_available then
      raise exception using errcode='23P01', message='Session is outside teacher availability';
    end if;
  end if;

  if exists (
    select 1
    from quran_academy.sessions s
    where s.academy_id=new.academy_id
      and s.id is distinct from new.id
      and s.status <> 'cancelled'
      and s.starts_at < new.ends_at
      and s.ends_at > new.starts_at
      and (
        s.teacher_id=new.teacher_id
        or s.student_id=new.student_id
      )
      and (
        new.schedule_occurrence_id is null
        or s.schedule_occurrence_id is distinct from new.schedule_occurrence_id
      )
  ) then
    raise exception using errcode='23P01', message='Session conflicts with another teacher or student session';
  end if;

  return new;
end;
$$;

drop trigger if exists enforce_wird_session_schedule_rules on quran_academy.sessions;
create trigger enforce_wird_session_schedule_rules
before insert or update of academy_id,teacher_id,student_id,starts_at,ends_at,status,schedule_occurrence_id
on quran_academy.sessions
for each row execute function private.enforce_wird_session_schedule_rules();

grant select,insert,update,delete on quran_academy.teacher_availability to authenticated;
grant select,insert,update,delete on quran_academy.session_series to authenticated;
