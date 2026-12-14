-- Keep the migration ledger operator-only in upgraded projects too.
begin;
create table if not exists quran_academy.schema_migrations (
 name text primary key,
 applied_at timestamptz not null default now()
);
alter table quran_academy.schema_migrations enable row level security;
revoke all on table quran_academy.schema_migrations from public, anon, authenticated;
grant select, insert, update, delete on table quran_academy.schema_migrations to service_role;
commit;
