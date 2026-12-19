-- Minimal Supabase Storage schema for disposable PostgreSQL policy tests only.
-- This is not a production Storage schema and makes no hosted Supabase changes.
create extension if not exists pgcrypto;
create schema if not exists storage;

create table if not exists storage.buckets (
  id text primary key,
  name text not null,
  public boolean not null default false,
  file_size_limit bigint,
  allowed_mime_types text[]
);

create table if not exists storage.objects (
  id uuid primary key default gen_random_uuid(),
  bucket_id text not null,
  name text not null,
  owner_id uuid,
  created_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb
);

create index if not exists storage_objects_bucket_name_idx on storage.objects(bucket_id,name);

create or replace function storage.foldername(name text)
returns text[]
language sql
immutable
parallel safe
as $function$
  select string_to_array(name,'/');
$function$;

alter table storage.objects enable row level security;
grant usage on schema storage to authenticated, service_role;
grant select,insert,update,delete on storage.objects to authenticated,service_role;
grant select,insert,update,delete on storage.buckets to service_role;
