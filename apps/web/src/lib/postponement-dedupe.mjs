const c=v=>v&&v.trim()||''
export function dedupePostponementRequests(rows){const z=new Set;return rows.filter(({id,sessionId,studentId,student,status})=>{const i=c(id),s=c(sessionId),u=c(studentId)||c(student).toLowerCase(),a=i&&'i'+i,b=status==='pending'&&s&&u&&'p'+s+'\0'+u;return !(a&&z.has(a)||b&&z.has(b))&&(z.add(a),z.add(b),1)})}
