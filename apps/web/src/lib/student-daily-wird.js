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
  const assessmentId = String(latest?.id || '');
  if (!latest || !assessmentId || !homework) return null;
  return {
    assessmentId,
    homework,
    date: latest.date,
    sessionTitle: typeof latest.sessionTitle === 'string' ? latest.sessionTitle.trim() : '',
  };
}

export function reviewStorageKey(studentId) {
  return 'wird-student-daily-reviewed-v1:' + String(studentId || '');
}

export function normalizeReviewDays(records) {
  const normalized = new Map();
  for (const record of Array.isArray(records) ? records : []) {
    const day = typeof record === 'string' ? record : record?.day;
    const assessmentId = typeof record === 'object' && record ? String(record.assessmentId || '') : '';
    if (!validDay(day)) continue;
    const key = day + ':' + assessmentId;
    normalized.set(key, { day, assessmentId });
  }
  return [...normalized.values()].sort((a, b) => a.day.localeCompare(b.day) || a.assessmentId.localeCompare(b.assessmentId));
}

export function addReviewDay(records, todayKey, assessmentId) {
  if (!validDay(todayKey) || !assessmentId) return normalizeReviewDays(records);
  return normalizeReviewDays([...(Array.isArray(records) ? records : []), { day: todayKey, assessmentId }]);
}

export function hasReviewedAssessmentToday(records, todayKey, assessmentId) {
  return Boolean(validDay(todayKey) && assessmentId &&
    normalizeReviewDays(records).some(record => record.day === todayKey && record.assessmentId === assessmentId));
}

/** Count unique explicit review days, not app opens or plan creation. */
export function getReviewStreak(records, todayKey) {
  if (!validDay(todayKey)) return 0;
  const reviewed = new Set(normalizeReviewDays(records).map(record => record.day));
  let cursor = reviewed.has(todayKey) ? todayKey : shiftDay(todayKey, -1);
  let streak = 0;
  while (reviewed.has(cursor)) {
    streak += 1;
    cursor = shiftDay(cursor, -1);
  }
  return streak;
}
