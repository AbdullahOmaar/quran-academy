/** @param {readonly import('./academy-model').PostponementRequest[]} rows */
export function dedupePostponementRequests(rows) {
  const seen = new Set()
  return rows.slice().sort((a, b) => {
    const x = Date.parse(a.createdAt || ''), y = Date.parse(b.createdAt || '')
    return Number.isNaN(x) ? Number.isNaN(y) ? 0 : 1 : Number.isNaN(y) ? -1 : y - x
  }).filter(r => {
    const id = 'i' + r.id
    if (r.id && seen.has(id)) return false
    if (r.id) seen.add(id)
    if (r.status === 'pending') {
      const student = r.studentId?.trim() || r.student.trim().toLowerCase()
      const key = r.sessionId.trim() && student ? 'p' + r.sessionId.trim() + ':' + student : ''
      if (key) {
        if (seen.has(key)) return false
        seen.add(key)
      }
    }
    return true
  })
}
