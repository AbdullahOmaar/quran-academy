-- Public visitors may read the active catalogue only through the bounded RPC.
DO $$
BEGIN
  IF NOT has_schema_privilege('anon','quran_academy','USAGE') THEN
    RAISE EXCEPTION 'anon must have USAGE on quran_academy for the public plans RPC';
  END IF;
  IF NOT has_function_privilege('anon','quran_academy.public_academy_plans(text)','EXECUTE') THEN
    RAISE EXCEPTION 'anon must be able to execute public_academy_plans(text)';
  END IF;
  IF has_table_privilege('anon','quran_academy.plans','SELECT') THEN
    RAISE EXCEPTION 'anon must not receive direct SELECT on quran_academy.plans';
  END IF;
END;
$$;
