const clean=v=>v?.trim?.()||''
export function dedupePostponementRequests(rows){const seen=new Set;return rows.filter(r=>{const id=clean(r.id),s=clean(r.sessionId),u=clean(r.studentId)||clean(r.student).replace(/\s+/g,' ').toLowerCase(),a=id&&'i'+id,b=r.status==='pending'&&s&&u&&'p'+s+'\0'+u;if(a&&seen.has(a)||b&&seen.has(b))return false;if(a)seen.add(a);if(b)seen.add(b);return true})}
