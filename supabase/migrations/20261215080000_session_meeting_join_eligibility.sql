-- Server-authoritative meeting-link release. The raw URL is returned only to an assigned
-- student/teacher while the session is joinable according to database time.
create or replace function quran_academy.academy_session_meeting_join_eligibility(
  p_academy_id uuid,
  p_session_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_session record;
  v_now timestamptz := statement_timestamp();
  v_url_valid boolean := false;
  v_link_configured boolean := false;
begin
  select s.id, s.academy_id, s.student_id, s.teacher_id, s.mode, s.status,
         s.starts_at, s.ends_at, s.meeting_url, s.meeting_provider
    into v_session
    from quran_academy.sessions s
   where s.id = p_session_id
     and s.academy_id = p_academy_id;

  if not found
     or auth.uid() is null
     or (auth.uid() is distinct from v_session.student_id
         and auth.uid() is distinct from v_session.teacher_id) then
    return jsonb_build_object('eligible', false, 'link_configured', false, 'provider', null, 'join_url', null, 'server_now', v_now);
  end if;

  v_link_configured := coalesce(v_session.meeting_url, '') <> '';

  if v_session.meeting_provider = 'zoom' then
    v_url_valid := coalesce(v_session.meeting_url, '') ~* '^https://([a-z0-9-]+\.)*zoom\.us/(j|my|s)/[A-Za-z0-9._~!$&''()*+,;=:@%-]+([?#].*)?$';
  elsif v_session.meeting_provider = 'meet' then
    v_url_valid := coalesce(v_session.meeting_url, '') ~* '^https://meet\.google\.com/[a-z]{3}-[a-z]{4}-[a-z]{3}/?([?#].*)?$';
  end if;

  if v_session.mode not in ('online', 'hybrid')
     or v_session.status not in ('planned', 'active')
     or v_session.starts_at > v_now + interval '15 minutes'
     or v_session.ends_at < v_now
     or not v_url_valid then
    return jsonb_build_object('eligible', false, 'link_configured', v_link_configured, 'provider', v_session.meeting_provider, 'join_url', null, 'server_now', v_now);
  end if;

  return jsonb_build_object(
    'eligible', true,
    'link_configured', true,
    'provider', v_session.meeting_provider,
    'join_url', v_session.meeting_url,
    'server_now', v_now
  );
end;
$$;

revoke all on function quran_academy.academy_session_meeting_join_eligibility(uuid, uuid) from public;
grant execute on function quran_academy.academy_session_meeting_join_eligibility(uuid, uuid) to authenticated;
