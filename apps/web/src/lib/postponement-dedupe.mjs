export function dedupePostponementRequests(rows) {
 const ids=new Set(),pairs=new Set()
 return rows.slice().sort((a,b)=>{const x=Date.parse(a.createdAt),y=Date.parse(b.createdAt);return +isNaN(x)-+isNaN(y)||y-x}).filter(r=>{
  const id=r.id.trim(),s=r.sessionId.trim(),u=r.studentId?.trim()||r.student.trim().toLowerCase()
  if(id&&ids.has(id))return false
  if(id)ids.add(id)
  if(r.status==='pending'&&s&&u){const k=s+':'+u;if(pairs.has(k))return false;pairs.add(k)}
  return true
 })
}