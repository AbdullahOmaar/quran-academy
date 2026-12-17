-- Quran.ws embedded Hafs reader: persisted word/page positions and private
-- session-scoped Realtime. RLS on realtime.messages is already enabled by
-- Supabase; do not ALTER the locked-down realtime schema/table.
begin;

alter table quran_academy.mushaf_position_checkpoints
  add column if not exists page_number smallint,
  add column if not exists word_id text,
  add column if not exists riwayah_code text not null default 'hafs';

alter table quran_academy.mushaf_position_checkpoints
  drop constraint if exists mushaf_position_page_number_check,
  add constraint mushaf_position_page_number_check
    check (page_number is null or page_number between 1 and 604),
  drop constraint if exists mushaf_position_word_id_check,
  add constraint mushaf_position_word_id_check
    check (word_id is null or word_id ~ '^hafs:(?:[1-9]|[1-9][0-9]|1[01][0-9]|114):[1-9][0-9]{0,2}:[1-9][0-9]{0,2}$'),
  drop constraint if exists mushaf_position_riwayah_check,
  add constraint mushaf_position_riwayah_check
    check (riwayah_code = 'hafs');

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
        private.is_student_self(s.academy_id, s.student_id)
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
      and (
        not allow_publish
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
  );
$$;

revoke all on function private.quran_mushaf_topic_access(text, boolean) from public, anon;
grant execute on function private.quran_mushaf_topic_access(text, boolean) to authenticated;

-- A channel is readable only by its exact session's student and assigned teacher.
-- Only that session's assigned teacher may publish; students cannot publish.
drop policy if exists wird_quran_mushaf_channel_read on realtime.messages;
create policy wird_quran_mushaf_channel_read
  on realtime.messages for select to authenticated
  using (
    extension = 'broadcast'
    and private.quran_mushaf_topic_access((select realtime.topic()), false)
  );

drop policy if exists wird_quran_mushaf_channel_teacher_publish on realtime.messages;
create policy wird_quran_mushaf_channel_teacher_publish
  on realtime.messages for insert to authenticated
  with check (
    extension = 'broadcast'
    and private.quran_mushaf_topic_access((select realtime.topic()), true)
  );

-- Keep checkpoints private to the same lesson's student/teacher/admin; guardians
-- and unrelated students cannot read another learner's reading position.
drop policy if exists wird_mushaf_checkpoint_read on quran_academy.mushaf_position_checkpoints;
create policy wird_mushaf_checkpoint_read on quran_academy.mushaf_position_checkpoints
for select to authenticated
using (
  private.is_academy_admin(academy_id)
  or private.quran_mushaf_topic_access('lesson:' || session_id::text || ':quran-position', false)
);

drop policy if exists wird_mushaf_checkpoint_teacher_write on quran_academy.mushaf_position_checkpoints;
create policy wird_mushaf_checkpoint_teacher_write on quran_academy.mushaf_position_checkpoints
for all to authenticated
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
