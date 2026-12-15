-- Owner-requested public handles, academy plans and package credit lifecycle.
alter table quran_academy.plans
  add column if not exists description text not null default '',
  add column if not exists duration_days integer check (duration_days is null or duration_days > 0),
  add column if not exists services jsonb not null default '[]'::jsonb check (jsonb_typeof(services) = 'array'),
  add column if not exists features jsonb not null default '[]'::jsonb check (jsonb_typeof(features) = 'array'),
  add column if not exists sort_order integer not null default 0,
  add column if not exists updated_at timestamptz not null default now();

alter table quran_academy.subscriptions
  add column if not exists assigned_by uuid references quran_academy.profiles(id),
  add column if not exists updated_at timestamptz not null default now();

alter table quran_academy.session_credits
  add column if not exists subscription_id uuid;

alter table quran_academy.session_credits
  add constraint session_credits_subscription_fk
  foreign key (academy_id, subscription_id)
  references quran_academy.subscriptions(academy_id, id);

create index if not exists plans_public_order_idx
  on quran_academy.plans (academy_id, is_active, sort_order, created_at);

create index if not exists subscriptions_student_active_idx
  on quran_academy.subscriptions (academy_id, student_id, status, starts_on, ends_on);

create unique index if not exists session_credits_package_consumption_once
  on quran_academy.session_credits (academy_id, session_id)
  where reason = 'package_session_consumption' and session_id is not null;

create table if not exists quran_academy.academy_usernames (
  academy_id uuid not null,
  user_id uuid not null,
  username text not null check (username ~ '^[a-z0-9_]{3,24}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (academy_id, user_id),
  unique (username),
  foreign key (academy_id, user_id)
    references quran_academy.academy_memberships(academy_id, user_id)
    on delete cascade
);

alter table quran_academy.academy_usernames enable row level security;
create policy "academy members read handles"
  on quran_academy.academy_usernames for select to authenticated
  using (private.is_academy_member(academy_id));
revoke all on quran_academy.academy_usernames from anon, public;
grant select on quran_academy.academy_usernames to authenticated;
grant insert, update on quran_academy.academy_usernames to authenticated;

create or replace function private.ensure_academy_username()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into quran_academy.academy_usernames (academy_id, user_id, username)
  values (
    new.academy_id,
    new.user_id,
    'wird_' || substr(replace(new.user_id::text, '-', ''), 1, 10)
  )
  on conflict (academy_id, user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists ensure_academy_username_after_membership on quran_academy.academy_memberships;
create trigger ensure_academy_username_after_membership
  after insert on quran_academy.academy_memberships
  for each row execute function private.ensure_academy_username();

insert into quran_academy.academy_usernames (academy_id, user_id, username)
select m.academy_id, m.user_id,
       'wird_' || substr(replace(m.user_id::text, '-', ''), 1, 10)
from quran_academy.academy_memberships m
on conflict (academy_id, user_id) do nothing;

create or replace function quran_academy.get_academy_username(
  p_academy_id uuid,
  p_user_id uuid default auth.uid()
)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select u.username
  from quran_academy.academy_usernames u
  where u.academy_id = p_academy_id
    and u.user_id = p_user_id
    and private.is_academy_member(p_academy_id)
  limit 1;
$$;

create or replace function quran_academy.admin_set_academy_username(
  p_academy_id uuid,
  p_user_id uuid,
  p_username text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_username text := lower(trim(coalesce(p_username, '')));
begin
  if not private.is_academy_admin(p_academy_id) then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;
  if v_username !~ '^[a-z0-9_]{3,24}$' then
    raise exception 'Username must be 3-24 characters (letters, numbers, underscore)' using errcode = '22023';
  end if;
  if not exists (
    select 1 from quran_academy.academy_memberships m
    where m.academy_id = p_academy_id and m.user_id = p_user_id and m.is_active
  ) then
    raise exception 'Target user is not an active academy member' using errcode = '22023';
  end if;
  insert into quran_academy.academy_usernames (academy_id, user_id, username)
  values (p_academy_id, p_user_id, v_username)
  on conflict (academy_id, user_id)
  do update set username = excluded.username, updated_at = now();
  return v_username;
end;
$$;

create or replace function quran_academy.public_list_academy_plans(p_academy_id uuid)
returns table (
  id uuid,
  name text,
  description text,
  price numeric,
  currency char(3),
  billing_mode text,
  sessions_included integer,
  duration_days integer,
  services jsonb,
  features jsonb,
  sort_order integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.name, p.description, p.price, p.currency, p.billing_mode,
         p.sessions_included, p.duration_days, p.services, p.features, p.sort_order
  from quran_academy.plans p
  where p.academy_id = p_academy_id and p.is_active
  order by p.sort_order, p.created_at;
$$;

create or replace function quran_academy.admin_assign_student_plan(
  p_academy_id uuid,
  p_student_id uuid,
  p_plan_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_plan quran_academy.plans%rowtype;
  v_subscription_id uuid;
  v_actor uuid := auth.uid();
begin
  if not private.is_academy_admin(p_academy_id) then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;
  select * into v_plan
  from quran_academy.plans p
  where p.academy_id = p_academy_id and p.id = p_plan_id and p.is_active;
  if not found then
    raise exception 'Active plan not found' using errcode = 'P0002';
  end if;
  if not exists (
    select 1 from quran_academy.students s
    join quran_academy.academy_memberships m
      on m.academy_id = s.academy_id and m.id = s.membership_id
    where s.academy_id = p_academy_id and s.id = p_student_id
      and s.is_active and m.is_active
  ) then
    raise exception 'Active student not found' using errcode = 'P0002';
  end if;
  update quran_academy.subscriptions
  set status = 'cancelled', updated_at = now()
  where academy_id = p_academy_id and student_id = p_student_id and status = 'active';
  insert into quran_academy.subscriptions (
    academy_id, student_id, plan_id, starts_on, ends_on, status, assigned_by
  ) values (
    p_academy_id, p_student_id, p_plan_id, current_date,
    case when v_plan.duration_days is null then null
         else current_date + greatest(v_plan.duration_days - 1, 0) end,
    'active', v_actor
  ) returning id into v_subscription_id;

  if v_plan.sessions_included is not null then
    insert into quran_academy.session_credits (
      academy_id, student_id, subscription_id, credit_delta, reason, created_by
    ) values (
      p_academy_id, p_student_id, v_subscription_id,
      v_plan.sessions_included, 'package_allocation', v_actor
    );
  end if;
  return v_subscription_id;
end;
$$;

create or replace function private.consume_package_credit_after_session()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_subscription_id uuid;
  v_balance integer;
  v_sessions_total integer;
begin
  if new.status::text <> 'completed' or old.status::text = 'completed' then
    return new;
  end if;

  if exists (
    select 1 from quran_academy.session_credits c
    where c.academy_id = new.academy_id
      and c.session_id = new.id
      and c.reason = 'package_session_consumption'
  ) then
    return new;
  end if;

  select s.id, p.sessions_included into v_subscription_id, v_sessions_total
  from quran_academy.subscriptions s
  join quran_academy.plans p
    on p.academy_id = s.academy_id and p.id = s.plan_id
  where s.academy_id = new.academy_id
    and s.student_id = new.student_id
    and s.status = 'active'
    and s.starts_on <= current_date
    and (s.ends_on is null or s.ends_on >= current_date)
  order by s.created_at desc
  limit 1
  for update of s;

  if v_subscription_id is null or v_sessions_total is null then
    return new;
  end if;

  select coalesce(sum(c.credit_delta), 0)::integer into v_balance
  from quran_academy.session_credits c
  where c.academy_id = new.academy_id
    and c.subscription_id = v_subscription_id;

  if v_balance <= 0 then
    raise exception 'The student package has no remaining sessions' using errcode = 'P0001';
  end if;

  insert into quran_academy.session_credits (
    academy_id, student_id, session_id, subscription_id,
    credit_delta, reason, created_by
  ) values (
    new.academy_id, new.student_id, new.id, v_subscription_id,
    -1, 'package_session_consumption', new.created_by
  );
  return new;
end;
$$;

drop trigger if exists consume_package_credit_on_session_complete on quran_academy.sessions;
create trigger consume_package_credit_on_session_complete
  after update of status on quran_academy.sessions
  for each row execute function private.consume_package_credit_after_session();

revoke all on function quran_academy.get_academy_username(uuid, uuid) from public;
revoke all on function quran_academy.admin_set_academy_username(uuid, uuid, text) from public;
revoke all on function quran_academy.public_list_academy_plans(uuid) from public;
revoke all on function quran_academy.admin_assign_student_plan(uuid, uuid, uuid) from public;
grant execute on function quran_academy.get_academy_username(uuid, uuid) to authenticated;
grant execute on function quran_academy.admin_set_academy_username(uuid, uuid, text) to authenticated;
grant execute on function quran_academy.public_list_academy_plans(uuid) to anon, authenticated;
grant execute on function quran_academy.admin_assign_student_plan(uuid, uuid, uuid) to authenticated;


create or replace function quran_academy.academy_student_package_summary(p_academy_id uuid)
returns table (
  subscription_id uuid,
  plan_name text,
  sessions_total integer,
  sessions_remaining integer,
  ends_on date
)
language sql
stable
security definer
set search_path = ''
as $$
  select sub.id, p.name, p.sessions_included,
         case when p.sessions_included is null then null
              else coalesce(sum(c.credit_delta), 0)::integer end,
         sub.ends_on
  from quran_academy.academy_memberships m
  join quran_academy.students st
    on st.academy_id = m.academy_id and st.membership_id = m.id
  join quran_academy.subscriptions sub
    on sub.academy_id = st.academy_id and sub.student_id = st.id
  join quran_academy.plans p
    on p.academy_id = sub.academy_id and p.id = sub.plan_id
  left join quran_academy.session_credits c
    on c.academy_id = sub.academy_id and c.subscription_id = sub.id
  where m.academy_id = p_academy_id
    and m.user_id = (select auth.uid())
    and m.is_active
    and sub.status = 'active'
    and sub.starts_on <= current_date
    and (sub.ends_on is null or sub.ends_on >= current_date)
  group by sub.id, p.name, p.sessions_included, sub.ends_on, sub.created_at
  order by sub.created_at desc
  limit 1;
$$;

revoke all on function quran_academy.academy_student_package_summary(uuid) from public;
grant execute on function quran_academy.academy_student_package_summary(uuid) to authenticated;


create or replace function quran_academy.get_academy_person_username(
  p_academy_id uuid,
  p_person_id uuid,
  p_role text
)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare v_user_id uuid;
begin
  if not private.is_academy_member(p_academy_id) then
    raise exception 'Academy membership required' using errcode = '42501';
  end if;
  if p_role = 'student' then
    select m.user_id into v_user_id
    from quran_academy.students s
    join quran_academy.academy_memberships m
      on m.academy_id = s.academy_id and m.id = s.membership_id
    where s.academy_id = p_academy_id and s.id = p_person_id;
  elsif p_role = 'teacher' then
    select m.user_id into v_user_id
    from quran_academy.teachers t
    join quran_academy.academy_memberships m
      on m.academy_id = t.academy_id and m.id = t.membership_id
    where t.academy_id = p_academy_id and t.id = p_person_id;
  elsif p_role = 'admin' then
    select m.user_id into v_user_id
    from quran_academy.academy_memberships m
    where m.academy_id = p_academy_id and m.user_id = p_person_id and m.role in ('admin','owner');
  else
    raise exception 'Unsupported member role' using errcode = '22023';
  end if;
  return (select u.username from quran_academy.academy_usernames u
          where u.academy_id = p_academy_id and u.user_id = v_user_id);
end;
$$;

create or replace function quran_academy.admin_set_academy_person_username(
  p_academy_id uuid,
  p_person_id uuid,
  p_role text,
  p_username text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare v_user_id uuid;
begin
  if not private.is_academy_admin(p_academy_id) then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;
  if p_role = 'student' then
    select m.user_id into v_user_id
    from quran_academy.students s
    join quran_academy.academy_memberships m
      on m.academy_id = s.academy_id and m.id = s.membership_id
    where s.academy_id = p_academy_id and s.id = p_person_id and s.is_active and m.is_active;
  elsif p_role = 'teacher' then
    select m.user_id into v_user_id
    from quran_academy.teachers t
    join quran_academy.academy_memberships m
      on m.academy_id = t.academy_id and m.id = t.membership_id
    where t.academy_id = p_academy_id and t.id = p_person_id and t.is_active and m.is_active;
  elsif p_role = 'admin' then
    select m.user_id into v_user_id
    from quran_academy.academy_memberships m
    where m.academy_id = p_academy_id and m.user_id = p_person_id and m.role in ('admin','owner') and m.is_active;
  else
    raise exception 'Unsupported member role' using errcode = '22023';
  end if;
  if v_user_id is null then
    raise exception 'Active academy person not found' using errcode = 'P0002';
  end if;
  return quran_academy.admin_set_academy_username(p_academy_id, v_user_id, p_username);
end;
$$;

revoke all on function quran_academy.get_academy_person_username(uuid, uuid, text) from public;
revoke all on function quran_academy.admin_set_academy_person_username(uuid, uuid, text, text) from public;
grant execute on function quran_academy.get_academy_person_username(uuid, uuid, text) to authenticated;
grant execute on function quran_academy.admin_set_academy_person_username(uuid, uuid, text, text) to authenticated;


-- Exposed quran_academy RPCs execute as the caller; only private trigger helpers bypass RLS.
alter function quran_academy.get_academy_username(uuid, uuid) security invoker;
alter function quran_academy.admin_set_academy_username(uuid, uuid, text) security invoker;
alter function quran_academy.public_list_academy_plans(uuid) security invoker;
alter function quran_academy.admin_assign_student_plan(uuid, uuid, uuid) security invoker;
alter function quran_academy.academy_student_package_summary(uuid) security invoker;
alter function quran_academy.get_academy_person_username(uuid, uuid, text) security invoker;
alter function quran_academy.admin_set_academy_person_username(uuid, uuid, text, text) security invoker;

create policy "academy admins manage handles"
  on quran_academy.academy_usernames for all to authenticated
  using (private.is_academy_admin(academy_id))
  with check (private.is_academy_admin(academy_id));

create policy "public reads active academy plans"
  on quran_academy.plans for select to anon
  using (is_active);
grant select on quran_academy.plans to anon;
