-- OS-213..215: stable word corpus contract + private session Realtime authorization.
-- This migration is intentionally NOT applied to any Supabase project by this PR.
begin;

create table if not exists quran_academy.quran_words (
  riwayah_code text not null references quran_academy.riwayat(code),
  surah_id smallint not null,
  ayah_number smallint not null,
  word_index smallint not null check (word_index > 0),
  word_id text not null,
  text_ar text not null check (length(trim(text_ar)) > 0),
  source_name text not null check (length(trim(source_name)) > 0),
  source_version text not null check (length(trim(source_version)) > 0),
  source_checksum text not null check (source_checksum ~ '^[a-f0-9]{64}$'),
  license text not null check (length(trim(license)) > 0),
  created_at timestamptz not null default now(),
  primary key (riwayah_code, surah_id, ayah_number, word_index),
  unique (word_id),
  foreign key (surah_id, ayah_number)
    references quran_academy.quran_ayahs(surah_id, ayah_number),
  check (word_id = riwayah_code || ':' ||
    lpad(surah_id::text, 3, '0') || ':' ||
    lpad(ayah_number::text, 3, '0') || ':' ||
    lpad(word_index::text, 3, '0'))
);

alter table quran_academy.quran_words enable row level security;
drop policy if exists "authenticated read verified Quran words" on quran_academy.quran_words;
create policy "authenticated read verified Quran words"
  on quran_academy.quran_words for select to authenticated
  using (
    source_name <> '' and source_version <> '' and
    source_checksum ~ '^[a-f0-9]{64}$' and license <> ''
  );
revoke all on quran_academy.quran_words from anon;
grant select on quran_academy.quran_words to authenticated;

-- Realtime authorization is derived from the database session row and auth.uid(),
-- never from client-supplied role/academy/student/teacher fields.
drop policy if exists "assigned users receive live Quran position" on realtime.messages;
create policy "assigned users receive live Quran position"
  on realtime.messages for select to authenticated
  using (
    realtime.topic() ~ '^lesson:[0-9a-fA-F-]{36}:quran-position$'
    and exists (
      select 1
      from quran_academy.sessions s
      where s.id::text = split_part(realtime.topic(), ':', 2)
        and s.status in ('planned','active')
        and (
          private.is_student_self(s.academy_id, s.student_id)
          or exists (
            select 1
            from quran_academy.teachers t
            join quran_academy.academy_memberships m
              on m.id = t.membership_id and m.academy_id = t.academy_id
            where t.id = s.teacher_id and t.academy_id = s.academy_id
              and m.user_id = (select auth.uid())
              and m.is_active and m.role = 'teacher'
          )
        )
    )
  );

drop policy if exists "assigned teacher publishes live Quran position" on realtime.messages;
create policy "assigned teacher publishes live Quran position"
  on realtime.messages for insert to authenticated
  with check (
    realtime.topic() ~ '^lesson:[0-9a-fA-F-]{36}:quran-position$'
    and exists (
      select 1
      from quran_academy.sessions s
      join quran_academy.teachers t
        on t.id = s.teacher_id and t.academy_id = s.academy_id
      join quran_academy.academy_memberships m
        on m.id = t.membership_id and m.academy_id = t.academy_id
      where s.id::text = split_part(realtime.topic(), ':', 2)
        and s.status = 'active'
        and m.user_id = (select auth.uid())
        and m.is_active and m.role = 'teacher'
    )
  );

commit;
