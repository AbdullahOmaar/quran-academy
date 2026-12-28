const identity = value => typeof value === 'string' ? value.trim().toLowerCase() : ''
const timestamp = value => typeof value === 'string' ? Date.parse(value) : Number.NaN

/** @param {readonly import('./academy-model').PostponementRequest[]} rows */
export function dedupePostponementRequests(rows) {
  const ids = new Set()
  const pending = new Set()
  return [...rows].sort((a, b) => {
    const left = timestamp(a.createdAt), right = timestamp(b.createdAt)
    return Number.isFinite(left) ? Number.isFinite(right) ? right - left : -1 : Number.isFinite(right) ? 1 : 0
  }).filter(row => {
    const id = identity(row.id)
    if (id && ids.has(id)) return false
    if (id) ids.add(id)
    if (row.status !== 'pending') return true
    const session = identity(row.sessionId), studentId = identity(row.studentId), studentName = identity(row.student)
    const student = studentId ? 'id:' + studentId : studentName ? 'name:' + studentName : ''
    if (!session || !student) return true
    const key = session + ':' + student
    if (pending.has(key)) return false
    pending.add(key)
    return true
  })
}
