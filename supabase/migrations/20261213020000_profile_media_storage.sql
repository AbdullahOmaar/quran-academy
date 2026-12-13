-- OS profile media: private, per-account durable avatar and cover assets.
alter table quran_academy.profiles
  add column if not exists cover_path text;

-- Supabase Storage is present in hosted/local Supabase, but not in the lightweight
-- PostgreSQL-only CI container. Keep the schema migration testable in both.
do $$
begin
  if to_regclass('storage.buckets') is not null then
    execute $bucket$
      insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
      values ('profile-media', 'profile-media', false, 3145728, array['image/jpeg','image/png','image/webp','image/avif'])
      on conflict (id) do update
        set public = false,
            file_size_limit = excluded.file_size_limit,
            allowed_mime_types = excluded.allowed_mime_types
    $bucket$;
  end if;

  if to_regclass('storage.objects') is not null then
    execute 'drop policy if exists "profile media read own folder" on storage.objects';
    execute 'drop policy if exists "profile media insert own folder" on storage.objects';
    execute 'drop policy if exists "profile media update own folder" on storage.objects';
    execute 'drop policy if exists "profile media delete own folder" on storage.objects';
    execute $policy$
      create policy "profile media read own folder" on storage.objects
      for select to authenticated
      using (bucket_id = 'profile-media' and (storage.foldername(name))[1] = (select auth.uid())::text)
    $policy$;
    execute $policy$
      create policy "profile media insert own folder" on storage.objects
      for insert to authenticated
      with check (bucket_id = 'profile-media' and (storage.foldername(name))[1] = (select auth.uid())::text)
    $policy$;
    execute $policy$
      create policy "profile media update own folder" on storage.objects
      for update to authenticated
      using (bucket_id = 'profile-media' and (storage.foldername(name))[1] = (select auth.uid())::text)
      with check (bucket_id = 'profile-media' and (storage.foldername(name))[1] = (select auth.uid())::text)
    $policy$;
    execute $policy$
      create policy "profile media delete own folder" on storage.objects
      for delete to authenticated
      using (bucket_id = 'profile-media' and (storage.foldername(name))[1] = (select auth.uid())::text)
    $policy$;
  end if;
end $$;
