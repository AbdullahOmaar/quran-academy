export function dedupePostponementRequests(rows){
 const ids=new Set<string>(),pairs=new Set<string>()
 return rows.slice().sort((a,b)=>{const x=Date.parse(a.createdAt),y=Date.parse(b.createdAt);return +isNaN(x)-+isNaN(y)||y-x}).filter(r=>{
  const id=r.id.trim(),s=r.sessionId.trim(),u=r.studentId?.trim()||r.student.trim().toLowerCase(),pair=r.status==='pending'&&s&&u&&s+':'+u
  if(id&&ids.has(id)||pair&&pairs.has(pair))return false
  if(id)ids.add(id);if(pair)pairs.add(pair)
  return true
 })
}