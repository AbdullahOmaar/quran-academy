-- Restrict checkpoint writes to insert/update only; never grant delete.
-- Avoid the SELECT-policy overlap created by a permissive FOR ALL policy.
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
        (not allow_publish and private.is_student_self(s.academy_id, s.student_id))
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

drop policy if exists wird_mushaf_checkpoint_teacher_write on quran_academy.mushaf_position_checkpoints;
drop policy if exists wird_mushaf_checkpoint_teacher_insert on quran_academy.mushaf_position_checkpoints;
drop policy if exists wird_mushaf_checkpoint_teacher_update on quran_academy.mushaf_position_checkpoints;

create policy wird_mushaf_checkpoint_teacher_insert
on quran_academy.mushaf_position_checkpoints
for insert to authenticated
with check (
  updated_by = (select auth.uid())
  and private.quran_mushaf_topic_access('lesson:' || session_id::text || ':quran-position', true)
  and exists (
    select 1 from quran_academy.sessions s
    where s.academy_id = mushaf_position_checkpoints.academy_id
      and s.id = mushaf_position_checkpoints.session_id
      and s.teacher_id = mushaf_position_checkpoints.teacher_id
  )
);

create policy wird_mushaf_checkpoint_teacher_update
on quran_academy.mushaf_position_checkpoints
for update to authenticated
using (
  private.quran_mushaf_topic_access('lesson:' || session_id::text || ':quran-position', true)
  and exists (
    select 1 from quran_academy.sessions s
    where s.academy_id = mushaf_position_checkpoints.academy_id
      and s.id = mushaf_position_checkpoints.session_id
      and s.teacher_id = mushaf_position_checkpoints.teacher_id
  )
)
with check (
  updated_by = (select auth.uid())
  and private.quran_mushaf_topic_access('lesson:' || session_id::text || ':quran-position', true)
  and exists (
    select 1 from quran_academy.sessions s
    where s.academy_id = mushaf_position_checkpoints.academy_id
      and s.id = mushaf_position_checkpoints.session_id
      and s.teacher_id = mushaf_position_checkpoints.teacher_id
  )
);

commit;
