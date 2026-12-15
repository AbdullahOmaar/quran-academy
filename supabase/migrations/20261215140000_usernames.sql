-- Stable Instagram-style usernames for every academy account.
begin;

alter table quran_academy.profiles
  add column if not exists username text;

-- Existing accounts receive deterministic, non-identifying handles; admins can
-- replace them with memorable handles such as @mohamed afterwards.
update quran_academy.profiles
set username = 'user_' || substr(replace(id::text, '-', ''), 1, 12)
where username is null or btrim(username) = '';

alter table quran_academy.profiles
  alter column username set not null;

alter table quran_academy.profiles
  add constraint profiles_username_format
  check (username = lower(username) and username ~ '^[a-z0-9_]{3,30}$');

create unique index if not exists profiles_username_unique
  on quran_academy.profiles (lower(username));

create or replace function private.assign_default_profile_username()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.username is null or btrim(new.username) = '' then
    new.username := 'user_' || substr(replace(coalesce(new.id, gen_random_uuid())::text, '-', ''), 1, 12);
  end if;
  new.username := lower(trim(both '@' from btrim(new.username)));
  return new;
end;
$$;

drop trigger if exists profiles_assign_default_username on quran_academy.profiles;
create trigger profiles_assign_default_username
before insert on quran_academy.profiles
for each row execute function private.assign_default_profile_username();

create or replace function quran_academy.academy_admin_set_username(
  p_academy_id uuid,
  p_target_user_id uuid,
  p_username text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_username text;
begin
  if (select auth.uid()) is null then
    raise exception using errcode = '42501', message = 'authentication required';
  end if;
  if not private.is_academy_admin(p_academy_id) then
    raise exception using errcode = '42501', message = 'academy admin access required';
  end if;
  if not exists (
    select 1 from quran_academy.academy_memberships m
    where m.academy_id = p_academy_id
      and m.user_id = p_target_user_id
      and m.is_active
  ) then
    raise exception using errcode = '42501', message = 'target must be an active member of this academy';
  end if;

  v_username := lower(trim(both '@' from btrim(coalesce(p_username, ''))));
  if v_username !~ '^[a-z0-9_]{3,30}$' then
    raise exception using errcode = '22023', message = 'username must be 3-30 characters: lowercase letters, numbers, or underscores';
  end if;

  update quran_academy.profiles
  set username = v_username, updated_at = now()
  where id = p_target_user_id;

  if not found then
    raise exception using errcode = 'P0002', message = 'profile not found';
  end if;
  return v_username;
exception
  when unique_violation then
    raise exception using errcode = '23505', message = 'username is already taken';
end;
$$;

revoke all on function private.assign_default_profile_username() from public, anon, authenticated;
revoke all on function quran_academy.academy_admin_set_username(uuid,uuid,text) from public, anon;
grant execute on function quran_academy.academy_admin_set_username(uuid,uuid,text) to authenticated;

-- Keep the academy-scoped directory contract and expose only the public handle.
drop function if exists quran_academy.academy_visible_people(uuid);
create or replace function quran_academy.academy_visible_people(p_academy_id uuid)
returns table(person_id uuid,user_id uuid,role text,full_name text,is_active boolean,current_level text,bio text,username text)
language sql stable security definer set search_path=''
as $$
 select case when m.role='student' then s.id else t.id end,
        m.user_id,m.role::text,p.full_name,
        case when m.role='student' then s.is_active else t.is_active end,
        s.current_level,t.bio,p.username
 from quran_academy.academy_memberships m
 join quran_academy.profiles p on p.id=m.user_id
 left join quran_academy.students s on s.academy_id=m.academy_id and s.membership_id=m.id and m.role='student'
 left join quran_academy.teachers t on t.academy_id=m.academy_id and t.membership_id=m.id and m.role='teacher'
 where m.academy_id=p_academy_id and m.is_active and m.role in ('student','teacher')
   and (private.is_academy_admin(m.academy_id)
     or m.user_id=(select auth.uid())
     or (m.role='student' and private.is_teacher_assigned(m.academy_id,s.id))
     or (m.role='teacher' and exists(
       select 1 from quran_academy.sessions x
       where x.academy_id=m.academy_id and x.teacher_id=t.id
         and private.is_student_self(x.academy_id,x.student_id)
     )));
$$;
revoke all on function quran_academy.academy_visible_people(uuid) from public,anon;
grant execute on function quran_academy.academy_visible_people(uuid) to authenticated;

commit;
