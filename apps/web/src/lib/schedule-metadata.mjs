/** @param {unknown} value */
export function isValidDateOnly(value) {
  if (typeof value !== 'string' || !/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) return false
  const parsed = new Date(value + 'T00:00:00.000Z')
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}

/**
 * Sort newest valid requests first, retain stable order for malformed timestamps,
 * and deduplicate only when a non-empty identity key is available.
 * @template { { id?: unknown, sessionId?: unknown, studentId?: unknown, student?: unknown, status?: unknown, createdAt?: unknown } } T
 * @param {readonly T[]} rows
 * @returns {T[]}
 */
export function dedupePostponementRows(rows) {
  const seenIds = new Set()
  const seenPending = new Set()
  return rows.map((row, index) => ({
    row,
    index,
    createdAt: typeof row.createdAt === 'string' ? Date.parse(row.createdAt) : Number.NaN,
  })).sort((a, b) => {
    const aValid = Number.isFinite(a.createdAt)
    const bValid = Number.isFinite(b.createdAt)
    if (aValid && bValid) return b.createdAt - a.createdAt || a.index - b.index
    if (aValid !== bValid) return aValid ? -1 : 1
    return a.index - b.index
  }).filter(({ row }) => {
    const requestId = typeof row.id === 'string' ? row.id.trim() : ''
    if (requestId && seenIds.has(requestId)) return false
    if (requestId) seenIds.add(requestId)
    if (row.status !== 'pending') return true
    const sessionId = typeof row.sessionId === 'string' ? row.sessionId.trim() : ''
    const studentId = typeof row.studentId === 'string' ? row.studentId.trim() : ''
    const studentName = typeof row.student === 'string' ? row.student.trim().toLocaleLowerCase() : ''
    const studentKey = studentId || studentName
    if (!sessionId || !studentKey) return true
    const key = JSON.stringify([sessionId, studentKey])
    if (seenPending.has(key)) return false
    seenPending.add(key)
    return true
  }).map(({ row }) => row)
}

/** @param {unknown} value */
export function isValidTimeOnly(value) {
  return typeof value === 'string' && /^([01]\\d|2[0-3]):[0-5]\\d$/.test(value)
}
