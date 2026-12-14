-- Demo database readiness: explicit API grants for the tables used by the live role views.
-- RLS remains the authorization boundary; this migration does not create users or seed rows.
begin;

do $$
declare
  missing_tables text[];
begin
  select array_agg(required.table_name)
    into missing_tables
  from (values
    ('academy_memberships'),
    ('teachers'),
    ('students'),
    ('sessions'),
    ('memorization_contests'),
    ('memorization_contest_entries'),
    ('homework_assignments'),
    ('academy_notifications'),
    ('academy_notification_reads')
  ) as required(table_name)
  where to_regclass('quran_academy.' || required.table_name) is null;

  if missing_tables is not null then
    raise exception 'Wird demo prerequisites are missing in quran_academy: %', array_to_string(missing_tables, ', ');
  end if;
end
$$;

grant usage on schema quran_academy to authenticated, service_role;

-- Membership is readable by the signed-in user; role changes remain server/admin controlled.
grant select on table quran_academy.academy_memberships to authenticated;

-- The UI reads role data and performs scoped operations. RLS policies on each table
-- determine which rows and writes are allowed for the active academy membership.
grant select, insert, update, delete on table quran_academy.teachers to authenticated;
grant select, insert, update, delete on table quran_academy.students to authenticated;
grant select, insert, update, delete on table quran_academy.sessions to authenticated;
grant select, insert, update, delete on table quran_academy.memorization_contests to authenticated;
grant select, insert, update, delete on table quran_academy.memorization_contest_entries to authenticated;
grant select, insert, update, delete on table quran_academy.homework_assignments to authenticated;
grant select, insert on table quran_academy.academy_notifications to authenticated;
grant select, insert on table quran_academy.academy_notification_reads to authenticated;

commit;
