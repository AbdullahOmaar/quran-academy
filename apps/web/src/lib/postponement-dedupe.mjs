const key = value => typeof value === 'string' ? value.trim().toLowerCase() : ''
const time = value => typeof value === 'string' ? Date.parse(value) : Number.NaN

/** @param {readonly import('./academy-model').PostponementRequest[]} rows */
export function dedupePostponementRequests(rows) {
  const ids = new Set(), pending = new Set()
  return [...rows].sort((a, b) => {
    const left = time(a.createdAt), right = time(b.createdAt)
    return Number.isNaN(left) ? Number.isNaN(right) ? 0 : 1 : Number.isNaN(right) ? -1 : right - left
  }).filter(row => {
    const id = key(row.id)
    if (id && ids.has(id)) return false
    if (id) ids.add(id)
    if (row.status !== 'pending') return true
    const session = key(row.sessionId), student = key(row.studentId) || key(row.student)
    if (!session || !student) return true
    const pair = session + ':' + student
    if (pending.has(pair)) return false
    pending.add(pair)
    return true
  })
}
