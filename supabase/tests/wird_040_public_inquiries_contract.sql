-- WIRD-040/042 contract: public requests are insert-only through a validated RPC;
-- admin review is role-gated; analytics stores only daily aggregate counters.
do $$
begin
 if not has_schema_privilege('anon','quran_academy','USAGE') then
  raise exception 'anon must have schema usage only for restricted public RPCs';
 end if;
 if not exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='quran_academy' and c.relname='public_inquiries' and c.relrowsecurity) then
  raise exception 'public_inquiries must have RLS enabled';
 end if;
 if not exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='quran_academy' and c.relname='public_home_daily_events' and c.relrowsecurity) then
  raise exception 'public_home_daily_events must have RLS enabled';
 end if;
 if has_table_privilege('anon','quran_academy.public_inquiries','SELECT') or has_table_privilege('anon','quran_academy.public_inquiries','INSERT') then
  raise exception 'anon must not access public_inquiries directly';
 end if;
 if has_table_privilege('authenticated','quran_academy.public_inquiries','INSERT') then
  raise exception 'authenticated must not bypass the validated inquiry RPC';
 end if;
 if not has_function_privilege('anon','quran_academy.public_academy_plans(uuid)','EXECUTE') then
  raise exception 'anon must be able to load only active public plans through the restricted RPC';
 end if;
 if has_table_privilege('anon','quran_academy.plans','SELECT') then
  raise exception 'anon must not read the plans table directly';
 end if;
 if not has_function_privilege('anon','quran_academy.submit_public_inquiry(uuid,text,text,text,text,text)','EXECUTE') then
  raise exception 'anon must be able to submit validated public inquiries';
 end if;
 if not has_function_privilege('anon','quran_academy.record_public_home_event(uuid,text)','EXECUTE') then
  raise exception 'anon must be able to record aggregate homepage events';
 end if;
 if has_table_privilege('anon','quran_academy.public_home_daily_events','SELECT') or has_table_privilege('anon','quran_academy.public_home_daily_events','INSERT') then
  raise exception 'anon must not access aggregate event table directly';
 end if;
 if not exists(select 1 from pg_policies where schemaname='quran_academy' and tablename='public_inquiries' and policyname='public_inquiries_admin_read') then
  raise exception 'admin inquiry read policy missing';
 end if;
 if not exists(select 1 from pg_policies where schemaname='quran_academy' and tablename='public_home_daily_events' and policyname='public_home_events_admin_read') then
  raise exception 'admin aggregate event read policy missing';
 end if;
end $$;
