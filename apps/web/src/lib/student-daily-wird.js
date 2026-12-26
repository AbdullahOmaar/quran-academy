const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;

function validDay(value) {
  return typeof value === 'string' && DAY_KEY.test(value) &&
    Number.isFinite(Date.parse(value + 'T12:00:00.000Z')) &&
    new Date(value + 'T12:00:00.000Z').toISOString().slice(0, 10) === value;
}

function shiftDay(value, offset) {
  const date = new Date(value + 'T12:00:00.000Z');
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

function unapprovedDemoAssessment(assessment) {
  const content = [assessment?.note, assessment?.homework].filter(Boolean).join(' ');
  return /\bDEMO\b/i.test(content) &&
    /(فقط|غير معتمد|ليس تقييمًا فعليًا|not an actual assessment|not approved)/i.test(content);
}

/** Select the newest real assessment, then use only its homework (never fall back to older work). */
export function selectLatestAssignedHomework(assessments) {
  const latest = (Array.isArray(assessments) ? assessments : [])
    .filter(item => item && !unapprovedDemoAssessment(item) && typeof item.date === 'string')
    .slice()
    .sort((a, b) => {
      const left = Date.parse(a.date);
      const right = Date.parse(b.date);
      return (Number.isFinite(right) ? right : 0) - (Number.isFinite(left) ? left : 0);
    })[0];
  const homework = typeof latest?.homework === 'string' ? latest.homework.trim() : '';
  if (!latest || !homework) return null;
  return {
    assessmentId: String(latest.id || ''),
    homework,
    date: latest.date,
    sessionTitle: typeof latest.sessionTitle === 'string' ? latest.sessionTitle.trim() : '',
  };
}

export function reviewStorageKey(studentId) {
  return 'wird-student-daily-reviewed-v1:' + String(studentId || '');
}

export function normalizeReviewDays(days) {
  return [...new Set((Array.isArray(days) ? days : []).filter(validDay))].sort();
}

export function addReviewDay(days, todayKey) {
  if (!validDay(todayKey)) return normalizeReviewDays(days);
  return normalizeReviewDays([...(Array.isArray(days) ? days : []), todayKey]);
}

/** Count explicit review acknowledgements, not app opens or plan creation. */
export function getReviewStreak(days, todayKey) {
  if (!validDay(todayKey)) return 0;
  const reviewed = new Set(normalizeReviewDays(days));
  let cursor = reviewed.has(todayKey) ? todayKey : shiftDay(todayKey, -1);
  let streak = 0;
  while (reviewed.has(cursor)) {
    streak += 1;
    cursor = shiftDay(cursor, -1);
  }
  return streak;
}
