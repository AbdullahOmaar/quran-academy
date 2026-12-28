const clean=v=>typeof v==='string'?v.trim():''
const time=v=>typeof v==='string'&&v.trim()?Date.parse(v):NaN

export function dedupePostponementRequests(rows){
 const ids=new Set(),pairs=new Set()
 return rows.slice().sort((a,b)=>{const x=time(a?.createdAt),y=time(b?.createdAt);return isNaN(x)-isNaN(y)||y-x}).filter(r=>{
  const id=clean(r?.id),s=clean(r?.sessionId),u=clean(r?.studentId)||clean(r?.student).replace(/\s+/g,' ').toLowerCase(),k=r?.status==='pending'&&s&&u&&s+'\0'+u
  return !(id&&ids.has(id)||k&&pairs.has(k))&&(!id||ids.add(id))&&(!k||pairs.add(k))
 })
}
