-- OS-211 production hot path: evaluate authenticated directory relationships once,
-- and index the exact session/enrollment pairs used by the visibility rules.
begin;

create index if not exists sessions_academy_student_teacher_lookup
  on quran_academy.sessions (academy_id, student_id, teacher_id);

create index if not exists sessions_academy_teacher_student_lookup
  on quran_academy.sessions (academy_id, teacher_id, student_id);

create index if not exists enrollments_academy_student_active_halaqa_lookup
  on quran_academy.enrollments (academy_id, student_id, halaqa_id)
  where status = 'active';

drop function if exists quran_academy.academy_visible_people(uuid);

create function quran_academy.academy_visible_people(p_academy_id uuid)
returns table(person_id uuid,user_id uuid,role text,full_name text,is_active boolean,username text)
language sql stable security definer set search_path=''
as $$
  with actor as materialized (
    select m.role::text as role, s.id as student_id, t.id as teacher_id
    from quran_academy.academy_memberships m
    left join quran_academy.students s
      on s.academy_id=m.academy_id and s.membership_id=m.id and m.role='student'
    left join quran_academy.teachers t
      on t.academy_id=m.academy_id and t.membership_id=m.id and m.role='teacher'
    where m.academy_id=p_academy_id
      and m.user_id=(select auth.uid())
      and m.is_active
  )
  select case when m.role='student' then s.id else t.id end,
         m.user_id,m.role::text,p.full_name,
         case when m.role='student' then s.is_active else t.is_active end,
         p.username
  from quran_academy.academy_memberships m
  join quran_academy.profiles p on p.id=m.user_id
  left join quran_academy.students s
    on s.academy_id=m.academy_id and s.membership_id=m.id and m.role='student'
  left join quran_academy.teachers t
    on t.academy_id=m.academy_id and t.membership_id=m.id and m.role='teacher'
  where m.academy_id=p_academy_id
    and m.is_active
    and m.role in ('student','teacher')
    and (
      private.is_academy_admin(p_academy_id)
      or m.user_id=(select auth.uid())
      or (
        m.role='student'
        and exists (
          select 1
          from actor a
          where a.role='teacher'
            and (
              exists (
                select 1
                from quran_academy.sessions se
                where se.academy_id=p_academy_id
                  and se.student_id=s.id
                  and se.teacher_id=a.teacher_id
              )
              or exists (
                select 1
                from quran_academy.enrollments e
                join quran_academy.halaqat h
                  on h.academy_id=e.academy_id and h.id=e.halaqa_id
                where e.academy_id=p_academy_id
                  and e.student_id=s.id
                  and e.status='active'
                  and h.teacher_id=a.teacher_id
                  and h.is_active
              )
            )
        )
      )
      or (
        m.role='teacher'
        and exists (
          select 1
          from actor a
          join quran_academy.sessions x
            on x.academy_id=p_academy_id
           and x.student_id=a.student_id
           and x.teacher_id=t.id
          where a.role='student'
        )
      )
    );
$$;

revoke all on function quran_academy.academy_visible_people(uuid) from public,anon;
grant execute on function quran_academy.academy_visible_people(uuid) to authenticated;

commit;
