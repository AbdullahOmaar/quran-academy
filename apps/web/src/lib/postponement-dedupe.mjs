/** @param {readonly import('./academy-model').PostponementRequest[]} rows */
export function dedupePostponementRequests(rows) {
  const ids = new Set(), pending = new Set()
  return rows.slice().sort((a, b) => {
    const x = typeof a.createdAt === 'string' ? Date.parse(a.createdAt) : NaN
    const y = typeof b.createdAt === 'string' ? Date.parse(b.createdAt) : NaN
    return Number.isNaN(x) ? Number.isNaN(y) ? 0 : 1 : Number.isNaN(y) ? -1 : y - x
  }).filter(r => {
    if (r.id && ids.has(r.id)) return false
    if (r.id) ids.add(r.id)
    if (r.status !== 'pending') return true
    const student = r.studentId?.trim() || r.student.trim().toLowerCase()
    const key = r.sessionId.trim() && student ? r.sessionId.trim() + ':' + student : ''
    if (!key) return true
    if (pending.has(key)) return false
    pending.add(key)
    return true
  })
}
