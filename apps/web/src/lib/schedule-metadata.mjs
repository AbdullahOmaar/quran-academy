export function isValidDateOnly(value) {
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false
 try{return new Date(value+'T12:00:00Z').toISOString().slice(0,10)===value}catch{return false}
}
export function dedupePostponementRows(rows) {
 const seen=new Set()
 return [...rows].sort((a,b)=>{
  const x=Date.parse(a.createdAt),y=Date.parse(b.createdAt)
  return Number.isFinite(y)?Number.isFinite(x)?y-x:-1:Number.isFinite(x)?1:0
 }).filter(row=>{
  const id=row.id?.trim(),session=row.sessionId?.trim(),student=(row.studentId||row.student||'').trim().toLowerCase()
  const keys=[id&&'i'+id,row.status==='pending'&&session&&student&&'p'+session+':'+student].filter(Boolean)
  if(keys.some(key=>seen.has(key)))return false
  keys.forEach(key=>seen.add(key));return true
 })
}
