-- Finance payment proof security and atomic-review contract.
do $$
declare rls_enabled boolean; policy_count integer;
begin
 select c.relrowsecurity into rls_enabled from pg_class c join pg_namespace n on n.oid=c.relnamespace
 where n.nspname='quran_academy' and c.relname='payment_submissions';
 if rls_enabled is distinct from true then raise exception 'payment_submissions must have RLS enabled'; end if;
 select count(*) into policy_count from pg_policies where schemaname='quran_academy' and tablename='payment_submissions';
 if policy_count < 3 then raise exception 'Expected student/admin payment proof policies, got %',policy_count; end if;
 if not exists(select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
  where n.nspname='quran_academy' and p.proname='review_payment_submission' and p.prosecdef) then
  raise exception 'Atomic admin review function must be SECURITY DEFINER';
 end if;
 if not exists(select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
  where n.nspname='quran_academy' and p.proname='review_payment_submission' and has_function_privilege('anon',p.oid,'EXECUTE')=false) then
  raise exception 'Anonymous role must not execute payment review';
 end if;
end $$;
