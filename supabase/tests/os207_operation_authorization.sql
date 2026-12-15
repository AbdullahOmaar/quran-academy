-- Local-only integration tests for the transactional OS-207 operation applier.
-- This file is executed only against the disposable PostgreSQL service in GitHub Actions.

INSERT INTO auth.users(id) VALUES
 ('54000000-0000-4000-8000-000000000004'),
 ('57000000-0000-4000-8000-000000000007'),
 ('60000000-0000-4000-8000-000000000010'),
 ('6d000000-0000-4000-8000-000000000013'),
 ('6e000000-0000-4000-8000-000000000014'),
 ('7a000000-0000-4000-8000-000000000026')
ON CONFLICT DO NOTHING;

INSERT INTO quran_academy.profiles(id,full_name) VALUES
 ('54000000-0000-4000-8000-000000000004','Assigned teacher'),
 ('57000000-0000-4000-8000-000000000007','Own student'),
 ('60000000-0000-4000-8000-000000000010','Guardian'),
 ('6d000000-0000-4000-8000-000000000013','Academy admin'),
 ('6e000000-0000-4000-8000-000000000014','Other teacher'),
 ('7a000000-0000-4000-8000-000000000026','Unassigned student')
ON CONFLICT DO NOTHING;

INSERT INTO quran_academy.academy_memberships(id,academy_id,user_id,role,is_active) VALUES
 ('55000000-0000-4000-8000-000000000005','51000000-0000-4000-8000-000000000001','54000000-0000-4000-8000-000000000004','teacher',true),
 ('58000000-0000-4000-8000-000000000008','51000000-0000-4000-8000-000000000001','57000000-0000-4000-8000-000000000007','student',true),
 ('61000000-0000-4000-8000-000000000011','51000000-0000-4000-8000-000000000001','60000000-0000-4000-8000-000000000010','guardian',true),
 ('6f000000-0000-4000-8000-000000000015','51000000-0000-4000-8000-000000000001','6d000000-0000-4000-8000-000000000013','admin',true),
 ('70000000-0000-4000-8000-000000000016','51000000-0000-4000-8000-000000000001','6e000000-0000-4000-8000-000000000014','teacher',true),
 ('7b000000-0000-4000-8000-000000000027','51000000-0000-4000-8000-000000000001','7a000000-0000-4000-8000-000000000026','student',true)
ON CONFLICT (academy_id,user_id) DO NOTHING;

INSERT INTO quran_academy.teachers(id,academy_id,membership_id) VALUES
 ('56000000-0000-4000-8000-000000000006','51000000-0000-4000-8000-000000000001','55000000-0000-4000-8000-000000000005'),
 ('71000000-0000-4000-8000-000000000017','51000000-0000-4000-8000-000000000001','70000000-0000-4000-8000-000000000016')
ON CONFLICT (academy_id,membership_id) DO NOTHING;
INSERT INTO quran_academy.halaqat(id,academy_id,name,teacher_id,is_active)
VALUES ('73000000-0000-4000-8000-000000000019','51000000-0000-4000-8000-000000000001','Assigned group','56000000-0000-4000-8000-000000000006',true)
ON CONFLICT (id) DO NOTHING;
INSERT INTO quran_academy.students(id,academy_id,membership_id) VALUES
 ('59000000-0000-4000-8000-000000000009','51000000-0000-4000-8000-000000000001','58000000-0000-4000-8000-000000000008'),
 ('7c000000-0000-4000-8000-000000000028','51000000-0000-4000-8000-000000000001','7b000000-0000-4000-8000-000000000027')
ON CONFLICT (academy_id,membership_id) DO NOTHING;
INSERT INTO quran_academy.enrollments(id,academy_id,student_id,halaqa_id,starts_on,status)
VALUES ('74000000-0000-4000-8000-000000000020','51000000-0000-4000-8000-000000000001','7c000000-0000-4000-8000-000000000028','73000000-0000-4000-8000-000000000019',current_date,'active')
ON CONFLICT (id) DO NOTHING;
INSERT INTO quran_academy.guardians(id,academy_id,membership_id) VALUES
 ('62000000-0000-4000-8000-000000000012','51000000-0000-4000-8000-000000000001','61000000-0000-4000-8000-000000000011')
ON CONFLICT (academy_id,membership_id) DO NOTHING;
INSERT INTO quran_academy.student_guardians(academy_id,student_id,guardian_id)
VALUES ('51000000-0000-4000-8000-000000000001','59000000-0000-4000-8000-000000000009','62000000-0000-4000-8000-000000000012')
ON CONFLICT DO NOTHING;

INSERT INTO quran_academy.quran_surahs(id,name_ar,ayah_count) VALUES (2,'البقرة',286)
ON CONFLICT (id) DO NOTHING;
INSERT INTO quran_academy.quran_ayahs(surah_id,ayah_number)
SELECT 2,n FROM generate_series(1,5) n ON CONFLICT DO NOTHING;

INSERT INTO quran_academy.sessions(
 id,academy_id,student_id,teacher_id,title,starts_at,ends_at,created_by
) VALUES
 ('63000000-0000-4000-8000-000000000013','51000000-0000-4000-8000-000000000001','59000000-0000-4000-8000-000000000009','56000000-0000-4000-8000-000000000006','Assigned session',now()+interval '1 day',now()+interval '1 day 30 minutes','54000000-0000-4000-8000-000000000004'),
 ('72000000-0000-4000-8000-000000000018','51000000-0000-4000-8000-000000000001','59000000-0000-4000-8000-000000000009','71000000-0000-4000-8000-000000000017','Other teacher session',now()+interval '2 days',now()+interval '2 days 30 minutes','6e000000-0000-4000-8000-000000000014')
ON CONFLICT (id) DO NOTHING;

CREATE OR REPLACE FUNCTION pg_temp.os207_apply_test(
  p_operation_id uuid,
  p_actor uuid,
  p_type text,
  p_entity_id uuid,
  p_data jsonb
) RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE v_queue_id uuid; v_result text;
BEGIN
  INSERT INTO quran_academy.offline_operations(
    academy_id,client_operation_id,operation_type,payload,created_by,status,claimed_by
  ) VALUES (
    '51000000-0000-4000-8000-000000000001',p_operation_id,p_type,
    jsonb_build_object('version',1,'entity_id',p_entity_id,'data',p_data),
    p_actor,'processing','role-test'
  ) RETURNING id INTO v_queue_id;
  v_result := quran_academy.apply_claimed_academy_operation(v_queue_id,'role-test');
  RETURN v_result;
END;
$$;

DO $$
DECLARE v_result text; v_queue_id uuid; v_count integer;
BEGIN
  -- Assigned teacher can schedule their own student; student cannot schedule.
  v_result := pg_temp.os207_apply_test(
    '66000000-0000-4000-8000-000000000006','54000000-0000-4000-8000-000000000004',
    'session.schedule','64000000-0000-4000-8000-000000000004',
    jsonb_build_object('studentId','7c000000-0000-4000-8000-000000000028','teacherId','56000000-0000-4000-8000-000000000006','title','Typed teacher session','startsAt',now()+interval '3 days','endsAt',now()+interval '3 days 30 minutes','mode','hybrid')
  );
  IF v_result <> 'applied' THEN RAISE EXCEPTION 'assigned teacher schedule should apply, got %',v_result; END IF;

  -- A different active teacher in the same academy cannot schedule for a student
  -- unless an active enrollment or non-cancelled session assigns that student to them.
  v_result := pg_temp.os207_apply_test(
    '75000000-0000-4000-8000-000000000021','6e000000-0000-4000-8000-000000000014',
    'session.schedule','76000000-0000-4000-8000-000000000022',
    jsonb_build_object('studentId','7c000000-0000-4000-8000-000000000028','teacherId','71000000-0000-4000-8000-000000000017','title','Forbidden unassigned teacher session','startsAt',now()+interval '6 days','endsAt',now()+interval '6 days 30 minutes','mode','online')
  );
  IF v_result <> 'conflict' THEN RAISE EXCEPTION 'unassigned teacher schedule must be denied, got %',v_result; END IF;

  v_result := pg_temp.os207_apply_test(
    '67000000-0000-4000-8000-000000000007','57000000-0000-4000-8000-000000000007',
    'session.schedule','65000000-0000-4000-8000-000000000005',
    jsonb_build_object('studentId','59000000-0000-4000-8000-000000000009','teacherId','56000000-0000-4000-8000-000000000006','title','Forbidden student session','startsAt',now()+interval '4 days','endsAt',now()+interval '4 days 30 minutes','mode','online')
  );
  IF v_result <> 'conflict' THEN RAISE EXCEPTION 'student schedule must be denied, got %',v_result; END IF;

  -- An assigned teacher can mark attendance; a teacher outside the session assignment cannot.
  v_result := pg_temp.os207_apply_test(
    '68000000-0000-4000-8000-000000000008','54000000-0000-4000-8000-000000000004',
    'attendance.mark','66000000-0000-4000-8000-000000000006',
    jsonb_build_object('sessionId','63000000-0000-4000-8000-000000000013','studentId','59000000-0000-4000-8000-000000000009','status','present')
  );
  IF v_result <> 'applied' THEN RAISE EXCEPTION 'assigned teacher attendance should apply, got %',v_result; END IF;

  v_result := pg_temp.os207_apply_test(
    '69000000-0000-4000-8000-000000000009','6e000000-0000-4000-8000-000000000014',
    'attendance.mark','67000000-0000-4000-8000-000000000007',
    jsonb_build_object('sessionId','63000000-0000-4000-8000-000000000013','studentId','59000000-0000-4000-8000-000000000009','status','absent')
  );
  IF v_result <> 'conflict' THEN RAISE EXCEPTION 'unassigned teacher attendance must be denied, got %',v_result; END IF;

  v_result := pg_temp.os207_apply_test(
    '6a000000-0000-4000-8000-000000000010','60000000-0000-4000-8000-000000000010',
    'attendance.mark','68000000-0000-4000-8000-000000000008',
    jsonb_build_object('sessionId','63000000-0000-4000-8000-000000000013','studentId','59000000-0000-4000-8000-000000000009','status','late')
  );
  IF v_result <> 'conflict' THEN RAISE EXCEPTION 'guardian attendance must be denied, got %',v_result; END IF;

  -- Student self-submission is allowed only for the linked session; guardian cannot submit.
  v_result := pg_temp.os207_apply_test(
    '6b000000-0000-4000-8000-000000000011','57000000-0000-4000-8000-000000000007',
    'recitation.submit','6c000000-0000-4000-8000-000000000012',
    jsonb_build_object(
      'sessionId','63000000-0000-4000-8000-000000000013','studentId','59000000-0000-4000-8000-000000000009',
      'recordType','memorization','riwayahCode','hafs','surahName','البقرة','verseRange','الآيات 1 – 5',
      'notes','local role test','homework','',
      'assessment',jsonb_build_object('overallScore',5,'memorizationScore',5,'tajweedScore',4,'fluencyScore',5,'focusScore',4,'improvementNotes','test')
    )
  );
  IF v_result <> 'applied' THEN RAISE EXCEPTION 'student self recitation should apply, got %',v_result; END IF;

  v_result := pg_temp.os207_apply_test(
    '6d000000-0000-4000-8000-000000000013','60000000-0000-4000-8000-000000000010',
    'recitation.submit','6e000000-0000-4000-8000-000000000014',
    jsonb_build_object('sessionId','63000000-0000-4000-8000-000000000013','studentId','59000000-0000-4000-8000-000000000009','recordType','memorization','riwayahCode','hafs','surahName','البقرة','verseRange','1-5')
  );
  IF v_result <> 'conflict' THEN RAISE EXCEPTION 'guardian recitation must be denied, got %',v_result; END IF;

  -- Replay the exact stable operation IDs: no duplicate sessions, attendance or recitation rows.
  SELECT id INTO v_queue_id FROM quran_academy.offline_operations
  WHERE client_operation_id='66000000-0000-4000-8000-000000000006';
  UPDATE quran_academy.offline_operations SET status='processing',claimed_by='role-test-replay' WHERE id=v_queue_id;
  v_result := quran_academy.apply_claimed_academy_operation(v_queue_id,'role-test-replay');
  IF v_result <> 'applied' THEN RAISE EXCEPTION 'session replay should be idempotent, got %',v_result; END IF;

  SELECT id INTO v_queue_id FROM quran_academy.offline_operations
  WHERE client_operation_id='68000000-0000-4000-8000-000000000008';
  UPDATE quran_academy.offline_operations SET status='processing',claimed_by='role-test-replay' WHERE id=v_queue_id;
  v_result := quran_academy.apply_claimed_academy_operation(v_queue_id,'role-test-replay');
  IF v_result <> 'applied' THEN RAISE EXCEPTION 'attendance replay should be idempotent, got %',v_result; END IF;

  SELECT id INTO v_queue_id FROM quran_academy.offline_operations
  WHERE client_operation_id='6b000000-0000-4000-8000-000000000011';
  UPDATE quran_academy.offline_operations SET status='processing',claimed_by='role-test-replay' WHERE id=v_queue_id;
  v_result := quran_academy.apply_claimed_academy_operation(v_queue_id,'role-test-replay');
  IF v_result <> 'applied' THEN RAISE EXCEPTION 'recitation replay should be idempotent, got %',v_result; END IF;

  -- Admin can schedule within the academy tenant.
  v_result := pg_temp.os207_apply_test(
    '6f000000-0000-4000-8000-000000000015','6d000000-0000-4000-8000-000000000013',
    'session.schedule','70000000-0000-4000-8000-000000000016',
    jsonb_build_object('studentId','59000000-0000-4000-8000-000000000009','teacherId','56000000-0000-4000-8000-000000000006','title','Admin scheduled session','startsAt',now()+interval '5 days','endsAt',now()+interval '5 days 30 minutes','mode','online')
  );
  IF v_result <> 'applied' THEN RAISE EXCEPTION 'admin schedule should apply, got %',v_result; END IF;

  SELECT count(*) INTO v_count FROM quran_academy.sessions
  WHERE academy_id='51000000-0000-4000-8000-000000000001' AND client_operation_id='66000000-0000-4000-8000-000000000006';
  IF v_count <> 1 THEN RAISE EXCEPTION 'session replay created duplicate rows, got %',v_count; END IF;
  SELECT count(*) INTO v_count FROM quran_academy.attendance
  WHERE academy_id='51000000-0000-4000-8000-000000000001' AND session_id='63000000-0000-4000-8000-000000000013';
  IF v_count <> 1 THEN RAISE EXCEPTION 'attendance should be one row after idempotent command, got %',v_count; END IF;
  SELECT count(*) INTO v_count FROM quran_academy.learning_records
  WHERE academy_id='51000000-0000-4000-8000-000000000001' AND client_operation_id='6b000000-0000-4000-8000-000000000011';
  IF v_count <> 1 THEN RAISE EXCEPTION 'recitation should be one normalized row, got %',v_count; END IF;
  SELECT count(*) INTO v_count FROM quran_academy.recitation_assessments
  WHERE academy_id='51000000-0000-4000-8000-000000000001' AND client_operation_id='6b000000-0000-4000-8000-000000000011';
  IF v_count <> 1 THEN RAISE EXCEPTION 'recitation assessment should be one row, got %',v_count; END IF;
END;
$$;

-- OS-209: meeting provider and URL are persisted together; provider/host mismatch is rejected.
DO $$
DECLARE v_result text; v_url text; v_provider text;
BEGIN
  v_result := pg_temp.os207_apply_test(
    '81000000-0000-4000-8000-000000000001','6d000000-0000-4000-8000-000000000013',
    'session.schedule','81000000-0000-4000-8000-000000000002',
    jsonb_build_object('studentId','59000000-0000-4000-8000-000000000009','teacherId','56000000-0000-4000-8000-000000000006','title','Zoom provider persistence','startsAt',now()+interval '8 days','endsAt',now()+interval '8 days 30 minutes','mode','online','meetingProvider','zoom','meetingUrl','https://zoom.us/j/987654321')
  );
  IF v_result <> 'applied' THEN RAISE EXCEPTION 'valid Zoom session should apply, got %',v_result; END IF;
  SELECT meeting_url,meeting_provider INTO v_url,v_provider FROM quran_academy.sessions WHERE id='81000000-0000-4000-8000-000000000002';
  IF v_url <> 'https://zoom.us/j/987654321' OR v_provider <> 'zoom' THEN RAISE EXCEPTION 'Zoom provider/link not persisted: %, %',v_url,v_provider; END IF;

  v_result := pg_temp.os207_apply_test(
    '81000000-0000-4000-8000-000000000003','6d000000-0000-4000-8000-000000000013',
    'session.schedule','81000000-0000-4000-8000-000000000004',
    jsonb_build_object('studentId','59000000-0000-4000-8000-000000000009','teacherId','56000000-0000-4000-8000-000000000006','title','Meet provider persistence','startsAt',now()+interval '9 days','endsAt',now()+interval '9 days 30 minutes','mode','hybrid','meetingProvider','meet','meetingUrl','https://meet.google.com/abc-defg-hij')
  );
  IF v_result <> 'applied' THEN RAISE EXCEPTION 'valid Google Meet session should apply, got %',v_result; END IF;
  SELECT meeting_url,meeting_provider INTO v_url,v_provider FROM quran_academy.sessions WHERE id='81000000-0000-4000-8000-000000000004';
  IF v_url <> 'https://meet.google.com/abc-defg-hij' OR v_provider <> 'meet' THEN RAISE EXCEPTION 'Google Meet provider/link not persisted: %, %',v_url,v_provider; END IF;

  v_result := pg_temp.os207_apply_test(
    '81000000-0000-4000-8000-000000000005','6d000000-0000-4000-8000-000000000013',
    'session.schedule','81000000-0000-4000-8000-000000000006',
    jsonb_build_object('studentId','59000000-0000-4000-8000-000000000009','teacherId','56000000-0000-4000-8000-000000000006','title','Mismatched meeting provider','startsAt',now()+interval '10 days','endsAt',now()+interval '10 days 30 minutes','mode','online','meetingProvider','meet','meetingUrl','https://zoom.us/j/123456789')
  );
  IF v_result <> 'conflict' THEN RAISE EXCEPTION 'provider/host mismatch must be rejected, got %',v_result; END IF;
END $$;
-- OS-208: two teachers assigned to the same student must remain isolated to their own thread.
INSERT INTO quran_academy.conversations(id,academy_id,student_id,teacher_id) VALUES
 ('7d000000-0000-4000-8000-000000000029','51000000-0000-4000-8000-000000000001','59000000-0000-4000-8000-000000000009','56000000-0000-4000-8000-000000000006'),
 ('7e000000-0000-4000-8000-000000000030','51000000-0000-4000-8000-000000000001','59000000-0000-4000-8000-000000000009','71000000-0000-4000-8000-000000000017')
ON CONFLICT (academy_id,student_id,teacher_id) DO NOTHING;
INSERT INTO quran_academy.messages(id,academy_id,conversation_id,sender_id,body) VALUES
 ('7f000000-0000-4000-8000-000000000031','51000000-0000-4000-8000-000000000001','7d000000-0000-4000-8000-000000000029','54000000-0000-4000-8000-000000000004','Teacher one private thread'),
 ('80000000-0000-4000-8000-000000000032','51000000-0000-4000-8000-000000000001','7e000000-0000-4000-8000-000000000030','6e000000-0000-4000-8000-000000000014','Teacher two private thread')
ON CONFLICT (id) DO NOTHING;

SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','54000000-0000-4000-8000-000000000004',false);
DO $$
DECLARE v_count integer;
BEGIN
  SELECT count(*) INTO v_count FROM quran_academy.conversations
  WHERE id IN ('7d000000-0000-4000-8000-000000000029','7e000000-0000-4000-8000-000000000030');
  IF v_count <> 1 THEN RAISE EXCEPTION 'Teacher one must read only their own conversation, found %',v_count; END IF;
  SELECT count(*) INTO v_count FROM quran_academy.messages
  WHERE conversation_id IN ('7d000000-0000-4000-8000-000000000029','7e000000-0000-4000-8000-000000000030');
  IF v_count <> 1 THEN RAISE EXCEPTION 'Teacher one must read only their own conversation messages, found %',v_count; END IF;
  BEGIN
    INSERT INTO quran_academy.messages(academy_id,conversation_id,sender_id,body)
    VALUES ('51000000-0000-4000-8000-000000000001','7e000000-0000-4000-8000-000000000030','54000000-0000-4000-8000-000000000004','cross-thread write denied');
    RAISE EXCEPTION 'Teacher one must not write to teacher two conversation';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
END $$;
RESET ROLE;

SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','6e000000-0000-4000-8000-000000000014',false);
DO $$
DECLARE v_count integer;
BEGIN
  SELECT count(*) INTO v_count FROM quran_academy.conversations
  WHERE id IN ('7d000000-0000-4000-8000-000000000029','7e000000-0000-4000-8000-000000000030');
  IF v_count <> 1 THEN RAISE EXCEPTION 'Teacher two must read only their own conversation, found %',v_count; END IF;
  SELECT count(*) INTO v_count FROM quran_academy.messages
  WHERE conversation_id IN ('7d000000-0000-4000-8000-000000000029','7e000000-0000-4000-8000-000000000030');
  IF v_count <> 1 THEN RAISE EXCEPTION 'Teacher two must read only their own conversation messages, found %',v_count; END IF;
  BEGIN
    INSERT INTO quran_academy.messages(academy_id,conversation_id,sender_id,body)
    VALUES ('51000000-0000-4000-8000-000000000001','7d000000-0000-4000-8000-000000000029','6e000000-0000-4000-8000-000000000014','cross-thread write denied');
    RAISE EXCEPTION 'Teacher two must not write to teacher one conversation';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
END $$;
RESET ROLE;


-- A withdrawn enrollment must not be treated as an active teacher/student assignment.
INSERT INTO quran_academy.halaqat(id,academy_id,name,teacher_id,is_active)
VALUES ('82000000-0000-4000-8000-000000000001','51000000-0000-4000-8000-000000000001','Former teacher group','71000000-0000-4000-8000-000000000017',true)
ON CONFLICT (id) DO NOTHING;
INSERT INTO quran_academy.enrollments(id,academy_id,student_id,halaqa_id,starts_on,status)
VALUES ('82000000-0000-4000-8000-000000000002','51000000-0000-4000-8000-000000000001','7c000000-0000-4000-8000-000000000028','82000000-0000-4000-8000-000000000001',current_date,'withdrawn')
ON CONFLICT (id) DO NOTHING;
DO $$
DECLARE v_result text;
BEGIN
  v_result := pg_temp.os207_apply_test(
    '82000000-0000-4000-8000-000000000003','6e000000-0000-4000-8000-000000000014',
    'session.schedule','82000000-0000-4000-8000-000000000004',
    jsonb_build_object('studentId','7c000000-0000-4000-8000-000000000028','teacherId','71000000-0000-4000-8000-000000000017','title','Withdrawn enrollment must not grant access','startsAt',now()+interval '11 days','endsAt',now()+interval '11 days 30 minutes','mode','online')
  );
  IF v_result <> 'conflict' THEN RAISE EXCEPTION 'withdrawn enrollment must not authorize teacher scheduling, got %',v_result; END IF;
END $$;
