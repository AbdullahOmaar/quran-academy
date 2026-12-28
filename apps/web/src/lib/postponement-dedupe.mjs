export function dedupePostponementRequests(rows) {
 const ids=new Set(),pending=new Set()
 return rows.slice().sort((a,b)=>{const x=Date.parse(a.createdAt||''),y=Date.parse(b.createdAt||'');return isNaN(x)-isNaN(y)||y-x}).filter(r=>{
  const id=r.id?.trim()
  if(id&&ids.has(id))return false
  if(id)ids.add(id)
  if(r.status!=='pending')return true
  const s=r.sessionId?.trim(),u=r.studentId?.trim()||r.student?.trim().toLowerCase()
  if(!s||!u)return true
  const k=s+':'+u
  if(pending.has(k))return false
  pending.add(k)
  return true
 })
}
