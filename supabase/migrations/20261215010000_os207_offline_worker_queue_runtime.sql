-- Restore the durable offline worker queue contract on environments where the
-- queue table predates the lease/retry columns and RPCs.
-- Safe to re-run: columns, index and routines are created idempotently.

alter table quran_academy.offline_operations
  add column if not exists attempt_count integer not null default 0,
  add column if not exists next_attempt_at timestamptz not null default now(),
  add column if not exists claimed_by text,
  add column if not exists lease_expires_at timestamptz,
  add column if not exists last_attempt_at timestamptz,
  add column if not exists applied_at timestamptz,
  add column if not exists failed_at timestamptz,
  add column if not exists last_error_code text,
  add column if not exists last_error_message text,
  add column if not exists updated_at timestamptz not null default now();

alter table quran_academy.offline_operations
  drop constraint if exists offline_operations_status_check;

alter table quran_academy.offline_operations
  add constraint offline_operations_status_check
  check (status in ('queued','processing','retrying','applied','synced','conflict','failed'));

alter table quran_academy.offline_operations
  drop constraint if exists offline_operations_attempt_count_check;

alter table quran_academy.offline_operations
  add constraint offline_operations_attempt_count_check
  check (attempt_count >= 0);

create index if not exists offline_operations_worker_claim_idx
  on quran_academy.offline_operations (next_attempt_at, created_at, id)
  where operation_type in ('session.schedule','attendance.mark','recitation.submit')
    and status in ('queued','retrying','processing');

create or replace function quran_academy.claim_offline_operations(
  p_worker_id text,
  p_limit integer default 10,
  p_lease_seconds integer default 60
)
returns setof quran_academy.offline_operations
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_worker_id is null or length(trim(p_worker_id)) = 0 then
    raise exception using errcode = '22023', message = 'worker_id is required';
  end if;
  if p_lease_seconds < 5 or p_lease_seconds > 900 then
    raise exception using errcode = '22023', message = 'lease_seconds must be between 5 and 900';
  end if;

  return query
  with candidates as (
    select o.id
    from quran_academy.offline_operations o
    where o.operation_type in ('session.schedule','attendance.mark','recitation.submit')
      and (
        (o.status in ('queued','retrying') and o.next_attempt_at <= now())
        or (o.status = 'processing' and o.lease_expires_at <= now())
      )
    order by o.created_at, o.id
    for update skip locked
    limit least(greatest(coalesce(p_limit, 10), 1), 50)
  )
  update quran_academy.offline_operations o
  set status = 'processing',
      claimed_by = p_worker_id,
      lease_expires_at = now() + make_interval(secs => p_lease_seconds),
      attempt_count = o.attempt_count + 1,
      last_attempt_at = now(),
      updated_at = now()
  from candidates c
  where o.id = c.id
  returning o.*;
end;
$$;

create or replace function quran_academy.finish_offline_operation(
  p_operation_id uuid,
  p_worker_id text,
  p_outcome text,
  p_error_code text default null,
  p_error_message text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row quran_academy.offline_operations%rowtype;
  v_status text;
begin
  if p_outcome not in ('applied','retrying','conflict','failed') then
    raise exception using errcode = '22023', message = 'unsupported queue outcome';
  end if;

  select * into v_row
  from quran_academy.offline_operations
  where id = p_operation_id
    and status = 'processing'
    and claimed_by = p_worker_id
  for update;

  if not found then
    raise exception using errcode = '42501', message = 'operation is not leased by this worker';
  end if;

  v_status := p_outcome;
  if p_outcome = 'retrying' and v_row.attempt_count >= 5 then
    v_status := 'failed';
  end if;

  update quran_academy.offline_operations
  set status = v_status,
      next_attempt_at = case
        when v_status = 'retrying'
          then now() + make_interval(secs => least(300, (2 ^ greatest(attempt_count - 1, 0))::integer))
        else next_attempt_at
      end,
      applied_at = case when v_status = 'applied' then now() else applied_at end,
      failed_at = case when v_status = 'failed' then now() else failed_at end,
      synced_at = case when v_status = 'applied' then now() else synced_at end,
      last_error_code = case when v_status in ('retrying','conflict','failed') then p_error_code else null end,
      last_error_message = case when v_status in ('retrying','conflict','failed') then left(coalesce(p_error_message,''),500) else null end,
      error_message = case when v_status in ('retrying','conflict','failed') then left(coalesce(p_error_message,''),500) else null end,
      claimed_by = null,
      lease_expires_at = null,
      updated_at = now()
  where id = p_operation_id;

  return v_status;
end;
$$;

revoke all on function quran_academy.claim_offline_operations(text,integer,integer) from public, anon, authenticated;
revoke all on function quran_academy.finish_offline_operation(uuid,text,text,text,text) from public, anon, authenticated;
revoke all on function quran_academy.apply_claimed_academy_operation(uuid,text) from public, anon, authenticated;
grant execute on function quran_academy.claim_offline_operations(text,integer,integer) to service_role;
grant execute on function quran_academy.finish_offline_operation(uuid,text,text,text,text) to service_role;
grant execute on function quran_academy.apply_claimed_academy_operation(uuid,text) to service_role;
