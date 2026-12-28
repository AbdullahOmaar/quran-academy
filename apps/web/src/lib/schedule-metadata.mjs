export function isValidDateOnly(value) {
 if(typeof value!=='string'||!/^\\d{4}-\\d{2}-\\d{2}$/.test(value))return false
 const date=new Date(value+'T00:00:00Z')
 return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===value
}
export function isValidTimeOnly(value) {
 return typeof value==='string'&&/^([01]\\d|2[0-3]):[0-5]\\d$/.test(value)
}
export function dedupePostponementRows(rows) {
 const ids=new Set(),pending=new Set()
 return [...rows].sort((a,b)=>{
  const x=Date.parse(a.createdAt),y=Date.parse(b.createdAt)
  return (Number.isFinite(y)?y:-Infinity)-(Number.isFinite(x)?x:-Infinity)
 }).filter(row=>{
  const id=String(row.id??'').trim()
  if(id&&ids.has(id))return false
  if(id)ids.add(id)
  if(row.status!=='pending')return true
  const session=String(row.sessionId??'').trim()
  const student=String(row.studentId||row.student||'').trim().toLowerCase()
  if(!session||!student)return true
  const key=session+'\\0'+student
  if(pending.has(key))return false
  pending.add(key)
  return true
 })
}
