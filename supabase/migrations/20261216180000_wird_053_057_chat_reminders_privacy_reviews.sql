-- WIRD-053..057: conversation-scoped realtime, idempotent reminders,
-- private profile publication and completed-session teacher review gates.
begin;

-- Realtime listens only to a resolved conversation; Postgres RLS remains the access boundary.
do $$
begin
  if exists (select 1 from pg_publication where pubname='supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname='supabase_realtime'
         and schemaname='quran_academy'
         and tablename='messages'
     ) then
    execute 'alter publication supabase_realtime add table quran_academy.messages';
  end if;
end;
$$;

-- Session reminders reuse the durable in-app notification table and its existing
-- (academy_id, idempotency_key) unique index. No email or push provider is implied.
alter table quran_academy.academy_notifications
  drop constraint if exists academy_notifications_homework_type_check;
alter table quran_academy.academy_notifications
  add constraint academy_notifications_homework_type_check
  check (
    notification_type is null
    or notification_type in (
      'homework_assigned',
      'homework_submitted',
      'homework_reviewed',
      'homework_revision_requested',
      'session_reminder'
    )
  );

create or replace function quran_academy.enqueue_session_reminder(
  p_academy_id uuid,
  p_session_id uuid
) returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_session quran_academy.sessions%rowtype;
  v_role text;
  v_rows integer;
begin
  if v_user_id is null then
    raise exception using errcode='42501', message='authenticated account required';
  end if;

  select s.* into v_session
  from quran_academy.sessions s
  where s.academy_id=p_academy_id and s.id=p_session_id;

  if not found or v_session.status <> 'planned' then
    return false;
  end if;

  -- The only currently supported reminder window is 15 minutes before class.
  if v_session.starts_at < now() + interval '14 minutes'
     or v_session.starts_at > now() + interval '15 minutes' then
    return false;
  end if;

  if exists (
    select 1 from quran_academy.students s
    join quran_academy.academy_memberships m
      on m.id=s.membership_id and m.academy_id=s.academy_id
    where s.academy_id=p_academy_id and s.id=v_session.student_id
      and m.user_id=v_user_id and m.is_active and s.is_active
      and m.role='student'
  ) then
    v_role := 'student';
  elsif exists (
    select 1 from quran_academy.teachers t
    join quran_academy.academy_memberships m
      on m.id=t.membership_id and m.academy_id=t.academy_id
    where t.academy_id=p_academy_id and t.id=v_session.teacher_id
      and m.user_id=v_user_id and m.is_active and t.is_active
      and m.role='teacher'
  ) then
    v_role := 'teacher';
  else
    raise exception using errcode='42501', message='session reminder is limited to its assigned student or teacher';
  end if;

  insert into quran_academy.academy_notifications (
    academy_id, sender_user_id, recipient_user_id, recipient_email,
    notification_type, source_event_id, idempotency_key, source_path, title, body
  ) values (
    p_academy_id, v_user_id, v_user_id, null,
    'session_reminder', p_session_id,
    'session_reminder:15m:' || p_session_id::text || ':' || v_user_id::text,
    case when v_role='student' then '/student?tab=calendar' else '/teacher?tab=calendar' end,
    left('تذكير بموعد الحصة | Class reminder: ' || v_session.title, 90),
    left('موعد حصتك بعد ١٥ دقيقة. | Your class starts in 15 minutes: ' || v_session.title, 500)
  )
  on conflict (academy_id, idempotency_key) where idempotency_key is not null do nothing;

  get diagnostics v_rows = row_count;
  return v_rows = 1;
end;
$$;

revoke all on function quran_academy.enqueue_session_reminder(uuid,uuid) from public, anon;
grant execute on function quran_academy.enqueue_session_reminder(uuid,uuid) to authenticated;

drop policy if exists "users read own session reminders" on quran_academy.academy_notifications;
create policy "users read own session reminders"
  on quran_academy.academy_notifications for select to authenticated
  using (
    notification_type='session_reminder'
    and recipient_user_id=(select auth.uid())
    and exists (
      select 1 from quran_academy.sessions s
      where s.academy_id=academy_notifications.academy_id
        and s.id=academy_notifications.source_event_id
        and (
          private.is_student_self(s.academy_id,s.student_id)
          or exists (
            select 1 from quran_academy.teachers t
            join quran_academy.academy_memberships m
              on m.id=t.membership_id and m.academy_id=t.academy_id
            where t.academy_id=s.academy_id and t.id=s.teacher_id
              and m.user_id=(select auth.uid()) and m.is_active and t.is_active
              and m.role='teacher'
          )
        )
    )
  );

drop policy if exists "users create own session reminder receipts" on quran_academy.academy_notification_reads;
create policy "users create own session reminder receipts"
  on quran_academy.academy_notification_reads for insert to authenticated
  with check (
    user_id=(select auth.uid())
    and exists (
      select 1 from quran_academy.academy_notifications n
      join quran_academy.sessions s
        on s.academy_id=n.academy_id and s.id=n.source_event_id
      where n.id=notification_id
        and n.notification_type='session_reminder'
        and n.recipient_user_id=(select auth.uid())
        and (
          private.is_student_self(s.academy_id,s.student_id)
          or exists (
            select 1 from quran_academy.teachers t
            join quran_academy.academy_memberships m
              on m.id=t.membership_id and m.academy_id=t.academy_id
            where t.academy_id=s.academy_id and t.id=s.teacher_id
              and m.user_id=(select auth.uid()) and m.is_active and t.is_active
              and m.role='teacher'
          )
        )
    )
  );

-- Profile content must be submitted unpublished; only the audited admin moderation RPC
-- may publish it. Existing published academy-member audience is preserved.
drop policy if exists profile_posts_owner_insert on quran_academy.profile_posts;
create policy profile_posts_owner_insert on quran_academy.profile_posts for insert to authenticated
with check (
  owner_user_id=(select auth.uid()) and is_published=false
  and exists (
    select 1 from quran_academy.academy_memberships m
    where m.academy_id=profile_posts.academy_id
      and m.user_id=(select auth.uid()) and m.is_active
  )
);

drop policy if exists profile_videos_owner_insert on quran_academy.profile_videos;
create policy profile_videos_owner_insert on quran_academy.profile_videos for insert to authenticated
with check (
  owner_user_id=(select auth.uid()) and is_published=false
  and exists (
    select 1 from quran_academy.academy_memberships m
    where m.academy_id=profile_videos.academy_id
      and m.user_id=(select auth.uid()) and m.is_active
  )
);

create or replace function private.prevent_profile_owner_publication()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.academy_id is distinct from new.academy_id
     or old.owner_user_id is distinct from new.owner_user_id then
    raise exception using errcode='42501', message='profile content ownership is immutable';
  end if;

  if old.is_published is distinct from new.is_published
     and auth.uid() is not null
     and not private.is_academy_admin(old.academy_id) then
    raise exception using errcode='42501', message='only academy admins can publish profile content';
  end if;
  return new;
end;
$$;
revoke all on function private.prevent_profile_owner_publication() from public, anon;

drop trigger if exists protect_profile_posts_publication on quran_academy.profile_posts;
create trigger protect_profile_posts_publication
before update on quran_academy.profile_posts
for each row execute function private.prevent_profile_owner_publication();

drop trigger if exists protect_profile_videos_publication on quran_academy.profile_videos;
create trigger protect_profile_videos_publication
before update on quran_academy.profile_videos
for each row execute function private.prevent_profile_owner_publication();

-- A student can review only the exact teacher of a completed session, once, and
-- the review remains hidden until the existing audited admin approval RPC is used.
drop policy if exists "students submit teacher reviews" on quran_academy.teacher_reviews;
drop policy if exists "students submit completed session teacher reviews" on quran_academy.teacher_reviews;
create policy "students submit completed session teacher reviews"
  on quran_academy.teacher_reviews for insert to authenticated
  with check (
    private.is_student_self(academy_id,student_id)
    and is_visible=false
    and session_id is not null
    and exists (
      select 1 from quran_academy.sessions s
      where s.academy_id=teacher_reviews.academy_id
        and s.id=teacher_reviews.session_id
        and s.student_id=teacher_reviews.student_id
        and s.teacher_id=teacher_reviews.teacher_id
        and s.status='completed'
    )
  );

drop policy if exists "scoped read teacher reviews" on quran_academy.teacher_reviews;
create policy "scoped read teacher reviews"
  on quran_academy.teacher_reviews for select to authenticated
  using (
    private.is_academy_admin(academy_id)
    or private.is_student_self(academy_id,student_id)
    or private.is_guardian_linked(academy_id,student_id,true)
    or (
      is_visible
      and exists (
        select 1 from quran_academy.teachers t
        join quran_academy.academy_memberships m
          on m.id=t.membership_id and m.academy_id=t.academy_id
        where t.academy_id=teacher_reviews.academy_id
          and t.id=teacher_reviews.teacher_id
          and m.user_id=(select auth.uid()) and m.is_active and t.is_active
          and m.role='teacher'
      )
    )
  );

create index if not exists teacher_reviews_session_lookup_idx
  on quran_academy.teacher_reviews(academy_id,student_id,session_id);

create or replace function private.prevent_duplicate_teacher_review()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.session_id is null then
    raise exception using errcode='23514', message='teacher review must reference a completed session';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(
    new.academy_id::text || ':' || new.student_id::text || ':' || new.session_id::text, 0
  ));
  if exists (
    select 1 from quran_academy.teacher_reviews r
    where r.academy_id=new.academy_id
      and r.student_id=new.student_id
      and r.session_id=new.session_id
  ) then
    raise exception using errcode='23505', message='a review already exists for this completed session';
  end if;
  return new;
end;
$$;
revoke all on function private.prevent_duplicate_teacher_review() from public, anon;

drop trigger if exists prevent_duplicate_teacher_review on quran_academy.teacher_reviews;
create trigger prevent_duplicate_teacher_review
before insert on quran_academy.teacher_reviews
for each row execute function private.prevent_duplicate_teacher_review();

commit;
