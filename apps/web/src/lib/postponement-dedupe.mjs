const time = value => typeof value === 'string' && value.trim() ? Date.parse(value) : NaN

/** @param {readonly import('./academy-model').PostponementRequest[]} rows */
export function dedupePostponementRequests(rows) {
  const ids = new Set(), keys = new Set()
  return rows.map((r, i) => ({ r, i, t: time(r.createdAt) }))
    .sort((a, b) => Number.isNaN(a.t) ? Number.isNaN(b.t) ? a.i - b.i : 1 : Number.isNaN(b.t) ? -1 : b.t - a.t)
    .filter(({ r }) => {
      if (r.id && ids.has(r.id)) return false
      if (r.id) ids.add(r.id)
      if (r.status !== 'pending') return true
      const student = r.studentId?.trim() || r.student.trim().toLowerCase()
      const session = r.sessionId.trim()
      if (!student || !session) return true
      const key = session + ':' + student
      if (keys.has(key)) return false
      keys.add(key)
      return true
    }).map(({ r }) => r)
}
