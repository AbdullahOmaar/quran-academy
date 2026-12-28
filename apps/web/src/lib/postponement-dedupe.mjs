const clean=v=>v?.trim?.()||''

export function dedupePostponementRequests(rows){
 const ids=new Set,pairs=new Set
 return rows.filter(r=>{
  const id=clean(r.id),session=clean(r.sessionId),student=clean(r.studentId)||clean(r.student).replace(/\s+/g,' ').toLowerCase(),pair=r.status==='pending'&&session&&student&&session+'\0'+student
  return !(id&&ids.has(id)||pair&&pairs.has(pair))&&(!id||ids.add(id))&&(!pair||pairs.add(pair))
 })
}
