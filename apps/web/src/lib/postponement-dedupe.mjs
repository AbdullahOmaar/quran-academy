const c=v=>v?.trim()
export function dedupePostponementRequests(rows){const i=new Set,p=new Set;return rows.filter(r=>{const a=c(r.id),s=c(r.sessionId),u=c(r.studentId)||c(r.student)?.toLowerCase(),b=r.status==='pending'&&s&&u&&s+'\0'+u;return !(a&&i.has(a)||b&&p.has(b))&&(!a||i.add(a))&&(!b||p.add(b))})}
