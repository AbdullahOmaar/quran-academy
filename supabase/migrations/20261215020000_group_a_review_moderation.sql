-- Group A: administrative approval for Quran learning records and profile-content moderation.
begin;

alter table quran_academy.profile_videos
  add column if not exists is_published boolean not null default true;

create index if not exists profile_videos_moderation_idx
  on quran_academy.profile_videos(academy_id, is_published, created_at desc);

drop policy if exists profile_videos_member_read on quran_academy.profile_videos;
create policy profile_videos_member_read on quran_academy.profile_videos for select to authenticated
using (
  private.is_academy_admin(academy_id)
  or owner_user_id=(select auth.uid())
  or (is_published and exists (
    select 1 from quran_academy.academy_memberships m
    where m.academy_id=profile_videos.academy_id
      and m.user_id=(select auth.uid()) and m.is_active
  ))
);

create or replace function quran_academy.admin_review_learning_record(
  p_academy_id uuid,
  p_learning_record_id uuid,
  p_decision text,
  p_note text default null
) returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, quran_academy, private
as $$
declare
  v_before jsonb;
  v_after jsonb;
  v_status quran_academy.approval_status;
begin
  if auth.uid() is null or not private.is_academy_admin(p_academy_id) then
    raise exception using errcode = '42501', message = 'academy admin role required';
  end if;
  if p_decision not in ('approved','rejected') then
    raise exception using errcode = '22023', message = 'decision must be approved or rejected';
  end if;
  v_status := p_decision::quran_academy.approval_status;

  select to_jsonb(lr) into v_before
  from quran_academy.learning_records lr
  where lr.academy_id = p_academy_id and lr.id = p_learning_record_id
  for update;
  if not found then
    raise exception using errcode = 'P0002', message = 'learning record not found';
  end if;

  update quran_academy.learning_records
  set approval_status = v_status,
      approved_by = case when v_status = 'approved' then auth.uid() else null end,
      approved_at = case when v_status = 'approved' then now() else null end
  where academy_id = p_academy_id and id = p_learning_record_id
  returning to_jsonb(learning_records.*) into v_after;

  insert into quran_academy.audit_logs(academy_id, actor_id, action, entity_type, entity_id, before_data, after_data)
  values (
    p_academy_id, auth.uid(),
    case when v_status = 'approved' then 'learning_record.approved' else 'learning_record.rejected' end,
    'learning_record', p_learning_record_id, v_before,
    v_after || jsonb_build_object('review_note', nullif(btrim(coalesce(p_note,'')),''))
  );
  return v_after;
end;
$$;

create or replace function quran_academy.admin_set_profile_content_visibility(
  p_academy_id uuid,
  p_content_type text,
  p_content_id uuid,
  p_is_published boolean
) returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, quran_academy, private
as $$
declare
  v_before jsonb;
  v_after jsonb;
begin
  if auth.uid() is null or not private.is_academy_admin(p_academy_id) then
    raise exception using errcode = '42501', message = 'academy admin role required';
  end if;
  if p_content_type = 'post' then
    select to_jsonb(p) into v_before from quran_academy.profile_posts p
      where p.academy_id=p_academy_id and p.id=p_content_id for update;
    if not found then raise exception using errcode='P0002', message='profile post not found'; end if;
    update quran_academy.profile_posts set is_published=p_is_published
      where academy_id=p_academy_id and id=p_content_id returning to_jsonb(profile_posts.*) into v_after;
  elsif p_content_type = 'video' then
    select to_jsonb(v) into v_before from quran_academy.profile_videos v
      where v.academy_id=p_academy_id and v.id=p_content_id for update;
    if not found then raise exception using errcode='P0002', message='profile video not found'; end if;
    update quran_academy.profile_videos set is_published=p_is_published
      where academy_id=p_academy_id and id=p_content_id returning to_jsonb(profile_videos.*) into v_after;
  else
    raise exception using errcode='22023', message='unsupported profile content type';
  end if;

  insert into quran_academy.audit_logs(academy_id, actor_id, action, entity_type, entity_id, before_data, after_data)
  values (
    p_academy_id, auth.uid(),
    case when p_is_published then 'profile_content.published' else 'profile_content.hidden' end,
    'profile_' || p_content_type, p_content_id, v_before, v_after
  );
  return v_after;
end;
$$;

create or replace function quran_academy.admin_set_teacher_review_visibility(
  p_academy_id uuid,
  p_review_id uuid,
  p_is_visible boolean,
  p_note text default null
) returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, quran_academy, private
as $fn$
declare
  v_before jsonb;
  v_after jsonb;
begin
  if auth.uid() is null or not private.is_academy_admin(p_academy_id) then
    raise exception using errcode = '42501', message = 'academy admin role required';
  end if;
  select to_jsonb(r) into v_before
  from quran_academy.teacher_reviews r

  where r.academy_id=p_academy_id and r.id=p_review_id
  for update;
  if not found then raise exception using errcode='P0002', message='teacher review not found'; end if;
  update quran_academy.teacher_reviews set is_visible=p_is_visible
  where academy_id=p_academy_id and id=p_review_id
  returning to_jsonb(teacher_reviews.*) into v_after;
  insert into quran_academy.audit_logs(academy_id,actor_id,action,entity_type,entity_id,before_data,after_data)
  values(p_academy_id,auth.uid(),
    case when p_is_visible then 'teacher_review.approved' else 'teacher_review.hidden' end,
    'teacher_review',p_review_id,v_before,
    v_after || jsonb_build_object('review_note',nullif(btrim(coalesce(p_note,'')),''))
  );
  return v_after;
end;
$fn$;

revoke all on function quran_academy.admin_set_teacher_review_visibility(uuid,uuid,boolean,text) from public, anon;
grant execute on function quran_academy.admin_set_teacher_review_visibility(uuid,uuid,boolean,text) to authenticated;

revoke all on function quran_academy.admin_review_learning_record(uuid,uuid,text,text) from public, anon;
revoke all on function quran_academy.admin_set_profile_content_visibility(uuid,text,uuid,boolean) from public, anon;
grant execute on function quran_academy.admin_review_learning_record(uuid,uuid,text,text) to authenticated;
grant execute on function quran_academy.admin_set_profile_content_visibility(uuid,text,uuid,boolean) to authenticated;

commit;
