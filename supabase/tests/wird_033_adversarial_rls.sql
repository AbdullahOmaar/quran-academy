-- WIRD-033: adversarial JWT metadata must not override database membership/assignment RLS.
-- Runs after os207_operation_authorization.sql has seeded isolated disposable identities.
BEGIN;
-- The OS-207 fixture initially enrolls both students in the assigned teacher's group.
-- Move the unrelated student to a separate group owned by the other teacher so this
-- test proves a genuine cross-assignment denial rather than a false positive.
INSERT INTO quran_academy.halaqat(id,academy_id,name,teacher_id,is_active)
VALUES ('82000000-0000-4000-8000-000000000003','51000000-0000-4000-8000-000000000001','Other teacher isolated group','71000000-0000-4000-8000-000000000017',true)
ON CONFLICT (id) DO NOTHING;
UPDATE quran_academy.enrollments
SET halaqa_id='82000000-0000-4000-8000-000000000003'
WHERE student_id='7c000000-0000-4000-8000-000000000028'
  AND academy_id='51000000-0000-4000-8000-000000000001';
DELETE FROM quran_academy.sessions
WHERE student_id='7c000000-0000-4000-8000-000000000028'
  AND teacher_id='56000000-0000-4000-8000-000000000006'
  AND academy_id='51000000-0000-4000-8000-000000000001';

SET LOCAL ROLE authenticated;

DO $wird033$
DECLARE
  v_count integer;
  v_student uuid := '59000000-0000-4000-8000-000000000009';
  v_other_student uuid := '7c000000-0000-4000-8000-000000000028';
BEGIN
  -- A student may edit user_metadata, including a forged admin role and academy ID.
  -- The signed subject remains this student's Auth identity; RLS must use that subject
  -- plus the canonical academy_memberships/assignment rows, never user_metadata.
  PERFORM set_config('request.jwt.claim.sub', '57000000-0000-4000-8000-000000000007', true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object(
    'sub','57000000-0000-4000-8000-000000000007',
    'role','authenticated',
    'user_metadata',jsonb_build_object(
      'role','admin',
      'academy_id','51000000-0000-4000-8000-000000000001',
      'user_id','6d000000-0000-4000-8000-000000000013'
    )
  )::text, true);

  SELECT count(*) INTO v_count FROM quran_academy.students WHERE id=v_student;
  IF v_count <> 1 THEN RAISE EXCEPTION 'student must read own student row, found %',v_count; END IF;
  SELECT count(*) INTO v_count FROM quran_academy.students WHERE id=v_other_student;
  IF v_count <> 0 THEN RAISE EXCEPTION 'forged admin user_metadata exposed another student row'; END IF;
  SELECT count(*) INTO v_count FROM quran_academy.sessions WHERE student_id=v_student;
  IF v_count < 1 THEN RAISE EXCEPTION 'student must read own session records'; END IF;
  SELECT count(*) INTO v_count FROM quran_academy.sessions WHERE student_id=v_other_student;
  IF v_count <> 0 THEN RAISE EXCEPTION 'student read another student session'; END IF;

  -- An assigned teacher also cannot promote themselves by changing user_metadata.
  PERFORM set_config('request.jwt.claim.sub', '54000000-0000-4000-8000-000000000004', true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object(
    'sub','54000000-0000-4000-8000-000000000004',
    'role','authenticated',
    'user_metadata',jsonb_build_object(
      'role','admin',
      'academy_id','51000000-0000-4000-8000-000000000001'
    )
  )::text, true);

  SELECT count(*) INTO v_count FROM quran_academy.students WHERE id=v_student;
  IF v_count <> 1 THEN RAISE EXCEPTION 'assigned teacher must read assigned student row'; END IF;
  SELECT count(*) INTO v_count FROM quran_academy.students WHERE id=v_other_student;
  IF v_count <> 0 THEN RAISE EXCEPTION 'teacher read a student outside their assignment'; END IF;
  SELECT count(*) INTO v_count FROM quran_academy.sessions WHERE student_id=v_other_student;
  IF v_count <> 0 THEN RAISE EXCEPTION 'teacher read a session outside their student assignment'; END IF;

  -- A different student cannot enumerate the first student's records by guessing IDs.
  PERFORM set_config('request.jwt.claim.sub', '7a000000-0000-4000-8000-000000000026', true);
  PERFORM set_config('request.jwt.claims', jsonb_build_object(
    'sub','7a000000-0000-4000-8000-000000000026',
    'role','authenticated',
    'user_metadata',jsonb_build_object('role','admin','academy_id','51000000-0000-4000-8000-000000000001')
  )::text, true);

  SELECT count(*) INTO v_count FROM quran_academy.students WHERE id=v_other_student;
  IF v_count <> 1 THEN RAISE EXCEPTION 'second student must read own row'; END IF;
  SELECT count(*) INTO v_count FROM quran_academy.students WHERE id=v_student;
  IF v_count <> 0 THEN RAISE EXCEPTION 'second student read another student''s row'; END IF;
  SELECT count(*) INTO v_count FROM quran_academy.sessions WHERE student_id=v_student;
  IF v_count <> 0 THEN RAISE EXCEPTION 'second student read another student''s session'; END IF;
END
$wird033$;

ROLLBACK;
