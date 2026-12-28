const timestamp = value => {
  const parsed = typeof value === 'string' && value.trim() ? Date.parse(value) : Number.NaN
  return Number.isFinite(parsed) ? parsed : Number.NaN
}
const identity = value => typeof value === 'string' ? value.normalize('NFKC').trim().toLocaleLowerCase() : ''

/** @param {readonly import('./academy-model').PostponementRequest[]} rows */
export function dedupePostponementRequests(rows) {
  const ids = new Set()
  const pending = new Set()
  return rows
    .map((row, index) => ({ row, index, time: timestamp(row.createdAt) }))
    .sort((a, b) => {
      const aValid = Number.isFinite(a.time)
      const bValid = Number.isFinite(b.time)
      if (aValid !== bValid) return aValid ? -1 : 1
      return aValid ? b.time - a.time : a.index - b.index
    })
    .filter(({ row }) => {
      const id = identity(row.id)
      if (id) {
        if (ids.has(id)) return false
        ids.add(id)
      }
      if (row.status !== 'pending') return true
      const sessionId = identity(row.sessionId)
      const studentId = identity(row.studentId)
      const studentName = identity(row.student)
      const studentKey = studentId ? 'id:' + studentId : studentName ? 'name:' + studentName : ''
      if (!sessionId || !studentKey) return true
      const key = sessionId + '\u0000' + studentKey
      if (pending.has(key)) return false
      pending.add(key)
      return true
    })
    .map(({ row }) => row)
}
