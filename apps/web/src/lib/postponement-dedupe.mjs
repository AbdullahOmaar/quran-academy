export function dedupePostponementRequests(rows) {
 const ids=new Set(),pending=new Set()
 return rows.slice().sort((a,b)=>{const x=Date.parse(typeof a.createdAt==='string'?a.createdAt:''),y=Date.parse(typeof b.createdAt==='string'?b.createdAt:'');return (Number.isFinite(y)?y:-Infinity)-(Number.isFinite(x)?x:-Infinity)}).filter(r=>{
  const id=r.id?.trim(),s=r.sessionId?.trim(),u=r.studentId?.trim()||r.student?.trim().toLowerCase()
  if(id&&ids.has(id))return false
  if(id)ids.add(id)
  if(r.status==='pending'&&s&&u){const k=s+':'+u;if(pending.has(k))return false;pending.add(k)}
  return true
 })
}