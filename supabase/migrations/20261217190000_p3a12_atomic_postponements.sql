-- P-3A-12: idempotent student requests and atomic admin decisions.
begin;

alter table quran_academy.postponement_requests
  add column if not exists client_request_key uuid;

create unique index if not exists postponement_request_client_key_unique
  on quran_academy.postponement_requests(academy_id,requested_by,client_request_key)
  where client_request_key is not null;

-- Serialize concurrent submits for the same student/session, then reuse an
-- identical pending request or reject a conflicting one.
create or replace function quran_academy.create_postponement_request(
  p_academy_id uuid,
  p_session_id uuid,
  p_proposed_starts_at timestamptz,
  p_reason text,
  p_client_request_key uuid
) returns table(request_id uuid, request_created_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
  v_student_id uuid;
  v_session_student_id uuid;
  v_existing quran_academy.postponement_requests%rowtype;
  v_reason text := btrim(coalesce(p_reason,''));
begin
  if v_actor is null then
    raise exception 'Authentication required' using errcode='42501';
  end if;
  if p_academy_id is null or p_session_id is null or p_client_request_key is null
     or p_proposed_starts_at is null or p_proposed_starts_at <= pg_catalog.now()
     or length(v_reason) not between 1 and 500 then
    raise exception 'Invalid postponement request' using errcode='22023';
  end if;

  select s.id into v_student_id
  from quran_academy.academy_memberships m
  join quran_academy.students s
    on s.academy_id=m.academy_id and s.membership_id=m.id
  where m.academy_id=p_academy_id and m.user_id=v_actor
    and m.role='student' and m.is_active and s.is_active;
  if not found then
    raise exception 'Active student membership required' using errcode='42501';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_academy_id::text||':postponement:'||v_actor::text||':'||p_session_id::text,0)
  );

  select * into v_existing
  from quran_academy.postponement_requests r
  where r.academy_id=p_academy_id and r.requested_by=v_actor
    and r.client_request_key=p_client_request_key
  limit 1;
  if found then
    if v_existing.session_id<>p_session_id
       or v_existing.proposed_starts_at is distinct from p_proposed_starts_at
       or v_existing.reason<>v_reason then
      raise exception 'Idempotency key was reused with a different request' using errcode='23505';
    end if;
    return query select v_existing.id,v_existing.created_at;
    return;
  end if;

  select s.student_id into v_session_student_id
  from quran_academy.sessions s
  where s.academy_id=p_academy_id and s.id=p_session_id
    and s.status='planned'
  for update;
  if not found or v_session_student_id<>v_student_id then
    raise exception 'Student may request only their own planned session' using errcode='42501';
  end if;

  select * into v_existing
  from quran_academy.postponement_requests r
  where r.academy_id=p_academy_id and r.session_id=p_session_id
    and r.requested_by=v_actor and r.status='pending'
  order by r.created_at desc limit 1
  for update;
  if found then
    if v_existing.proposed_starts_at=p_proposed_starts_at and v_existing.reason=v_reason then
      return query select v_existing.id,v_existing.created_at;
      return;
    end if;
    raise exception 'A different postponement request is already pending' using errcode='23505';
  end if;

  return query
  insert into quran_academy.postponement_requests(
    academy_id,session_id,requested_by,proposed_starts_at,reason,client_request_key
  ) values (
    p_academy_id,p_session_id,v_actor,p_proposed_starts_at,v_reason,p_client_request_key
  ) returning id,created_at;
end;
$$;

create or replace function quran_academy.decide_postponement_request(
  p_academy_id uuid,
  p_request_id uuid,
  p_decision text,
  p_note text default null
) returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
  v_request quran_academy.postponement_requests%rowtype;
  v_starts_at timestamptz;
  v_ends_at timestamptz;
  v_duration interval;
begin
  if v_actor is null or not private.is_academy_admin(p_academy_id) then
    raise exception 'Active academy administrator required' using errcode='42501';
  end if;
  if p_decision is null or p_decision not in ('approved','rejected') then
    raise exception 'Invalid postponement decision' using errcode='22023';
  end if;
  if length(btrim(coalesce(p_note,'')))>2000 then
    raise exception 'Decision note is too long' using errcode='22023';
  end if;

  select * into v_request
  from quran_academy.postponement_requests r
  where r.academy_id=p_academy_id and r.id=p_request_id
  for update;
  if not found or v_request.status<>'pending' then
    raise exception 'Request is missing or already decided' using errcode='55000';
  end if;

  if p_decision='approved' then
    select s.starts_at,s.ends_at into v_starts_at,v_ends_at
    from quran_academy.sessions s
    where s.academy_id=p_academy_id and s.id=v_request.session_id
    for update;
    if not found or v_request.proposed_starts_at is null
       or v_request.proposed_starts_at<=pg_catalog.now() then
      raise exception 'The requested session time is no longer valid' using errcode='22023';
    end if;
    v_duration:=v_ends_at-v_starts_at;
    if v_duration<=interval '0 seconds' then
      raise exception 'The original session duration is invalid' using errcode='22023';
    end if;
    update quran_academy.sessions
    set starts_at=v_request.proposed_starts_at,
        ends_at=v_request.proposed_starts_at+v_duration
    where academy_id=p_academy_id and id=v_request.session_id;
  end if;

  update quran_academy.postponement_requests
  set status=p_decision::quran_academy.postponement_status,
      reviewed_by=v_actor,reviewed_at=pg_catalog.now(),
      decision_note=nullif(btrim(coalesce(p_note,'')),'')
  where academy_id=p_academy_id and id=p_request_id and status='pending';

  if not found then
    raise exception 'Request decision lost a concurrent update' using errcode='40001';
  end if;
  return p_decision;
end;
$$;

-- Prevent direct REST writes from bypassing the transactional RPC boundary.
drop policy if exists "members request postponements" on quran_academy.postponement_requests;
drop policy if exists "admins decide postponements" on quran_academy.postponement_requests;
revoke insert,update on quran_academy.postponement_requests from public,anon,authenticated;

revoke all on function quran_academy.create_postponement_request(uuid,uuid,timestamptz,text,uuid) from public,anon;
revoke all on function quran_academy.decide_postponement_request(uuid,uuid,text,text) from public,anon;
grant execute on function quran_academy.create_postponement_request(uuid,uuid,timestamptz,text,uuid) to authenticated;
grant execute on function quran_academy.decide_postponement_request(uuid,uuid,text,text) to authenticated;

commit;
