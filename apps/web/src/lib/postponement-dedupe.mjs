export function dedupePostponementRequests(rows){
 const seen=Object.create(null)
 return rows.slice().sort((a,b)=>{const x=Date.parse(a.createdAt),y=Date.parse(b.createdAt);return isNaN(x)-isNaN(y)||y-x}).filter(r=>{
  const id=r.id.trim(),s=r.sessionId.trim(),u=r.studentId?.trim()||r.student.trim().toLowerCase(),k=r.status==='pending'&&s&&u&&s+':'+u
  if(id&&seen['i'+id]||k&&seen['p'+k])return false
  if(id)seen['i'+id]=1;if(k)seen['p'+k]=1
  return true
 })
}