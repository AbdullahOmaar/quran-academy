export function dedupePostponementRequests(rows) {
 const seen=new Set()
 return rows.slice().sort((a,b)=>{const x=Date.parse(a.createdAt),y=Date.parse(b.createdAt);return (isNaN(y)?-Infinity:y)-(isNaN(x)?-Infinity:x)}).filter(r=>{
  const id=r.id?.trim(),key=r.status==='pending'&&r.sessionId?.trim()&&(r.studentId?.trim()||r.student?.trim().toLowerCase()),i='i'+id,p='p'+key
  if(id&&seen.has(i)||key&&seen.has(p))return false
  if(id)seen.add(i);if(key)seen.add(p)
  return true
 })
}