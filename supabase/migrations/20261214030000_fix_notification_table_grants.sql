-- The notification tables are declared late in schema.sql, after the broad
-- authenticated-table grant. Explicitly expose only the operations required
-- by the RLS policies below; RLS remains the row-level authorization boundary.
do $$
begin
  if to_regclass('quran_academy.academy_notifications') is null
     or to_regclass('quran_academy.academy_notification_reads') is null then
    raise exception 'Wird notification tables must exist before notification grants are applied';
  end if;
end
$$;

grant select, insert on table quran_academy.academy_notifications to authenticated;
grant select, insert on table quran_academy.academy_notification_reads to authenticated;
