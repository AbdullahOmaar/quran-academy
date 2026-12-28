const c=v=>v&&v.trim()||''
export function dedupePostponementRequests(rows){const z={};return rows.filter(r=>{const i=c(r.id),s=c(r.sessionId),u=c(r.studentId)||c(r.student).toLowerCase(),a=i&&'i'+i+'\0',b=r.status==='pending'&&s&&u&&'p'+s+'\0'+u+'\0';return !(a&&z[a]||b&&z[b])&&(z[a]=z[b]=1)})}
