export function assertPostponementRole(membership, expectedRole) {
  const allowedRole = expectedRole === 'admin' ? ['admin', 'owner'].includes(membership?.role) : membership?.role === expectedRole
  if (!membership || membership.is_active !== true || !allowedRole) {
    throw new Error('An active ' + expectedRole + ' academy membership is required.')
  }
}

export function assertStudentOwnsPlannedSession(session, studentId) {
  if (!session || session.student_id !== studentId || session.status !== 'planned') {
    throw new Error('Only the authenticated student may request a change to their own planned class.')
  }
}

export function isSamePendingPostponement(existing, proposedStartsAt, reason) {
  if (!existing || typeof existing.proposed_starts_at !== 'string') return false
  const existingTime = Date.parse(existing.proposed_starts_at)
  const requestedTime = Date.parse(proposedStartsAt)
  return Number.isFinite(existingTime) && Number.isFinite(requestedTime) &&
    existingTime === requestedTime &&
    String(existing.reason || '').trim() === String(reason || '').trim()
}

export function postponementFlightKey(academyId, userId, sessionId) {
  return [academyId, userId, sessionId].map(value => String(value || '').trim()).join(':')
}
