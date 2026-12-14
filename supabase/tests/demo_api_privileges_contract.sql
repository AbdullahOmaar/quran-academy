-- Run after the ordered migration chain against a disposable PostgreSQL database.
do $$
declare
  table_name text;
  required_tables text[] := array[
    'academy_memberships','teachers','students','sessions',
    'memorization_contests','memorization_contest_entries',
    'homework_assignments','academy_notifications','academy_notification_reads'
  ];
begin
  if not has_schema_privilege('authenticated','quran_academy','USAGE') then
    raise exception 'authenticated role lacks quran_academy schema USAGE';
  end if;

  foreach table_name in array required_tables loop
    if to_regclass('quran_academy.' || table_name) is null then
      raise exception 'Required demo table is missing: %', table_name;
    end if;
    if not (select c.relrowsecurity from pg_class c where c.oid=to_regclass('quran_academy.' || table_name)) then
      raise exception 'RLS is not enabled on quran_academy.%', table_name;
    end if;
    if not has_table_privilege('authenticated','quran_academy.' || table_name,'SELECT') then
      raise exception 'authenticated role lacks SELECT on quran_academy.%', table_name;
    end if;
  end loop;

  if not has_table_privilege('authenticated','quran_academy.homework_assignments','INSERT') then
    raise exception 'authenticated role lacks INSERT on homework_assignments';
  end if;
  if not has_table_privilege('authenticated','quran_academy.academy_notifications','INSERT') then
    raise exception 'authenticated role lacks INSERT on academy_notifications';
  end if;
end
$$;
