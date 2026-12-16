begin;

-- Authenticated, academy-admin-only report snapshot. Financial figures deliberately
-- remain in the existing report path and are not redefined by this function.
create or replace function quran_academy.academy_report_snapshot(p_academy_id uuid)
returns table (
  student_count bigint,
  teacher_count bigint,
  completed_sessions bigint,
  completed_attendance bigint,
  attended_records bigint,
  attendance_rate numeric,
  assessments bigint,
  homework_assigned bigint,
  homework_submitted bigint,
  homework_awaiting_review bigint,
  homework_reviewed bigint,
  homework_needs_revision bigint,
  homework_overdue bigint,
  academy_timezone text,
  retrieved_at timestamptz,
  period_label text,
  source_mode text,
  freshness_state text,
  students_state text,
  teachers_state text,
  sessions_state text,
  attendance_state text,
  attendance_rate_state text,
  assessments_state text,
  homework_assigned_state text,
  homework_submitted_state text,
  homework_awaiting_review_state text,
  homework_reviewed_state text,
  homework_needs_revision_state text,
  homework_overdue_state text
)
language plpgsql
stable
security invoker
set search_path = ''
as $report_snapshot$
declare
  v_student_count bigint;
  v_teacher_count bigint;
  v_completed_sessions bigint;
  v_completed_attendance bigint;
  v_attended_records bigint;
  v_attendance_denominator bigint;
  v_assessments bigint;
  v_homework_assigned bigint;
  v_homework_submitted bigint;
  v_homework_awaiting_review bigint;
  v_homework_reviewed bigint;
  v_homework_needs_revision bigint;
  v_homework_overdue bigint;
  v_timezone text;
begin
  if p_academy_id is null or not private.is_academy_admin(p_academy_id) then
    raise exception 'Academy administrator access required for report snapshot'
      using errcode = '42501';
  end if;

  select count(distinct s.id)::bigint into v_student_count
  from quran_academy.students s
  join quran_academy.academy_memberships m
    on m.academy_id = s.academy_id and m.id = s.membership_id
  where s.academy_id = p_academy_id
    and s.is_active
    and m.is_active;

  select count(distinct t.id)::bigint into v_teacher_count
  from quran_academy.teachers t
  join quran_academy.academy_memberships m
    on m.academy_id = t.academy_id and m.id = t.membership_id
  where t.academy_id = p_academy_id
    and t.is_active
    and m.is_active;

  select count(*)::bigint into v_completed_sessions
  from quran_academy.sessions s
  where s.academy_id = p_academy_id
    and s.status = 'completed';

  select
    count(*)::bigint,
    count(*) filter (where a.status in ('present','late'))::bigint,
    count(*) filter (where a.status in ('present','absent','late'))::bigint
  into v_completed_attendance, v_attended_records, v_attendance_denominator
  from quran_academy.attendance a
  join quran_academy.sessions s
    on s.academy_id = a.academy_id and s.id = a.session_id
  where a.academy_id = p_academy_id
    and s.status = 'completed';

  select count(*)::bigint into v_assessments
  from quran_academy.recitation_assessments a
  where a.academy_id = p_academy_id;

  select
    count(*)::bigint,
    count(*) filter (where h.lifecycle_status in ('submitted','reviewed','needs_revision'))::bigint,
    count(*) filter (where h.lifecycle_status = 'submitted')::bigint,
    count(*) filter (where h.lifecycle_status = 'reviewed')::bigint,
    count(*) filter (where h.lifecycle_status = 'needs_revision')::bigint,
    count(*) filter (where h.lifecycle_status = 'overdue')::bigint
  into
    v_homework_assigned,
    v_homework_submitted,
    v_homework_awaiting_review,
    v_homework_reviewed,
    v_homework_needs_revision,
    v_homework_overdue
  from quran_academy.homework_assignments_with_state h
  where h.academy_id = p_academy_id;

  select a.timezone into v_timezone
  from quran_academy.academies a
  where a.id = p_academy_id;

  return query
  select
    v_student_count,
    v_teacher_count,
    v_completed_sessions,
    v_completed_attendance,
    v_attended_records,
    case
      when v_attendance_denominator = 0 then null
      else round(v_attended_records::numeric * 100 / v_attendance_denominator, 1)
    end,
    v_assessments,
    v_homework_assigned,
    v_homework_submitted,
    v_homework_awaiting_review,
    v_homework_reviewed,
    v_homework_needs_revision,
    v_homework_overdue,
    v_timezone,
    statement_timestamp(),
    'All time'::text,
    'authenticated_cloud'::text,
    'not_available'::text,
    case when v_student_count = 0 then 'empty' else 'value' end,
    case when v_teacher_count = 0 then 'empty' else 'value' end,
    case when v_completed_sessions = 0 then 'empty' else 'value' end,
    case when v_completed_attendance = 0 then 'empty' else 'value' end,
    case when v_attendance_denominator = 0 then 'empty' else 'value' end,
    case when v_assessments = 0 then 'empty' else 'value' end,
    case when v_homework_assigned = 0 then 'empty' else 'value' end,
    case when v_homework_submitted = 0 then 'empty' else 'value' end,
    case when v_homework_awaiting_review = 0 then 'empty' else 'value' end,
    case when v_homework_reviewed = 0 then 'empty' else 'value' end,
    case when v_homework_needs_revision = 0 then 'empty' else 'value' end,
    case when v_homework_overdue = 0 then 'empty' else 'value' end;
end;
$report_snapshot$;

revoke all on function quran_academy.academy_report_snapshot(uuid) from public, anon;
grant execute on function quran_academy.academy_report_snapshot(uuid) to authenticated;

commit;
