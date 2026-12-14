-- OS-210: authenticated profile posts, introduction videos and playlists.
begin;
create table if not exists quran_academy.profile_posts (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 owner_user_id uuid not null references quran_academy.profiles(id) on delete cascade,
 body text not null check (length(btrim(body)) between 1 and 500),
 is_published boolean not null default true,
 created_at timestamptz not null default now(),
 unique (academy_id,id)
);
create table if not exists quran_academy.profile_videos (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 owner_user_id uuid not null references quran_academy.profiles(id) on delete cascade,
 kind text not null check (kind in ('intro','playlist')),
 title text not null check (length(btrim(title)) between 1 and 180),
 video_url text not null check (video_url ~ '^https://(www\.)?(youtube\.com|youtu\.be)/'),
 position integer not null default 0 check (position >= 0),
 created_at timestamptz not null default now(),
 unique (academy_id,owner_user_id,kind,position)
);
create index if not exists profile_posts_owner_feed_idx on quran_academy.profile_posts(academy_id,owner_user_id,created_at desc);
create index if not exists profile_videos_owner_order_idx on quran_academy.profile_videos(academy_id,owner_user_id,kind,position);
alter table quran_academy.profile_posts enable row level security;
alter table quran_academy.profile_videos enable row level security;
create policy profile_posts_member_read on quran_academy.profile_posts for select to authenticated
 using (private.is_academy_admin(academy_id) or owner_user_id=(select auth.uid()) or (is_published and exists(
  select 1 from quran_academy.academy_memberships m where m.academy_id=profile_posts.academy_id and m.user_id=(select auth.uid()) and m.is_active
 )));
create policy profile_posts_owner_insert on quran_academy.profile_posts for insert to authenticated
 with check (owner_user_id=(select auth.uid()) and exists(
  select 1 from quran_academy.academy_memberships m where m.academy_id=profile_posts.academy_id and m.user_id=(select auth.uid()) and m.is_active
 ));
create policy profile_posts_owner_update on quran_academy.profile_posts for update to authenticated
 using (owner_user_id=(select auth.uid()) or private.is_academy_admin(academy_id))
 with check (owner_user_id=(select auth.uid()) or private.is_academy_admin(academy_id));
create policy profile_posts_owner_delete on quran_academy.profile_posts for delete to authenticated
 using (owner_user_id=(select auth.uid()) or private.is_academy_admin(academy_id));
create policy profile_videos_member_read on quran_academy.profile_videos for select to authenticated
 using (private.is_academy_admin(academy_id) or owner_user_id=(select auth.uid()) or exists(
  select 1 from quran_academy.academy_memberships m where m.academy_id=profile_videos.academy_id and m.user_id=(select auth.uid()) and m.is_active
 ));
create policy profile_videos_owner_insert on quran_academy.profile_videos for insert to authenticated
 with check (owner_user_id=(select auth.uid()) and exists(
  select 1 from quran_academy.academy_memberships m where m.academy_id=profile_videos.academy_id and m.user_id=(select auth.uid()) and m.is_active
 ));
create policy profile_videos_owner_update on quran_academy.profile_videos for update to authenticated
 using (owner_user_id=(select auth.uid()) or private.is_academy_admin(academy_id))
 with check (owner_user_id=(select auth.uid()) or private.is_academy_admin(academy_id));
create policy profile_videos_owner_delete on quran_academy.profile_videos for delete to authenticated
 using (owner_user_id=(select auth.uid()) or private.is_academy_admin(academy_id));
grant select,insert,update,delete on quran_academy.profile_posts,quran_academy.profile_videos to authenticated;
commit;
