-- No direct client read is required for submission details: the lifecycle view
-- exposes the RLS-filtered latest submission fields in the same scoped request.
begin;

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
  coalesce(submission.submitted_at > a.due_at, false) as is_late,
  submission.id as submission_id,
  submission.submission_text,
  submission.attachment_url,
  submission.submitted_at,
  submission.status as submission_status,
  submission.feedback as submission_feedback,
  submission.submission_version
from quran_academy.homework_assignments a
join quran_academy.academies academy on academy.id = a.academy_id
left join quran_academy.homework_submissions submission
  on submission.academy_id = a.academy_id
 and submission.assignment_id = a.id
 and submission.student_id = a.student_id;

grant select on quran_academy.homework_assignments_with_state to authenticated;

commit;
