-- OS-209: meeting join eligibility must map auth.uid() through the session's
-- exact active student/teacher membership. Runs only against disposable CI PostgreSQL.
BEGIN;

DO $os209$
DECLARE
  v_result jsonb;
  v_session_id uuid := '63000000-0000-4000-8000-000000000013';
  v_academy_id uuid := '51000000-0000-4000-8000-000000000001';
  v_join_url text := 'https://zoom.us/j/123456789';
  v_function text := 'quran_academy.academy_session_meeting_join_eligibility(uuid, uuid)';
BEGIN
  IF NOT has_function_privilege('authenticated', v_function, 'EXECUTE') THEN
    RAISE EXCEPTION 'authenticated must be able to execute meeting eligibility RPC';
  END IF;
  IF has_function_privilege('anon', v_function, 'EXECUTE') THEN
    RAISE EXCEPTION 'anon must not be able to execute meeting eligibility RPC';
  END IF;

  UPDATE quran_academy.sessions
     SET starts_at = now() - interval '5 minutes',
         ends_at = now() + interval '25 minutes',
         mode = 'online',
         status = 'planned',
         meeting_provider = 'zoom',
         meeting_url = v_join_url
   WHERE academy_id = v_academy_id AND id = v_session_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'OS-207 assigned-session fixture is missing';
  END IF;

  -- The session stores quran_academy.students.id, not auth.users.id.
  PERFORM set_config('request.jwt.claim.sub', '57000000-0000-4000-8000-000000000007', true);
  v_result := quran_academy.academy_session_meeting_join_eligibility(v_academy_id, v_session_id);
  IF coalesce((v_result->>'eligible')::boolean, false) IS NOT TRUE
     OR v_result->>'join_url' IS DISTINCT FROM v_join_url THEN
    RAISE EXCEPTION 'assigned student must receive the eligible join URL: %', v_result;
  END IF;

  -- The session stores quran_academy.teachers.id, not auth.users.id.
  PERFORM set_config('request.jwt.claim.sub', '54000000-0000-4000-8000-000000000004', true);
  v_result := quran_academy.academy_session_meeting_join_eligibility(v_academy_id, v_session_id);
  IF coalesce((v_result->>'eligible')::boolean, false) IS NOT TRUE
     OR v_result->>'join_url' IS DISTINCT FROM v_join_url THEN
    RAISE EXCEPTION 'assigned teacher must receive the eligible join URL: %', v_result;
  END IF;

  -- This teacher has another session with the same student, but is not this
  -- session's teacher. Authorization must be bound to the exact session row.
  PERFORM set_config('request.jwt.claim.sub', '6e000000-0000-4000-8000-000000000014', true);
  v_result := quran_academy.academy_session_meeting_join_eligibility(v_academy_id, v_session_id);
  IF coalesce((v_result->>'eligible')::boolean, false)
     OR v_result->>'join_url' IS NOT NULL
     OR v_result->>'provider' IS NOT NULL
     OR coalesce((v_result->>'link_configured')::boolean, true) THEN
    RAISE EXCEPTION 'unassigned teacher must not learn meeting details: %', v_result;
  END IF;

  -- Another active student in the same academy cannot open this session.
  PERFORM set_config('request.jwt.claim.sub', '7a000000-0000-4000-8000-000000000026', true);
  v_result := quran_academy.academy_session_meeting_join_eligibility(v_academy_id, v_session_id);
  IF coalesce((v_result->>'eligible')::boolean, false)
     OR v_result->>'join_url' IS NOT NULL
     OR v_result->>'provider' IS NOT NULL
     OR coalesce((v_result->>'link_configured')::boolean, true) THEN
    RAISE EXCEPTION 'unrelated student must not learn meeting details: %', v_result;
  END IF;

  -- Admin is operationally read-only here and must not receive the join URL.
  PERFORM set_config('request.jwt.claim.sub', '6d000000-0000-4000-8000-000000000013', true);
  v_result := quran_academy.academy_session_meeting_join_eligibility(v_academy_id, v_session_id);
  IF coalesce((v_result->>'eligible')::boolean, false)
     OR v_result->>'join_url' IS NOT NULL
     OR v_result->>'provider' IS NOT NULL
     OR coalesce((v_result->>'link_configured')::boolean, true) THEN
    RAISE EXCEPTION 'admin must not receive student/teacher meeting details: %', v_result;
  END IF;

  -- A valid assigned user outside the 15-minute lead window gets no URL.
  UPDATE quran_academy.sessions
     SET starts_at = now() + interval '30 minutes',
         ends_at = now() + interval '60 minutes',
         status = 'planned',
         meeting_provider = 'zoom',
         meeting_url = v_join_url
   WHERE academy_id = v_academy_id AND id = v_session_id;
  PERFORM set_config('request.jwt.claim.sub', '57000000-0000-4000-8000-000000000007', true);
  v_result := quran_academy.academy_session_meeting_join_eligibility(v_academy_id, v_session_id);
  IF coalesce((v_result->>'eligible')::boolean, false)
     OR v_result->>'join_url' IS NOT NULL
     OR coalesce((v_result->>'link_configured')::boolean, false) IS NOT TRUE THEN
    RAISE EXCEPTION 'join URL must remain hidden before the eligible window: %', v_result;
  END IF;

  -- A cancelled session never exposes its configured URL.
  UPDATE quran_academy.sessions
     SET starts_at = now() - interval '5 minutes',
         ends_at = now() + interval '25 minutes',
         status = 'cancelled'
   WHERE academy_id = v_academy_id AND id = v_session_id;
  v_result := quran_academy.academy_session_meeting_join_eligibility(v_academy_id, v_session_id);
  IF coalesce((v_result->>'eligible')::boolean, false)
     OR v_result->>'join_url' IS NOT NULL THEN
    RAISE EXCEPTION 'cancelled session must not expose its join URL: %', v_result;
  END IF;

  -- Provider/host mismatch fails closed even for the assigned student.
  UPDATE quran_academy.sessions
     SET status = 'planned',
         meeting_provider = 'meet',
         meeting_url = v_join_url
   WHERE academy_id = v_academy_id AND id = v_session_id;
  v_result := quran_academy.academy_session_meeting_join_eligibility(v_academy_id, v_session_id);
  IF coalesce((v_result->>'eligible')::boolean, false)
     OR v_result->>'join_url' IS NOT NULL THEN
    RAISE EXCEPTION 'provider/host mismatch must not expose its join URL: %', v_result;
  END IF;
END
$os209$;

ROLLBACK;
