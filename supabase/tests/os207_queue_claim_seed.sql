-- Local PostgreSQL integration seed for OS-207 queue claim tests. Never targets a hosted project.
DO $$
DECLARE
  v_operation uuid;
BEGIN
  IF NOT has_function_privilege('service_role','quran_academy.claim_offline_operations(text,integer,integer)','EXECUTE') THEN
    RAISE EXCEPTION 'service_role must be able to claim operations';
  END IF;
  IF has_function_privilege('authenticated','quran_academy.claim_offline_operations(text,integer,integer)','EXECUTE') THEN
    RAISE EXCEPTION 'authenticated must not be able to claim operations';
  END IF;
  IF has_function_privilege('authenticated','quran_academy.apply_claimed_academy_operation(uuid,text)','EXECUTE') THEN
    RAISE EXCEPTION 'authenticated must not be able to apply operations';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='quran_academy' AND tablename='offline_operations' AND policyname='members enqueue own offline operations' AND cmd='INSERT') THEN
    RAISE EXCEPTION 'authenticated queue inserts must be scoped to own active membership';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='quran_academy' AND tablename='offline_operations' AND policyname='members read own offline queue' AND cmd='SELECT') THEN
    RAISE EXCEPTION 'authenticated queue reads must be scoped to own operations';
  END IF;
END;
$$;

INSERT INTO quran_academy.academies(id,name,slug) VALUES
('51000000-0000-4000-8000-000000000001','OS207 local test academy','os207-local-test')
ON CONFLICT (id) DO NOTHING;
INSERT INTO auth.users(id) VALUES ('52000000-0000-4000-8000-000000000002') ON CONFLICT DO NOTHING;
INSERT INTO quran_academy.profiles(id,full_name) VALUES ('52000000-0000-4000-8000-000000000002','OS207 Worker Test') ON CONFLICT DO NOTHING;
INSERT INTO quran_academy.academy_memberships(id,academy_id,user_id,role,is_active)
VALUES ('53000000-0000-4000-8000-000000000003','51000000-0000-4000-8000-000000000001','52000000-0000-4000-8000-000000000002','owner',true)
ON CONFLICT (academy_id,user_id) DO NOTHING;

INSERT INTO quran_academy.offline_operations(academy_id,client_operation_id,operation_type,payload,created_by)
SELECT '51000000-0000-4000-8000-000000000001',gen_random_uuid(),'session.schedule',
       jsonb_build_object('version',1,'entity_id',gen_random_uuid(),'data',jsonb_build_object()),
       '52000000-0000-4000-8000-000000000002'
FROM generate_series(1,21);

DO $$
DECLARE v_operation uuid;
BEGIN
  SELECT id INTO v_operation
  FROM quran_academy.claim_offline_operations('retry-check',1,60)
  LIMIT 1;
  IF v_operation IS NULL THEN RAISE EXCEPTION 'retry test could not claim an operation'; END IF;
  PERFORM quran_academy.finish_offline_operation(v_operation,'retry-check','retrying','temporary','local retry test');
  UPDATE quran_academy.offline_operations
  SET next_attempt_at=now()+interval '10 minutes'
  WHERE id=v_operation;
END;
$$;
