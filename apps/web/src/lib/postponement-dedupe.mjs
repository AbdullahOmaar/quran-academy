export function dedupePostponementRequests(rows) {
 const seen=new Set()
 return rows.slice().sort((a,b)=>{const x=Date.parse(a.createdAt||''),y=Date.parse(b.createdAt||'');return (isNaN(y)?-Infinity:y)-(isNaN(x)?-Infinity:x)}).filter(r=>{
  const id=r.id?.trim(),s=r.sessionId?.trim(),u=r.studentId?.trim()||r.student?.trim().toLowerCase()
  if(id&&seen.has('i'+id))return false
  if(id)seen.add('i'+id)
  if(r.status==='pending'&&s&&u){const k='p'+s+':'+u;if(seen.has(k))return false;seen.add(k)}
  return true
 })
}