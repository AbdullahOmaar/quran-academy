import { useState } from 'react'
import type { PostponementRequest } from './lib/academy-model'
import { formatLocaleDigits, formatTime } from './lib/formatters'
import { readLanguage } from './i18n'
import { safeSessionText } from './lib/session-utils'
import WirdEmpty from './WirdEmpty'

type Filter='all'|'pending'|'approved'|'rejected'
type Props={requests:PostponementRequest[];initialFilter?:Filter}
const tx=(ar:string,en:string)=>readLanguage()==='en'?en:ar
const dateLabel=(value:string)=>new Date(value+'T12:00:00').toLocaleDateString(readLanguage()==='en'?'en-US':'ar-EG',{day:'numeric',month:'long'})

export default function TeacherPostponementTriage({requests,initialFilter='all'}:Props){
 const [filter,setFilter]=useState<Filter>(initialFilter)
 const counts={all:requests.length,pending:requests.filter(item=>item.status==='pending').length,approved:requests.filter(item=>item.status==='approved').length,rejected:requests.filter(item=>item.status==='rejected').length}
 const visible=filter==='all'?requests:requests.filter(item=>item.status===filter)
 const filters:[Filter,string,number][]=[
  ['all',tx('الكل','All'),counts.all],
  ['pending',tx('معلقة','Pending'),counts.pending],
  ['approved',tx('معتمدة','Approved'),counts.approved],
  ['rejected',tx('مرفوضة','Rejected'),counts.rejected]
 ]
 return <section className="panel">
  <div className="panel-head"><h3>{tx('طلبات التأجيل','Reschedule requests')} ({formatLocaleDigits(counts.all)})</h3></div>
  <div role="group" aria-label={tx('تصفية طلبات التأجيل','Filter postponement requests')} style={{display:'flex',flexWrap:'wrap',gap:8,marginBottom:14}}>
   {filters.map(([key,label,count])=><button key={key} type="button" className={filter===key?'btn btn-primary':'btn btn-secondary'} aria-pressed={filter===key} onClick={()=>setFilter(key)}>{label}<bdi dir="ltr">{formatLocaleDigits(count)}</bdi></button>)}
  </div>
  {visible.length?visible.map(request=><article className="request-card" key={request.id}><div className="request-main"><span className={`status ${request.status==='pending'?'pending':request.status==='approved'?'done':''}`}>{request.status==='pending'?tx('بانتظار الإدارة','Awaiting admin review'):request.status==='approved'?tx('تمت الموافقة','Approved'):tx('مرفوض','Rejected')}</span><h3>{request.student}</h3><p>{safeSessionText(request.sessionTitle,tx('عنوان الحصة غير متاح','Session title unavailable'))}</p><small>{tx('الموعد الحالي:','Current time:')} {dateLabel(request.originalDate)} · {formatTime(request.originalTime)}</small><small>{tx('الموعد المقترح:','Proposed time:')} {dateLabel(request.proposedDate)} · {formatTime(request.proposedTime)}</small><small>{tx('السبب:','Reason:')} {request.reason}</small>{request.reviewNote&&<small>{request.reviewNote}</small>}</div></article>):requests.length===0?<WirdEmpty title={tx('لا توجد طلبات تأجيل','No reschedule requests')} desc={tx('ستظهر هنا طلبات التأجيل المرتبطة بحصصك عندما يرسلها الطلاب.','Requests from students assigned to your classes will appear here.')}/>:<div className="form-hint" role="status"><span>{tx('لا توجد طلبات بهذه الحالة.','No requests match this status.')}</span><button type="button" className="plain-link" onClick={()=>setFilter('all')}>{tx('عرض كل الطلبات','Show all requests')}</button></div>}
 </section>
}
