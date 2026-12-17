-- WIRD-024: unpublished profile videos remain private at the RLS boundary.
begin;

drop policy if exists profile_videos_member_read on quran_academy.profile_videos;
create policy profile_videos_member_read
  on quran_academy.profile_videos for select to authenticated
  using (
    private.is_academy_admin(academy_id)
    or owner_user_id=(select auth.uid())
    or (
      is_published
      and exists (
        select 1
        from quran_academy.academy_memberships m
        where m.academy_id=profile_videos.academy_id
          and m.user_id=(select auth.uid())
          and m.is_active
      )
    )
  );

-- The profile is an authenticated academy surface, never a public feed.
revoke all on quran_academy.profile_posts,quran_academy.profile_videos from public,anon;
grant select,insert,update,delete on quran_academy.profile_posts,quran_academy.profile_videos to authenticated;

commit;
