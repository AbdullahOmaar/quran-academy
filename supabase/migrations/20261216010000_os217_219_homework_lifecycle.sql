begin;

-- Server-derived homework state; overdue is never persisted as an assignment status.
alter table quran_academy.homework_submissions
  add column if not exists submission_version integer not null default 1;

alter table quran_academy.homework_submissions
  add constraint homework_submissions_submission_version_positive
  check (submission_version > 0);

create table if not exists quran_academy.homework_submission_requests (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null,
  assignment_id uuid not null,
  submission_id uuid not null,
  student_id uuid not null,
  submission_version integer not null check (submission_version > 0),
  actor_user_id uuid not null references quran_academy.profiles(id),
  idempotency_key uuid not null,
  created_at timestamptz not null default statement_timestamp(),
  unique (academy_id, id),
  unique (academy_id, idempotency_key),
  foreign key (academy_id, assignment_id)
    references quran_academy.homework_assignments(academy_id, id) on delete cascade,
  foreign key (academy_id, submission_id)
    references quran_academy.homework_submissions(academy_id, id) on delete cascade,
  foreign key (academy_id, student_id)
    references quran_academy.students(academy_id, id)
);

create table if not exists quran_academy.homework_review_events (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null,
  submission_id uuid not null,
  assignment_id uuid not null,
  student_id uuid not null,
  teacher_id uuid not null,
  submission_version integer not null check (submission_version > 0),
  submission_text_snapshot text,
  attachment_url_snapshot text,
  decision text not null check (decision in ('reviewed', 'needs_revision')),
  feedback text not null check (length(btrim(feedback)) between 1 and 2000),
  actor_user_id uuid not null references quran_academy.profiles(id),
  idempotency_key uuid not null,
  created_at timestamptz not null default statement_timestamp(),
  unique (academy_id, id),
  unique (academy_id, idempotency_key),
  foreign key (academy_id, submission_id)
    references quran_academy.homework_submissions(academy_id, id) on delete cascade,
  foreign key (academy_id, assignment_id)
    references quran_academy.homework_assignments(academy_id, id) on delete cascade,
  foreign key (academy_id, student_id)
    references quran_academy.students(academy_id, id),
  foreign key (academy_id, teacher_id)
    references quran_academy.teachers(academy_id, id),
  check (
    nullif(btrim(coalesce(submission_text_snapshot, '')), '') is not null
    or attachment_url_snapshot is not null
  )
);

create index if not exists homework_review_events_submission_idx
  on quran_academy.homework_review_events(academy_id, submission_id, created_at desc);
create index if not exists homework_submission_requests_submission_idx
  on quran_academy.homework_submission_requests(academy_id, submission_id, submission_version);

alter table quran_academy.homework_submission_requests enable row level security;
alter table quran_academy.homework_review_events enable row level security;

revoke all on quran_academy.homework_submission_requests from anon, authenticated;
revoke all on quran_academy.homework_review_events from anon, authenticated;
grant select on quran_academy.homework_review_events to authenticated;

create or replace function private.is_homework_assignment_teacher(
  p_academy_id uuid,
  p_assignment_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $homework_teacher$
  select exists (
    select 1
    from quran_academy.homework_assignments a
    join quran_academy.teachers t
      on t.academy_id = a.academy_id and t.id = a.teacher_id
    join quran_academy.academy_memberships m
      on m.academy_id = t.academy_id and m.id = t.membership_id
    where a.academy_id = p_academy_id
      and a.id = p_assignment_id
      and t.is_active
      and m.user_id = auth.uid()
      and m.is_active
  );
$homework_teacher$;

revoke all on function private.is_homework_assignment_teacher(uuid, uuid) from public, anon;
grant execute on function private.is_homework_assignment_teacher(uuid, uuid) to authenticated;

drop policy if exists homework_scoped_read on quran_academy.homework_assignments;
create policy homework_scoped_read
  on quran_academy.homework_assignments for select to authenticated
  using (
    private.is_academy_admin(academy_id)
    or private.is_student_self(academy_id, student_id)
    or private.is_homework_assignment_teacher(academy_id, id)
  );

drop policy if exists homework_staff_update on quran_academy.homework_assignments;
create policy homework_staff_update
  on quran_academy.homework_assignments for update to authenticated
  using (
    private.is_academy_admin(academy_id)
    or private.is_homework_assignment_teacher(academy_id, id)
  )
  with check (
    private.is_academy_admin(academy_id)
    or private.is_homework_assignment_teacher(academy_id, id)
  );

drop policy if exists homework_submission_scoped_read on quran_academy.homework_submissions;
create policy homework_submission_scoped_read
  on quran_academy.homework_submissions for select to authenticated
  using (
    private.is_academy_admin(academy_id)
    or private.is_student_self(academy_id, student_id)
    or private.is_homework_assignment_teacher(academy_id, assignment_id)
  );

drop policy if exists homework_review_events_scoped_read on quran_academy.homework_review_events;
create policy homework_review_events_scoped_read
  on quran_academy.homework_review_events for select to authenticated
  using (
    private.is_academy_admin(academy_id)
    or private.is_student_self(academy_id, student_id)
    or private.is_homework_assignment_teacher(academy_id, assignment_id)
  );

-- Writes now go through atomic, idempotent RPCs. The old direct-write policies
-- allowed a client to overwrite the only current review without preserving history.
drop policy if exists homework_submission_student_insert on quran_academy.homework_submissions;
drop policy if exists homework_submission_staff_update on quran_academy.homework_submissions;
revoke insert, update, delete on quran_academy.homework_submissions from anon, authenticated;
grant select on quran_academy.homework_submissions to authenticated;

create or replace view quran_academy.homework_assignments_with_state
with (security_invoker = true)
as
select
  a.id,
  a.academy_id,
  a.student_id,
  a.teacher_id,
  a.title,
  a.instructions,
  a.due_at,
  a.related_record_type,
  a.status,
  a.created_at,
  a.updated_at,
  academy.timezone as academy_timezone,
  case
    when a.status <> 'assigned' then a.status
    when submission.id is not null then submission.status
    when a.due_at < statement_timestamp() then 'overdue'
    else 'assigned'
  end as lifecycle_status,
  coalesce(submission.submitted_at > a.due_at, false) as is_late
from quran_academy.homework_assignments a
join quran_academy.academies academy on academy.id = a.academy_id
left join quran_academy.homework_submissions submission
  on submission.academy_id = a.academy_id
 and submission.assignment_id = a.id
 and submission.student_id = a.student_id;

grant select on quran_academy.homework_assignments_with_state to authenticated;

create or replace function quran_academy.submit_homework_assignment(
  p_assignment_id uuid,
  p_submission_text text,
  p_attachment_url text,
  p_idempotency_key uuid
)
returns table(submission_id uuid, submission_version integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_assignment quran_academy.homework_assignments%rowtype;
  v_submission quran_academy.homework_submissions%rowtype;
  v_request quran_academy.homework_submission_requests%rowtype;
  v_version integer;
begin
  if v_actor is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
  if p_idempotency_key is null then
    raise exception 'Idempotency key is required' using errcode = '22023';
  end if;
  if nullif(btrim(coalesce(p_submission_text, '')), '') is null
     and nullif(btrim(coalesce(p_attachment_url, '')), '') is null then
    raise exception 'Submission content is required' using errcode = '22023';
  end if;

  select * into v_request
  from quran_academy.homework_submission_requests r
  where r.idempotency_key = p_idempotency_key
  limit 1;
  if found then
    if v_request.actor_user_id <> v_actor or v_request.assignment_id <> p_assignment_id then
      raise exception 'Idempotency key is already bound to another request' using errcode = '23505';
    end if;
    return query select v_request.submission_id, v_request.submission_version;
    return;
  end if;

  select * into v_assignment
  from quran_academy.homework_assignments a
  where a.id = p_assignment_id
  for update;
  if not found then
    raise exception 'Homework assignment not found' using errcode = 'P0002';
  end if;
  if not private.is_student_self(v_assignment.academy_id, v_assignment.student_id) then
    raise exception 'Student is not authorized for this assignment' using errcode = '42501';
  end if;
  if v_assignment.status <> 'assigned' then
    raise exception 'This homework assignment is not open for submission' using errcode = '55000';
  end if;

  select * into v_submission
  from quran_academy.homework_submissions s
  where s.academy_id = v_assignment.academy_id
    and s.assignment_id = v_assignment.id
    and s.student_id = v_assignment.student_id
  for update;

  if found then
    if v_submission.status <> 'needs_revision' then
      raise exception 'A new submission is allowed only after a revision request' using errcode = '55000';
    end if;
    v_version := v_submission.submission_version + 1;
    update quran_academy.homework_submissions
    set submission_text = nullif(btrim(coalesce(p_submission_text, '')), ''),
        attachment_url = nullif(btrim(coalesce(p_attachment_url, '')), ''),
        submitted_at = statement_timestamp(),
        reviewed_at = null,
        reviewed_by = null,
        feedback = null,
        status = 'submitted',
        submission_version = v_version
    where academy_id = v_assignment.academy_id and id = v_submission.id
    returning * into v_submission;
  else
    v_version := 1;
    insert into quran_academy.homework_submissions (
      academy_id, assignment_id, student_id, submission_text, attachment_url,
      submitted_at, status, submission_version
    )
    values (
      v_assignment.academy_id, v_assignment.id, v_assignment.student_id,
      nullif(btrim(coalesce(p_submission_text, '')), ''),
      nullif(btrim(coalesce(p_attachment_url, '')), ''),
      statement_timestamp(), 'submitted', v_version
    )
    returning * into v_submission;
  end if;

  insert into quran_academy.homework_submission_requests (
    academy_id, assignment_id, submission_id, student_id,
    submission_version, actor_user_id, idempotency_key
  )
  values (
    v_assignment.academy_id, v_assignment.id, v_submission.id,
    v_assignment.student_id, v_version, v_actor, p_idempotency_key
  )
  returning * into v_request;

  return query select v_submission.id, v_version;
end;
$$;

create or replace function quran_academy.review_homework_submission(
  p_submission_id uuid,
  p_decision text,
  p_feedback text,
  p_idempotency_key uuid
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_submission quran_academy.homework_submissions%rowtype;
  v_assignment quran_academy.homework_assignments%rowtype;
  v_event quran_academy.homework_review_events%rowtype;
  v_teacher_id uuid;
begin
  if v_actor is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
  if p_idempotency_key is null then
    raise exception 'Idempotency key is required' using errcode = '22023';
  end if;
  if p_decision is null or p_decision not in ('reviewed', 'needs_revision') then
    raise exception 'Invalid review decision' using errcode = '22023';
  end if;
  if nullif(btrim(coalesce(p_feedback, '')), '') is null then
    raise exception 'Review feedback is required' using errcode = '22023';
  end if;

  select * into v_event
  from quran_academy.homework_review_events e
  where e.idempotency_key = p_idempotency_key
  limit 1;
  if found then
    if v_event.actor_user_id <> v_actor or v_event.submission_id <> p_submission_id then
      raise exception 'Idempotency key is already bound to another review' using errcode = '23505';
    end if;
    return v_event.id;
  end if;

  select * into v_submission
  from quran_academy.homework_submissions s
  where s.id = p_submission_id
  for update;
  if not found then
    raise exception 'Homework submission not found' using errcode = 'P0002';
  end if;

  select * into v_assignment
  from quran_academy.homework_assignments a
  where a.id = v_submission.assignment_id
    and a.academy_id = v_submission.academy_id
  for update;
  if not found then
    raise exception 'Homework assignment not found' using errcode = 'P0002';
  end if;

  select t.id into v_teacher_id
  from quran_academy.teachers t
  join quran_academy.academy_memberships membership
    on membership.id = t.membership_id
   and membership.academy_id = t.academy_id
  where t.id = v_assignment.teacher_id
    and t.academy_id = v_assignment.academy_id
    and t.is_active
    and membership.user_id = v_actor
    and membership.is_active
  limit 1;
  if v_teacher_id is null
     or not private.is_teacher_assigned(v_assignment.academy_id, v_assignment.student_id) then
    raise exception 'Only the currently assigned teacher may review this submission' using errcode = '42501';
  end if;
  if v_submission.status <> 'submitted' then
    raise exception 'Only a submitted version can be reviewed' using errcode = '55000';
  end if;

  insert into quran_academy.homework_review_events (
    academy_id, submission_id, assignment_id, student_id, teacher_id,
    submission_version, submission_text_snapshot, attachment_url_snapshot,
    decision, feedback, actor_user_id, idempotency_key
  )
  values (
    v_submission.academy_id, v_submission.id, v_assignment.id,
    v_assignment.student_id, v_assignment.teacher_id,
    v_submission.submission_version, v_submission.submission_text,
    v_submission.attachment_url, p_decision, btrim(p_feedback),
    v_actor, p_idempotency_key
  )
  returning * into v_event;

  update quran_academy.homework_submissions
  set status = p_decision,
      feedback = btrim(p_feedback),
      reviewed_by = v_actor,
      reviewed_at = statement_timestamp()
  where academy_id = v_submission.academy_id
    and id = v_submission.id;

  return v_event.id;
end;
$$;

revoke all on function quran_academy.submit_homework_assignment(uuid, text, text, uuid) from public, anon;
revoke all on function quran_academy.review_homework_submission(uuid, text, text, uuid) from public, anon;
grant execute on function quran_academy.submit_homework_assignment(uuid, text, text, uuid) to authenticated;
grant execute on function quran_academy.review_homework_submission(uuid, text, text, uuid) to authenticated;

alter table quran_academy.academy_notifications
  add column if not exists recipient_user_id uuid references quran_academy.profiles(id),
  add column if not exists notification_type text,
  add column if not exists source_event_id uuid,
  add column if not exists idempotency_key text,
  add column if not exists source_path text;

alter table quran_academy.academy_notifications
  add constraint academy_notifications_homework_type_check
  check (
    notification_type is null
    or notification_type in (
      'homework_assigned',
      'homework_submitted',
      'homework_reviewed',
      'homework_revision_requested'
    )
  );

create unique index if not exists academy_notifications_idempotency_idx
  on quran_academy.academy_notifications(academy_id, idempotency_key)
  where idempotency_key is not null;

create or replace function private.can_read_homework_notification(
  p_academy_id uuid,
  p_notification_type text,
  p_source_event_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case p_notification_type
    when 'homework_assigned' then exists (
      select 1
      from quran_academy.homework_assignments a
      join quran_academy.students s
        on s.academy_id = a.academy_id and s.id = a.student_id
      join quran_academy.academy_memberships m
        on m.academy_id = s.academy_id and m.id = s.membership_id
      where a.academy_id = p_academy_id
        and a.id = p_source_event_id
        and m.user_id = auth.uid()
        and m.is_active
        and s.is_active
    )
    when 'homework_submitted' then exists (
      select 1
      from quran_academy.homework_submission_requests r
      join quran_academy.homework_assignments a
        on a.academy_id = r.academy_id and a.id = r.assignment_id
      join quran_academy.teachers t
        on t.academy_id = a.academy_id and t.id = a.teacher_id
      join quran_academy.academy_memberships m
        on m.academy_id = t.academy_id and m.id = t.membership_id
      where r.academy_id = p_academy_id
        and r.id = p_source_event_id
        and m.user_id = auth.uid()
        and m.is_active
        and t.is_active
    )
    when 'homework_reviewed' then exists (
      select 1
      from quran_academy.homework_review_events e
      join quran_academy.homework_assignments a
        on a.academy_id = e.academy_id and a.id = e.assignment_id
      join quran_academy.students s
        on s.academy_id = a.academy_id and s.id = a.student_id
      join quran_academy.academy_memberships m
        on m.academy_id = s.academy_id and m.id = s.membership_id
      where e.academy_id = p_academy_id
        and e.id = p_source_event_id
        and e.decision = 'reviewed'
        and m.user_id = auth.uid()
        and m.is_active
        and s.is_active
    )
    when 'homework_revision_requested' then exists (
      select 1
      from quran_academy.homework_review_events e
      join quran_academy.homework_assignments a
        on a.academy_id = e.academy_id and a.id = e.assignment_id
      join quran_academy.students s
        on s.academy_id = a.academy_id and s.id = a.student_id
      join quran_academy.academy_memberships m
        on m.academy_id = s.academy_id and m.id = s.membership_id
      where e.academy_id = p_academy_id
        and e.id = p_source_event_id
        and e.decision = 'needs_revision'
        and m.user_id = auth.uid()
        and m.is_active
        and s.is_active
    )
    else false
  end;
$$;

revoke all on function private.can_read_homework_notification(uuid, text, uuid) from public, anon;
grant execute on function private.can_read_homework_notification(uuid, text, uuid) to authenticated;

create or replace function private.notify_homework_assignment()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_recipient_user_id uuid;
  v_recipient_email text;
  v_sender_user_id uuid := auth.uid();
  v_teacher_user_id uuid;
begin
  if new.status <> 'assigned' then return new; end if;
  select m.user_id, u.email into v_recipient_user_id, v_recipient_email
  from quran_academy.students s
  join quran_academy.academy_memberships m
    on m.academy_id = s.academy_id and m.id = s.membership_id
  join auth.users u on u.id = m.user_id
  where s.academy_id = new.academy_id
    and s.id = new.student_id
    and s.is_active and m.is_active
  limit 1;

  select m.user_id into v_teacher_user_id
  from quran_academy.teachers t
  join quran_academy.academy_memberships m
    on m.academy_id = t.academy_id and m.id = t.membership_id
  where t.academy_id = new.academy_id
    and t.id = new.teacher_id
    and t.is_active and m.is_active
  limit 1;

  if v_recipient_user_id is null or v_recipient_email is null then
    return new;
  end if;

  insert into quran_academy.academy_notifications (
    academy_id, sender_user_id, recipient_email, title, body,
    recipient_user_id, notification_type, source_event_id, idempotency_key, source_path
  )
  values (
    new.academy_id,
    coalesce(v_sender_user_id, v_teacher_user_id),
    v_recipient_email,
    'واجب جديد | New homework',
    'تم إسناد واجب: ' || left(new.title, 160) || ' | New homework assigned: ' || left(new.title, 160),
    v_recipient_user_id,
    'homework_assigned',
    new.id,
    'homework_assigned:' || new.id::text || ':' || v_recipient_user_id::text,
    '/student/learning?assignment=' || new.id::text
  )
  on conflict (academy_id, idempotency_key) where idempotency_key is not null do nothing;

  return new;
end;
$$;

create or replace function private.notify_homework_submission()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_recipient_user_id uuid;
  v_recipient_email text;
  v_teacher_id uuid;
  v_assignment_title text;
begin
  select m.user_id, u.email, t.id, a.title
    into v_recipient_user_id, v_recipient_email, v_teacher_id, v_assignment_title
  from quran_academy.homework_assignments a
  join quran_academy.teachers t
    on t.academy_id = a.academy_id and t.id = a.teacher_id
  join quran_academy.academy_memberships m
    on m.academy_id = t.academy_id and m.id = t.membership_id
  join auth.users u on u.id = m.user_id
  where a.academy_id = new.academy_id
    and a.id = new.assignment_id
    and t.is_active and m.is_active
  limit 1;

  if v_recipient_user_id is null or v_recipient_email is null then
    return new;
  end if;

  insert into quran_academy.academy_notifications (
    academy_id, sender_user_id, recipient_email, title, body,
    recipient_user_id, notification_type, source_event_id, idempotency_key, source_path
  )
  values (
    new.academy_id,
    new.actor_user_id,
    v_recipient_email,
    'تم تسليم الواجب | Homework submitted',
    'تم تسليم واجب: ' || left(v_assignment_title, 160) || ' | Homework submitted: ' || left(v_assignment_title, 160),
    v_recipient_user_id,
    'homework_submitted',
    new.id,
    'homework_submitted:' || new.id::text || ':' || v_recipient_user_id::text,
    '/teacher/learning?assignment=' || new.assignment_id::text
  )
  on conflict (academy_id, idempotency_key) where idempotency_key is not null do nothing;

  return new;
end;
$$;

create or replace function private.notify_homework_review()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_recipient_user_id uuid;
  v_recipient_email text;
  v_assignment_title text;
  v_title text;
  v_body text;
  v_type text;
begin
  select m.user_id, u.email, a.title
    into v_recipient_user_id, v_recipient_email, v_assignment_title
  from quran_academy.students s
  join quran_academy.academy_memberships m
    on m.academy_id = s.academy_id and m.id = s.membership_id
  join auth.users u on u.id = m.user_id
  join quran_academy.homework_assignments a
    on a.academy_id = s.academy_id and a.student_id = s.id
  where a.academy_id = new.academy_id
    and a.id = new.assignment_id
    and s.is_active and m.is_active
  limit 1;

  if v_recipient_user_id is null or v_recipient_email is null then
    return new;
  end if;

  if new.decision = 'needs_revision' then
    v_type := 'homework_revision_requested';
    v_title := 'مطلوب تعديل الواجب | Homework revision requested';
    v_body := 'يرجى مراجعة ملاحظات المعلم للواجب: ' || left(v_assignment_title, 140) || ' | Please review the teacher feedback for: ' || left(v_assignment_title, 140);
  else
    v_type := 'homework_reviewed';
    v_title := 'تمت مراجعة الواجب | Homework reviewed';
    v_body := 'تمت مراجعة واجبك: ' || left(v_assignment_title, 150) || ' | Your homework was reviewed: ' || left(v_assignment_title, 150);
  end if;

  insert into quran_academy.academy_notifications (
    academy_id, sender_user_id, recipient_email, title, body,
    recipient_user_id, notification_type, source_event_id, idempotency_key, source_path
  )
  values (
    new.academy_id,
    new.actor_user_id,
    v_recipient_email,
    v_title,
    v_body,
    v_recipient_user_id,
    v_type,
    new.id,
    v_type || ':' || new.id::text || ':' || v_recipient_user_id::text,
    '/student/learning?assignment=' || new.assignment_id::text
  )
  on conflict (academy_id, idempotency_key) where idempotency_key is not null do nothing;

  return new;
end;
$$;

revoke all on function private.notify_homework_assignment() from public, anon, authenticated;
revoke all on function private.notify_homework_submission() from public, anon, authenticated;
revoke all on function private.notify_homework_review() from public, anon, authenticated;

create trigger homework_assignment_notification_after_insert
  after insert on quran_academy.homework_assignments
  for each row execute function private.notify_homework_assignment();

create trigger homework_submission_notification_after_insert
  after insert on quran_academy.homework_submission_requests
  for each row execute function private.notify_homework_submission();

create trigger homework_review_notification_after_insert
  after insert on quran_academy.homework_review_events
  for each row execute function private.notify_homework_review();

drop policy if exists "members read addressed academy notifications" on quran_academy.academy_notifications;
create policy "members read addressed academy notifications"
  on quran_academy.academy_notifications for select to authenticated
  using (
    private.is_academy_member(academy_id)
    and (
      private.is_academy_admin(academy_id)
      or (
        notification_type is not null
        and recipient_user_id = (select auth.uid())
        and private.can_read_homework_notification(academy_id, notification_type, source_event_id)
      )
      or (
        notification_type is null
        and recipient_user_id is null
        and (recipient_email is null or lower(recipient_email) = lower((select auth.jwt() ->> 'email')))
      )
    )
  );

drop policy if exists "users create own notification receipts" on quran_academy.academy_notification_reads;
create policy "users create own notification receipts"
  on quran_academy.academy_notification_reads for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1
      from quran_academy.academy_notifications n
      where n.id = notification_id
        and private.is_academy_member(n.academy_id)
        and (
          private.is_academy_admin(n.academy_id)
          or (
            n.notification_type is not null
            and n.recipient_user_id = (select auth.uid())
            and private.can_read_homework_notification(n.academy_id, n.notification_type, n.source_event_id)
          )
          or (
            n.notification_type is null
            and n.recipient_user_id is null
            and (n.recipient_email is null or lower(n.recipient_email) = lower((select auth.jwt() ->> 'email')))
          )
        )
    )
  );

commit;
