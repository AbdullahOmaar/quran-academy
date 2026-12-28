export function dedupePostponementRequests(rows){
 const seen=new Set()
 return rows.slice().sort((a,b)=>{const x=Date.parse(a.createdAt),y=Date.parse(b.createdAt);return isNaN(x)-isNaN(y)||y-x}).filter(r=>{
  const id=r.id.trim(),s=r.sessionId.trim(),u=r.studentId?.trim()||r.student.trim().toLowerCase(),i='i'+id,k=r.status==='pending'&&s&&u&&'p'+s+':'+u
  return !(id&&seen.has(i)||k&&seen.has(k))&&(!id||seen.add(i))&&(!k||seen.add(k))
 })
}