const c=v=>v?.trim()||''
export function dedupePostponementRequests(rows){const z=new Set;return rows.filter(r=>{const i=c(r.id),s=c(r.sessionId),u=c(r.studentId)||c(r.student).toLowerCase(),b=r.status==='pending'&&s&&u&&s+'\0'+u;return !(i&&z.has(i)||b&&z.has(b))&&z.add(i).add(b)})}
