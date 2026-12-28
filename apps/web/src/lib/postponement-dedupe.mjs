const clean=v=>v?.trim()||''
export function dedupePostponementRequests(rows){const seen=new Set;return rows.filter(r=>{const id=clean(r.id),s=clean(r.sessionId),u=clean(r.studentId)||clean(r.student).toLowerCase(),a=id&&'i'+id,b=r.status==='pending'&&s&&u&&'p'+s+'\0'+u;return !(a&&seen.has(a)||b&&seen.has(b))&&(!a||seen.add(a))&&(!b||seen.add(b))})}
