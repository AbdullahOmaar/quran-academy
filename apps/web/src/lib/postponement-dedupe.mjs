const c=v=>v?.trim()||''
export function dedupePostponementRequests(rows){const z=new Set;return rows.filter(r=>{const i=c(r.id),s=c(r.sessionId),u=c(r.studentId)||c(r.student).toLowerCase(),a=i&&'i'+i,b=r.status==='pending'&&s&&u&&'p'+s+'\0'+u;return !(a&&z.has(a)||b&&z.has(b))&&(!a||z.add(a))&&(!b||z.add(b))})}
