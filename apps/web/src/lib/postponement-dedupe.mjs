const clean=v=>v?.trim?.()||''
const time=v=>typeof v==='string'?Date.parse(v):NaN

export function dedupePostponementRequests(rows){
 const seen=new Set
 return rows.slice().sort((a,b)=>{const x=time(a.createdAt),y=time(b.createdAt);return isNaN(x)-isNaN(y)||y-x}).filter(r=>{
  const id=clean(r.id)&&'i'+clean(r.id),s=clean(r.sessionId),u=clean(r.studentId)||clean(r.student).replace(/\s+/g,' ').toLowerCase(),pair=r.status==='pending'&&s&&u&&'p'+s+'\0'+u
  return !(id&&seen.has(id)||pair&&seen.has(pair))&&(!id||seen.add(id))&&(!pair||seen.add(pair))
 })
}
