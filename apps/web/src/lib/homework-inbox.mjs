const closedStates = new Set(['completed', 'cancelled', 'closed']);
const studentActionStates = new Set(['needs_revision', 'overdue', 'assigned', 'submitted']);

function timeValue(value) {
  const parsed = Date.parse(value || '');
  return Number.isFinite(parsed) ? parsed : 0;
}

export function homeworkLifecycleState(item) {
  const submissionState = item?.submission?.status;
  if (item?.status === 'needs_revision' || submissionState === 'needs_revision') return 'needs_revision';
  if (item?.status === 'overdue') return 'overdue';
  if (submissionState === 'submitted' || item?.status === 'submitted') return 'submitted';
  if (submissionState === 'reviewed' || item?.status === 'reviewed') return 'reviewed';
  if (item?.status === 'assigned') return 'assigned';
  return item?.status || 'unknown';
}

function latestReview(item) {
  return [...(item?.submission?.reviews || [])]
    .filter(review => review && typeof review.feedback === 'string' && review.feedback.trim())
    .sort((a, b) => timeValue(b.createdAt) - timeValue(a.createdAt))[0] || null;
}

export function latestStudentVisibleFeedback(item) {
  const review = latestReview(item);
  const feedback = review?.feedback || item?.submission?.feedback || '';
  return typeof feedback === 'string' ? feedback.trim() : '';
}

function reviewTimestamp(item) {
  const review = latestReview(item);
  return timeValue(review?.createdAt || item?.submission?.submittedAt || item?.dueAt);
}

function dueOrder(a, b) {
  return timeValue(a.dueAt) - timeValue(b.dueAt) || String(a.id).localeCompare(String(b.id));
}

export function selectStudentLessonHomework(items, studentId) {
  if (!studentId || !Array.isArray(items)) return null;
  const own = items.filter(item =>
    item?.studentId === studentId &&
    !closedStates.has(item.status) &&
    !['cancelled', 'closed'].includes(item?.submission?.status)
  );
  const actionable = own
    .filter(item => studentActionStates.has(homeworkLifecycleState(item)))
    .sort((a, b) => {
      const priority = { needs_revision: 0, overdue: 1, assigned: 2, submitted: 3 };
      return priority[homeworkLifecycleState(a)] - priority[homeworkLifecycleState(b)] || dueOrder(a, b);
    });
  if (actionable.length) return actionable[0];
  return own
    .filter(item => homeworkLifecycleState(item) === 'reviewed')
    .sort((a, b) => reviewTimestamp(b) - reviewTimestamp(a) || dueOrder(a, b))[0] || null;
}

export function sortTeacherHomework(items) {
  const priority = { submitted: 0, needs_revision: 1, overdue: 2, assigned: 3, reviewed: 4 };
  return [...(Array.isArray(items) ? items : [])].sort((a, b) => {
    const aState = homeworkLifecycleState(a);
    const bState = homeworkLifecycleState(b);
    return (priority[aState] ?? 5) - (priority[bState] ?? 5) || dueOrder(a, b);
  });
}

export function summarizeTeacherHomework(items) {
  const summary = { assigned: 0, overdue: 0, submitted: 0, needs_revision: 0, reviewed: 0 };
  for (const item of Array.isArray(items) ? items : []) {
    const state = homeworkLifecycleState(item);
    if (Object.hasOwn(summary, state)) summary[state] += 1;
  }
  return summary;
}
