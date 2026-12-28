export function isValidDateOnly(value) {
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false
 try{return new Date(value+'T12:00:00Z').toISOString().slice(0,10)===value}catch{return false}
}
export function dedupePostponementRows(rows) {
 const ids=new Set(),pending=new Set()
 return [...rows].sort((a,b)=>{
  const x=Date.parse(a.createdAt),y=Date.parse(b.createdAt)
  return (Number.isFinite(y)?y:-Infinity)-(Number.isFinite(x)?x:-Infinity)
 }).filter(row=>{
  const id=row.id?.trim()||''
  if(id&&ids.has(id))return false
  if(id)ids.add(id)
  if(row.status!=='pending')return true
  const session=row.sessionId?.trim()||'',student=(row.studentId||row.student||'').trim().toLowerCase()
  if(!session||!student)return true
  const key=session+'\0'+student
  if(pending.has(key))return false
  pending.add(key);return true
 })
}
