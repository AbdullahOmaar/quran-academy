export function dedupePostponementRequests(rows) {
 const seen = new Set()
 return [...rows].sort((a,b) => {
  const x = Date.parse(typeof a.createdAt === 'string' ? a.createdAt : '')
  const y = Date.parse(typeof b.createdAt === 'string' ? b.createdAt : '')
  return (Number.isNaN(x) ? 1 : 0) - (Number.isNaN(y) ? 1 : 0) || y - x
 }).filter(row => {
  if (row.id && seen.has(row.id)) return false
  if (row.id) seen.add(row.id)
  const student = row.studentId?.trim() || row.student?.trim().toLowerCase()
  const session = row.sessionId?.trim()
  if (row.status === 'pending' && session && student) {
   const key = session + ':' + student
   if (seen.has(key)) return false
   seen.add(key)
  }
  return true
 })
}
