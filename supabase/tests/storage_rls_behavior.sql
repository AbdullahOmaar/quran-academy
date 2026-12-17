-- Exercise the actual profile-media and homework-private Storage policies
-- against a disposable Storage-compatible PostgreSQL fixture.
BEGIN;

-- A separate academy proves the homework object path is tenant-bound.
INSERT INTO auth.users(id,email) VALUES
 ('91000000-0000-4000-8000-000000000001','storage-student-b@example.test'),
 ('92000000-0000-4000-8000-000000000002','storage-teacher-b@example.test'),
 ('93000000-0000-4000-8000-000000000003','storage-unassigned-teacher@example.test')
ON CONFLICT DO NOTHING;

INSERT INTO quran_academy.profiles(id,full_name) VALUES
 ('91000000-0000-4000-8000-000000000001','Storage academy B student'),
 ('92000000-0000-4000-8000-000000000002','Storage academy B teacher'),
 ('93000000-0000-4000-8000-000000000003','Unassigned storage teacher')
ON CONFLICT DO NOTHING;

INSERT INTO quran_academy.academies(id,name,slug)
VALUES ('94000000-0000-4000-8000-000000000004','Storage isolation academy','storage-isolation-academy')
ON CONFLICT (id) DO NOTHING;

INSERT INTO quran_academy.academy_memberships(id,academy_id,user_id,role,is_active) VALUES
 ('95000000-0000-4000-8000-000000000005','94000000-0000-4000-8000-000000000004','91000000-0000-4000-8000-000000000001','student',true),
 ('96000000-0000-4000-8000-000000000006','94000000-0000-4000-8000-000000000004','92000000-0000-4000-8000-000000000002','teacher',true),
 ('97000000-0000-4000-8000-000000000007','51000000-0000-4000-8000-000000000001','93000000-0000-4000-8000-000000000003','teacher',true)
ON CONFLICT (academy_id,user_id) DO NOTHING;

INSERT INTO quran_academy.students(id,academy_id,membership_id)
VALUES ('98000000-0000-4000-8000-000000000008','94000000-0000-4000-8000-000000000004','95000000-0000-4000-8000-000000000005')
ON CONFLICT (academy_id,membership_id) DO NOTHING;

INSERT INTO quran_academy.teachers(id,academy_id,membership_id) VALUES
 ('99000000-0000-4000-8000-000000000009','94000000-0000-4000-8000-000000000004','96000000-0000-4000-8000-000000000006'),
 ('9a000000-0000-4000-8000-000000000010','51000000-0000-4000-8000-000000000001','97000000-0000-4000-8000-000000000007')
ON CONFLICT (academy_id,membership_id) DO NOTHING;

-- Keep the two same-academy students assigned to distinct teachers for the
-- negative teacher-read test. The own-student session for teacher 560 remains.
INSERT INTO quran_academy.halaqat(id,academy_id,name,teacher_id,is_active)
VALUES ('9b000000-0000-4000-8000-000000000011','51000000-0000-4000-8000-000000000001','Storage other teacher group','71000000-0000-4000-8000-000000000017',true)
ON CONFLICT (id) DO NOTHING;
UPDATE quran_academy.enrollments
SET halaqa_id='9b000000-0000-4000-8000-000000000011'
WHERE academy_id='51000000-0000-4000-8000-000000000001'
  AND student_id='7c000000-0000-4000-8000-000000000028'
  AND status='active';
DELETE FROM quran_academy.sessions
WHERE academy_id='51000000-0000-4000-8000-000000000001'
  AND student_id='7c000000-0000-4000-8000-000000000028'
  AND teacher_id='56000000-0000-4000-8000-000000000006';

INSERT INTO quran_academy.homework_assignments(
 id,academy_id,student_id,teacher_id,title,due_at,status
) VALUES
 ('9c000000-0000-4000-8000-000000000012','51000000-0000-4000-8000-000000000001','59000000-0000-4000-8000-000000000009','56000000-0000-4000-8000-000000000006','Own assigned homework',now()+interval '3 days','assigned'),
 ('9d000000-0000-4000-8000-000000000013','51000000-0000-4000-8000-000000000001','7c000000-0000-4000-8000-000000000028','71000000-0000-4000-8000-000000000017','Other student homework',now()+interval '3 days','assigned'),
 ('9e000000-0000-4000-8000-000000000014','51000000-0000-4000-8000-000000000001','59000000-0000-4000-8000-000000000009','56000000-0000-4000-8000-000000000006','Closed homework',now()+interval '3 days','closed'),
 ('9f000000-0000-4000-8000-000000000015','94000000-0000-4000-8000-000000000004','98000000-0000-4000-8000-000000000008','99000000-0000-4000-8000-000000000009','Other academy homework',now()+interval '3 days','assigned')
ON CONFLICT (id) DO NOTHING;

-- Seed stored object metadata as the database owner; authenticated roles below
-- can only observe/mutate rows permitted by the real Storage RLS policies.
INSERT INTO storage.objects(bucket_id,name,owner_id) VALUES
 ('profile-media','57000000-0000-4000-8000-000000000007/avatar.png','57000000-0000-4000-8000-000000000007'),
 ('profile-media','7a000000-0000-4000-8000-000000000026/avatar.png','7a000000-0000-4000-8000-000000000026'),
 ('profile-media','57000000-0000-4000-8000-000000000007/delete-me.png','57000000-0000-4000-8000-000000000007'),
 ('homework-private','51000000-0000-4000-8000-000000000001/59000000-0000-4000-8000-000000000009/9c000000-0000-4000-8000-000000000012/answer.pdf','57000000-0000-4000-8000-000000000007'),
 ('homework-private','51000000-0000-4000-8000-000000000001/7c000000-0000-4000-8000-000000000028/9d000000-0000-4000-8000-000000000013/answer.pdf','7a000000-0000-4000-8000-000000000026'),
 ('homework-private','51000000-0000-4000-8000-000000000001/59000000-0000-4000-8000-000000000009/9c000000-0000-4000-8000-000000000012/delete-me.pdf','57000000-0000-4000-8000-000000000007'),
 ('homework-private','94000000-0000-4000-8000-000000000004/98000000-0000-4000-8000-000000000008/9f000000-0000-4000-8000-000000000015/answer.pdf','91000000-0000-4000-8000-000000000001')
ON CONFLICT (bucket_id,name) DO NOTHING;

DO $bucket_config$
DECLARE v_public boolean; v_limit bigint; v_mimes text[];
BEGIN
  SELECT public,file_size_limit,allowed_mime_types INTO v_public,v_limit,v_mimes
  FROM storage.buckets WHERE id='profile-media';
  IF NOT FOUND OR v_public OR v_limit<>3145728 OR NOT ('image/avif'=ANY(v_mimes)) THEN
    RAISE EXCEPTION 'profile-media bucket must be private, 3 MiB and image MIME constrained';
  END IF;
  SELECT public,file_size_limit,allowed_mime_types INTO v_public,v_limit,v_mimes
  FROM storage.buckets WHERE id='homework-private';
  IF NOT FOUND OR v_public OR v_limit<>10485760 OR NOT ('application/pdf'=ANY(v_mimes)) OR NOT ('audio/webm'=ANY(v_mimes)) THEN
    RAISE EXCEPTION 'homework-private bucket must be private, 10 MiB and allow only configured homework MIME types';
  END IF;
  IF has_table_privilege('anon','storage.objects','SELECT')
     OR has_table_privilege('anon','storage.objects','INSERT')
     OR has_table_privilege('anon','storage.objects','UPDATE')
     OR has_table_privilege('anon','storage.objects','DELETE') THEN
    RAISE EXCEPTION 'anon must not have direct Storage object table privileges';
  END IF;
END
$bucket_config$;

SET LOCAL ROLE authenticated;
DO $student_a$
DECLARE v_count integer; v_rows integer;
BEGIN
  PERFORM set_config('request.jwt.claim.sub','57000000-0000-4000-8000-000000000007',true);

  SELECT count(*) INTO v_count FROM storage.objects
  WHERE bucket_id='profile-media' AND name='57000000-0000-4000-8000-000000000007/avatar.png';
  IF v_count<>1 THEN RAISE EXCEPTION 'profile owner must read own avatar, got %',v_count; END IF;
  SELECT count(*) INTO v_count FROM storage.objects
  WHERE bucket_id='profile-media' AND name='7a000000-0000-4000-8000-000000000026/avatar.png';
  IF v_count<>0 THEN RAISE EXCEPTION 'profile owner read another account avatar'; END IF;

  INSERT INTO storage.objects(bucket_id,name,owner_id)
  VALUES ('profile-media','57000000-0000-4000-8000-000000000007/new-avatar.webp','57000000-0000-4000-8000-000000000007');
  BEGIN
    INSERT INTO storage.objects(bucket_id,name,owner_id)
    VALUES ('profile-media','7a000000-0000-4000-8000-000000000026/hijack.webp','57000000-0000-4000-8000-000000000007');
    RAISE EXCEPTION 'profile owner must not insert into another account folder';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  UPDATE storage.objects
  SET name='57000000-0000-4000-8000-000000000007/renamed-avatar.png'
  WHERE bucket_id='profile-media' AND name='57000000-0000-4000-8000-000000000007/avatar.png';
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows<>1 THEN RAISE EXCEPTION 'profile owner must update an object inside their own folder'; END IF;
  BEGIN
    UPDATE storage.objects
    SET name='7a000000-0000-4000-8000-000000000026/renamed-avatar.png'
    WHERE bucket_id='profile-media' AND name='57000000-0000-4000-8000-000000000007/renamed-avatar.png';
    RAISE EXCEPTION 'profile owner must not move an object into another account folder';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  SELECT count(*) INTO v_count FROM storage.objects
  WHERE bucket_id='homework-private'
    AND name='51000000-0000-4000-8000-000000000001/59000000-0000-4000-8000-000000000009/9c000000-0000-4000-8000-000000000012/answer.pdf';
  IF v_count<>1 THEN RAISE EXCEPTION 'student must read own homework attachment'; END IF;
  SELECT count(*) INTO v_count FROM storage.objects
  WHERE bucket_id='homework-private'
    AND name LIKE '51000000-0000-4000-8000-000000000001/7c000000-0000-4000-8000-000000000028/%';
  IF v_count<>0 THEN RAISE EXCEPTION 'student read another student homework attachment'; END IF;
  SELECT count(*) INTO v_count FROM storage.objects
  WHERE bucket_id='homework-private'
    AND name LIKE '94000000-0000-4000-8000-000000000004/%';
  IF v_count<>0 THEN RAISE EXCEPTION 'student read an attachment from another academy'; END IF;

  INSERT INTO storage.objects(bucket_id,name,owner_id)
  VALUES ('homework-private','51000000-0000-4000-8000-000000000001/59000000-0000-4000-8000-000000000009/9c000000-0000-4000-8000-000000000012/new-answer.pdf','57000000-0000-4000-8000-000000000007');
  BEGIN
    INSERT INTO storage.objects(bucket_id,name,owner_id)
    VALUES ('homework-private','51000000-0000-4000-8000-000000000001/7c000000-0000-4000-8000-000000000028/9d000000-0000-4000-8000-000000000013/forbidden.pdf','57000000-0000-4000-8000-000000000007');
    RAISE EXCEPTION 'student must not upload to another student assignment';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    INSERT INTO storage.objects(bucket_id,name,owner_id)
    VALUES ('homework-private','51000000-0000-4000-8000-000000000001/59000000-0000-4000-8000-000000000009/9e000000-0000-4000-8000-000000000014/closed.pdf','57000000-0000-4000-8000-000000000007');
    RAISE EXCEPTION 'closed assignment must reject new attachment uploads';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    INSERT INTO storage.objects(bucket_id,name,owner_id)
    VALUES ('homework-private','94000000-0000-4000-8000-000000000004/98000000-0000-4000-8000-000000000008/9f000000-0000-4000-8000-000000000015/cross-tenant.pdf','57000000-0000-4000-8000-000000000007');
    RAISE EXCEPTION 'student must not upload into another academy path';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  DELETE FROM storage.objects
  WHERE bucket_id='profile-media' AND name='57000000-0000-4000-8000-000000000007/delete-me.png';
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows<>1 THEN RAISE EXCEPTION 'profile owner must delete their own object'; END IF;
  DELETE FROM storage.objects
  WHERE bucket_id='profile-media' AND name='7a000000-0000-4000-8000-000000000026/avatar.png';
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows<>0 THEN RAISE EXCEPTION 'profile owner deleted another account object'; END IF;
  DELETE FROM storage.objects
  WHERE bucket_id='homework-private' AND name='51000000-0000-4000-8000-000000000001/59000000-0000-4000-8000-000000000009/9c000000-0000-4000-8000-000000000012/delete-me.pdf';
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows<>1 THEN RAISE EXCEPTION 'student must delete own homework attachment'; END IF;
  DELETE FROM storage.objects
  WHERE bucket_id='homework-private' AND name='51000000-0000-4000-8000-000000000001/7c000000-0000-4000-8000-000000000028/9d000000-0000-4000-8000-000000000013/answer.pdf';
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows<>0 THEN RAISE EXCEPTION 'student deleted another student homework attachment'; END IF;
END
$student_a$;
RESET ROLE;

SET LOCAL ROLE authenticated;
DO $assigned_teacher$
DECLARE v_count integer;
BEGIN
  PERFORM set_config('request.jwt.claim.sub','54000000-0000-4000-8000-000000000004',true);
  SELECT count(*) INTO v_count FROM storage.objects
  WHERE bucket_id='homework-private'
    AND name LIKE '51000000-0000-4000-8000-000000000001/59000000-0000-4000-8000-000000000009/9c000000-0000-4000-8000-000000000012/%';
  IF v_count<>2 THEN RAISE EXCEPTION 'assigned teacher must read only their student homework attachments, got %',v_count; END IF;
  SELECT count(*) INTO v_count FROM storage.objects
  WHERE bucket_id='homework-private'
    AND name LIKE '51000000-0000-4000-8000-000000000001/7c000000-0000-4000-8000-000000000028/%';
  IF v_count<>0 THEN RAISE EXCEPTION 'assigned teacher read another teacher student attachment'; END IF;
END
$assigned_teacher$;
RESET ROLE;

SET LOCAL ROLE authenticated;
DO $unassigned_teacher$
DECLARE v_count integer;
BEGIN
  PERFORM set_config('request.jwt.claim.sub','93000000-0000-4000-8000-000000000003',true);
  SELECT count(*) INTO v_count FROM storage.objects WHERE bucket_id='homework-private';
  IF v_count<>0 THEN RAISE EXCEPTION 'unassigned teacher enumerated homework attachments'; END IF;
END
$unassigned_teacher$;
RESET ROLE;

SET LOCAL ROLE authenticated;
DO $academy_admin$
DECLARE v_count integer;
BEGIN
  PERFORM set_config('request.jwt.claim.sub','6d000000-0000-4000-8000-000000000013',true);
  SELECT count(*) INTO v_count FROM storage.objects
  WHERE bucket_id='homework-private'
    AND name LIKE '51000000-0000-4000-8000-000000000001/%';
  IF v_count<>3 THEN RAISE EXCEPTION 'academy admin must read academy homework attachments, got %',v_count; END IF;
  SELECT count(*) INTO v_count FROM storage.objects
  WHERE bucket_id='homework-private'
    AND name LIKE '94000000-0000-4000-8000-000000000004/%';
  IF v_count<>0 THEN RAISE EXCEPTION 'academy admin read another academy attachment'; END IF;
  SELECT count(*) INTO v_count FROM storage.objects
  WHERE bucket_id='profile-media' AND name='57000000-0000-4000-8000-000000000007/renamed-avatar.png';
  IF v_count<>0 THEN RAISE EXCEPTION 'academy admin must not bypass per-account profile media folder privacy'; END IF;
END
$academy_admin$;
RESET ROLE;

SET LOCAL ROLE authenticated;
DO $student_b$
DECLARE v_count integer;
BEGIN
  PERFORM set_config('request.jwt.claim.sub','7a000000-0000-4000-8000-000000000026',true);
  SELECT count(*) INTO v_count FROM storage.objects
  WHERE bucket_id='homework-private'
    AND name LIKE '51000000-0000-4000-8000-000000000001/7c000000-0000-4000-8000-000000000028/9d000000-0000-4000-8000-000000000013/%';
  IF v_count<>1 THEN RAISE EXCEPTION 'second student must read own homework attachment'; END IF;
  SELECT count(*) INTO v_count FROM storage.objects
  WHERE bucket_id='homework-private'
    AND name LIKE '51000000-0000-4000-8000-000000000001/59000000-0000-4000-8000-000000000009/%';
  IF v_count<>0 THEN RAISE EXCEPTION 'second student read first student homework attachment'; END IF;
  SELECT count(*) INTO v_count FROM storage.objects
  WHERE bucket_id='profile-media' AND name='7a000000-0000-4000-8000-000000000026/avatar.png';
  IF v_count<>1 THEN RAISE EXCEPTION 'second account must read its own profile media'; END IF;
END
$student_b$;
RESET ROLE;

SET LOCAL ROLE authenticated;
DO $academy_b_student$
DECLARE v_count integer;
BEGIN
  PERFORM set_config('request.jwt.claim.sub','91000000-0000-4000-8000-000000000001',true);
  SELECT count(*) INTO v_count FROM storage.objects
  WHERE bucket_id='homework-private'
    AND name LIKE '94000000-0000-4000-8000-000000000004/98000000-0000-4000-8000-000000000008/9f000000-0000-4000-8000-000000000015/%';
  IF v_count<>1 THEN RAISE EXCEPTION 'academy B student must read own homework attachment'; END IF;
  SELECT count(*) INTO v_count FROM storage.objects
  WHERE bucket_id='homework-private'
    AND name LIKE '51000000-0000-4000-8000-000000000001/%';
  IF v_count<>0 THEN RAISE EXCEPTION 'academy B student read academy A attachments'; END IF;
END
$academy_b_student$;
RESET ROLE;

ROLLBACK;
