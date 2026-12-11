-- Teacher media review (owner demo model 2026-12-11): admin creates teachers,
-- reviews ijaza/intro/recitation/method media, page publishes only when all
-- required items approved. Apply after review + isolation test, like 0002.
create table if not exists quran_academy.teacher_media (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  teacher_profile_id uuid not null,
  kind text not null check (kind in ('ijaza','intro_video','recitation_sample','teaching_method')),
  title text not null,
  media_url text,
  status text not null default 'pending_review'
    check (status in ('pending_review','approved','rejected','changes_requested')),
  review_note text,
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (tenant_id, id),
  foreign key (tenant_id, teacher_profile_id)
    references quran_academy.teacher_profiles(tenant_id, id)
);
alter table quran_academy.teacher_media enable row level security;
drop policy if exists qa_teacher_media_admin on quran_academy.teacher_media;
create policy qa_teacher_media_admin on quran_academy.teacher_media
  for all to authenticated
  using (quran_academy.is_member(tenant_id))
  with check (quran_academy.is_member(tenant_id));
drop policy if exists qa_teacher_media_public_read on quran_academy.teacher_media;
create policy qa_teacher_media_public_read on quran_academy.teacher_media
  for select to anon, authenticated using (status = 'approved');
grant select, insert, update, delete on quran_academy.teacher_media to authenticated;
grant select on quran_academy.teacher_media to anon;
