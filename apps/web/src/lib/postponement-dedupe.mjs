const trim=value=>typeof value==='string'?value.trim():''
const time=value=>typeof value==='string'&&value.trim()?Date.parse(value):NaN

export function dedupePostponementRequests(rows){
 const ids=new Set(),pairs=new Set()
 return rows.slice().sort((a,b)=>{
  const x=time(a?.createdAt),y=time(b?.createdAt)
  return Number.isNaN(x)?(Number.isNaN(y)?0:1):Number.isNaN(y)?-1:y-x
 }).filter(row=>{
  const id=trim(row?.id),session=trim(row?.sessionId)
  const student=trim(row?.studentId)||trim(row?.student).replace(/\s+/g,' ').toLowerCase()
  const pair=row?.status==='pending'&&session&&student?session+'\0'+student:''
  if(id&&ids.has(id)||pair&&pairs.has(pair))return false
  if(id)ids.add(id)
  if(pair)pairs.add(pair)
  return true
 })
}
