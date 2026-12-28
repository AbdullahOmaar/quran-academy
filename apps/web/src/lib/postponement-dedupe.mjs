const normalized=(value)=>typeof value==='string'?value.trim():''
const timestamp=(value)=>typeof value==='string'&&value.trim()?Date.parse(value):Number.NaN

export function dedupePostponementRequests(rows){
 const seenRequestIds=new Set()
 const seenPendingIdentities=new Set()
 return rows.slice().sort((a,b)=>{
  const left=timestamp(a?.createdAt),right=timestamp(b?.createdAt)
  const leftInvalid=Number.isNaN(left),rightInvalid=Number.isNaN(right)
  if(leftInvalid!==rightInvalid)return leftInvalid?1:-1
  if(leftInvalid)return 0
  return right-left
 }).filter(row=>{
  const id=normalized(row?.id)
  const sessionId=normalized(row?.sessionId)
  const studentId=normalized(row?.studentId)
  const studentName=normalized(row?.student).replace(/\s+/g,' ').toLocaleLowerCase()
  const studentIdentity=studentId||studentName
  const requestKey=id?JSON.stringify(['request',id]):''
  const pendingKey=row?.status==='pending'&&sessionId&&studentIdentity
   ?JSON.stringify(['pending',sessionId,studentIdentity])
   :''
  if((requestKey&&seenRequestIds.has(requestKey))||(pendingKey&&seenPendingIdentities.has(pendingKey)))return false
  if(requestKey)seenRequestIds.add(requestKey)
  if(pendingKey)seenPendingIdentities.add(pendingKey)
  return true
 })
}
