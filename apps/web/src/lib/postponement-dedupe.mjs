export function dedupePostponementRequests(rows) {
 const ids = new Set(), pending = new Set()
 return rows.slice().sort((a,b) => {
  const x = Date.parse(a.createdAt?.trim?.() || ''), y = Date.parse(b.createdAt?.trim?.() || '')
  return isNaN(x)-isNaN(y) || y-x
 }).filter(r => {
  const id = r.id?.trim()
  if (id) { if (ids.has(id)) return false; ids.add(id) }
  if (r.status === 'pending') {
   const s = r.sessionId?.trim(), u = r.studentId?.trim() || r.student?.trim().toLowerCase()
   if (s && u) { const k = s+':'+u; if (pending.has(k)) return false; pending.add(k) }
  }
  return true
 })
}
