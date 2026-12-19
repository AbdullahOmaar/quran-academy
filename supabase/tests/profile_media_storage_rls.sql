-- Behavioral profile-media Storage isolation test for clean schema and ordered migrations.
-- Runs only against disposable PostgreSQL with storage_rls_fixture.sql loaded.
begin;

insert into auth.users(id,email) values
 ('e1000000-0000-4000-8000-000000000001','profile-a@storage-contract.test'),
 ('e2000000-0000-4000-8000-000000000002','profile-b@storage-contract.test')
on conflict (id) do nothing;

insert into storage.objects(bucket_id,name,owner_id) values
 ('profile-media','e1000000-0000-4000-8000-000000000001/avatar.png','e1000000-0000-4000-8000-000000000001'),
 ('profile-media','e2000000-0000-4000-8000-000000000002/avatar.png','e2000000-0000-4000-8000-000000000002')
on conflict do nothing;

set local role authenticated;
select set_config('request.jwt.claim.sub','e1000000-0000-4000-8000-000000000001',true);
select set_config('request.jwt.claims','{"sub":"e1000000-0000-4000-8000-000000000001","role":"authenticated"}',true);

do $profile_media_a$
declare v_count integer; v_rows integer;
begin
  select count(*) into v_count from storage.objects where bucket_id='profile-media';
  if v_count<>1 then raise exception 'Profile-media user A must read only their own folder, saw %',v_count; end if;

  insert into storage.objects(bucket_id,name,owner_id)
  values ('profile-media','e1000000-0000-4000-8000-000000000001/new-avatar.png','e1000000-0000-4000-8000-000000000001');

  begin
    insert into storage.objects(bucket_id,name,owner_id)
    values ('profile-media','e2000000-0000-4000-8000-000000000002/forged.png','e1000000-0000-4000-8000-000000000001');
    raise exception 'Profile-media user A inserted an object into user B folder';
  exception when insufficient_privilege then null;
  end;

  begin
    update storage.objects
      set name='e2000000-0000-4000-8000-000000000002/hijacked.png'
      where bucket_id='profile-media' and name='e1000000-0000-4000-8000-000000000001/new-avatar.png';
    raise exception 'Profile-media user A moved their object into user B folder';
  exception when insufficient_privilege then null;
  end;

  select count(*) into v_count from storage.objects
    where bucket_id='profile-media' and name='e2000000-0000-4000-8000-000000000002/hijacked.png';
  if v_count<>0 then raise exception 'Profile-media cross-folder update was persisted'; end if;

  delete from storage.objects
    where bucket_id='profile-media' and name='e2000000-0000-4000-8000-000000000002/avatar.png';
  get diagnostics v_rows=row_count;
  if v_rows<>0 then raise exception 'Profile-media user A deleted user B object'; end if;

  delete from storage.objects
    where bucket_id='profile-media' and name='e1000000-0000-4000-8000-000000000001/new-avatar.png';
  get diagnostics v_rows=row_count;
  if v_rows<>1 then raise exception 'Profile-media user A could not delete their own object'; end if;
end
$profile_media_a$;

reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','e2000000-0000-4000-8000-000000000002',true);
select set_config('request.jwt.claims','{"sub":"e2000000-0000-4000-8000-000000000002","role":"authenticated"}',true);

do $profile_media_b$
declare v_count integer;
begin
  select count(*) into v_count from storage.objects where bucket_id='profile-media';
  if v_count<>1 then raise exception 'Profile-media user B must read only their own folder, saw %',v_count; end if;
end
$profile_media_b$;

rollback;
