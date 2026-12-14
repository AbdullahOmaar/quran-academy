-- Keep the Supabase migration ledger inaccessible to API roles.
-- No policies are defined: only the database owner/migration runner can inspect it.
begin;
alter table quran_academy.schema_migrations enable row level security;
revoke all on table quran_academy.schema_migrations from public, anon, authenticated, service_role;
commit;
