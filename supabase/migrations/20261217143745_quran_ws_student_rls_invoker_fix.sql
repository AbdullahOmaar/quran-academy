-- Keep the topic authorization helper SECURITY INVOKER without depending on
-- private-schema access from an authenticated session. Resolve student identity
-- through the student's own visible row and own active membership instead.
begin;

create or replace function private.quran_mushaf_topic_access(
  target_topic text,
  allow_publish boolean default false
) returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1
    from quran_academy.sessions s
    where target_topic ~ '^lesson:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}:quran-position$'
      and s.id::text = split_part(target_topic, ':', 2)
      and s.status <> 'cancelled'
      and (
        (
          not allow_publish
          and exists (
            select 1
            from quran_academy.students st
            join quran_academy.academy_memberships m
              on m.id = st.membership_id and m.academy_id = st.academy_id
            where st.academy_id = s.academy_id
              and st.id = s.student_id
              and m.user_id = (select auth.uid())
              and m.is_active
              and m.role = 'student'
          )
        )
        or exists (
          select 1
          from quran_academy.teachers t
          join quran_academy.academy_memberships m
            on m.id = t.membership_id and m.academy_id = t.academy_id
          where t.academy_id = s.academy_id
            and t.id = s.teacher_id
            and t.is_active
            and m.user_id = (select auth.uid())
            and m.is_active
            and m.role = 'teacher'
        )
      )
      and (not allow_publish or s.status in ('planned', 'active'))
  );
$$;

revoke all on function private.quran_mushaf_topic_access(text, boolean) from public, anon;
grant execute on function private.quran_mushaf_topic_access(text, boolean) to authenticated;

commit;
