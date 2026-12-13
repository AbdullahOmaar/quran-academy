export const OPERATION_VERSION = 1;

export const OPERATION_TYPES = Object.freeze({
  SCHEDULE_SESSION: 'session.schedule',
  MARK_ATTENDANCE: 'attendance.mark',
  SUBMIT_RECITATION: 'recitation.submit',
});

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ATTENDANCE = new Set(['present', 'absent', 'late', 'excused']);
const LEARNING_TYPES = new Set(['memorization', 'revision', 'recitation']);

function requireUuid(value, field) {
  if (typeof value !== 'string' || !UUID.test(value)) throw new Error(field + ' must be a UUID');
}
function requireText(value, field, max = 500) {
  if (typeof value !== 'string' || !value.trim() || value.length > max) throw new Error(field + ' is invalid');
}
function requireDate(value, field) {
  if (typeof value !== 'string' || !Number.isFinite(Date.parse(value))) throw new Error(field + ' must be an ISO date');
}

export function validateOperation(input) {
  if (!input || input.version !== OPERATION_VERSION) throw new Error('Unsupported operation version');
  requireUuid(input.id, 'id');
  requireUuid(input.entityId, 'entityId');
  requireDate(input.occurredAt, 'occurredAt');
  const data = input.data;
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('data must be an object');

  switch (input.type) {
    case OPERATION_TYPES.SCHEDULE_SESSION:
      requireUuid(data.studentId, 'studentId');
      requireUuid(data.teacherId, 'teacherId');
      requireText(data.title, 'title', 160);
      requireDate(data.startsAt, 'startsAt');
      requireDate(data.endsAt, 'endsAt');
      if (Date.parse(data.endsAt) <= Date.parse(data.startsAt)) throw new Error('endsAt must be after startsAt');
      if (data.mode !== undefined && !['online', 'in_person', 'hybrid'].includes(data.mode)) throw new Error('mode is invalid');
      break;
    case OPERATION_TYPES.MARK_ATTENDANCE:
      requireUuid(data.sessionId, 'sessionId');
      requireUuid(data.studentId, 'studentId');
      if (!ATTENDANCE.has(data.status)) throw new Error('attendance status is invalid');
      break;
    case OPERATION_TYPES.SUBMIT_RECITATION:
      requireUuid(data.sessionId, 'sessionId');
      requireUuid(data.studentId, 'studentId');
      if (!LEARNING_TYPES.has(data.recordType)) throw new Error('recordType is invalid');
      requireText(data.riwayahCode, 'riwayahCode', 32);
      requireText(data.surahName, 'surahName', 100);
      requireText(data.verseRange, 'verseRange', 80);
      if (data.assessment !== undefined) {
        for (const key of ['overallScore', 'memorizationScore', 'tajweedScore', 'fluencyScore', 'focusScore']) {
          if (!Number.isInteger(data.assessment[key]) || data.assessment[key] < 1 || data.assessment[key] > 5) throw new Error(key + ' must be between 1 and 5');
        }
      }
      break;
    default:
      throw new Error('Unsupported operation type: ' + String(input.type));
  }
  return input;
}

export function createOperation({ type, entityId, data, now = () => new Date(), createId = () => globalThis.crypto.randomUUID() }) {
  const operation = {
    version: OPERATION_VERSION,
    id: createId(),
    type,
    entityId,
    occurredAt: now().toISOString(),
    data,
  };
  return Object.freeze(validateOperation(operation));
}

/**
 * Client-side preflight only. Database RLS and the trusted worker must repeat
 * authorization using auth.uid(), live membership, and object relationships.
 */
export function canApplyOperation(actor, operation, target = {}) {
  if (!actor || !actor.membershipActive || actor.academyId !== target.academyId) return false;
  const role = actor.role;
  if (role === 'owner' || role === 'admin') return true;
  if (role === 'guardian') return false;

  if (operation.type === OPERATION_TYPES.SCHEDULE_SESSION) {
    return role === 'teacher' && operation.data.teacherId === actor.personId;
  }
  if (operation.type === OPERATION_TYPES.MARK_ATTENDANCE) {
    return role === 'teacher' &&
      target.sessionTeacherId === actor.personId &&
      target.studentId === operation.data.studentId;
  }
  if (operation.type === OPERATION_TYPES.SUBMIT_RECITATION) {
    if (role === 'teacher') {
      return target.sessionTeacherId === actor.personId && target.studentId === operation.data.studentId;
    }
    return role === 'student' && actor.personId === operation.data.studentId && target.studentId === actor.personId;
  }
  return false;
}

export function retryDelayMs(attempt, baseMs = 1000, maxMs = 300000) {
  if (!Number.isInteger(attempt) || attempt < 1) throw new Error('attempt must be a positive integer');
  return Math.min(baseMs * (2 ** Math.min(attempt - 1, 20)), maxMs);
}

/**
 * Synchronous reference model for the SQL SKIP LOCKED claim function.
 * Production claims are made atomically by private.claim_offline_operations.
 */
export function claimBatch(queue, workerId, nowMs, limit = 10, leaseMs = 60000) {
  if (!workerId || !Number.isFinite(nowMs) || !Number.isInteger(limit) || limit < 1) throw new Error('Invalid claim arguments');
  const eligible = queue
    .filter(item =>
      ((item.status === 'queued' || item.status === 'retrying') && (!item.nextAttemptAt || Date.parse(item.nextAttemptAt) <= nowMs)) ||
      (item.status === 'processing' && item.leaseExpiresAt && Date.parse(item.leaseExpiresAt) <= nowMs)
    )
    .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt))
    .slice(0, limit);
  for (const item of eligible) {
    item.status = 'processing';
    item.claimedBy = workerId;
    item.leaseExpiresAt = new Date(nowMs + leaseMs).toISOString();
    item.attemptCount = (item.attemptCount || 0) + 1;
  }
  return eligible;
}
