begin;

-- Keep the private helper schema out of anonymous access while allowing
-- authenticated SECURITY INVOKER RPCs to resolve the narrowly granted helpers.
revoke all on schema private from public, anon;
grant usage on schema private to authenticated, service_role;

commit;
