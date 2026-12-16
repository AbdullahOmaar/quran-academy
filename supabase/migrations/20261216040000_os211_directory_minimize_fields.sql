-- OS-211: minimize the academy directory RPC to the fields the UI actually renders.
-- Preserve the public username handle; remove bio/current_level from the raw PostgREST response.
begin;

drop function quran_academy.academy_visible_people(uuid);

create function quran_academy.academy_visible_people(p_academy_id uuid)
returns table(person_id uuid,user_id uuid,role text,full_name text,is_active boolean,username text)
language sql stable security definer set search_path=''
as $$
 select case when m.role='student' then s.id else t.id end,
        m.user_id,m.role::text,p.full_name,
        case when m.role='student' then s.is_active else t.is_active end,
        p.username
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
