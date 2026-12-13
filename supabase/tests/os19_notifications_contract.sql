-- Structural acceptance for the documented in-app notification slice.
do $$
declare
 notification_rls boolean;
 read_rls boolean;
 notification_policies integer;
 read_policies integer;
begin
 select relrowsecurity into notification_rls
 from pg_class c join pg_namespace n on n.oid=c.relnamespace
 where n.nspname='quran_academy' and c.relname='academy_notifications';
 select relrowsecurity into read_rls
 from pg_class c join pg_namespace n on n.oid=c.relnamespace
 where n.nspname='quran_academy' and c.relname='academy_notification_reads';
 if notification_rls is distinct from true or read_rls is distinct from true then
  raise exception 'Notification tables must have RLS enabled';
 end if;
 select count(*) into notification_policies from pg_policies
 where schemaname='quran_academy' and tablename='academy_notifications';
 select count(*) into read_policies from pg_policies
 where schemaname='quran_academy' and tablename='academy_notification_reads';
 if notification_policies < 2 or read_policies < 2 then
  raise exception 'Notification and read receipt policies are incomplete';
 end if;
 if not exists (
  select 1 from pg_indexes where schemaname='quran_academy'
   and indexname='academy_notification_reads_pkey'
 ) then raise exception 'Read receipts must be unique per notification and account'; end if;
end $$;
