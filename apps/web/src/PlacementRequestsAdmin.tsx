import {useCallback,useEffect,useState} from 'react';
import {CheckCircle2,Clock3,RefreshCw} from 'lucide-react';
import {isAcademyDemoSession,loadPublicInquiries,reviewPublicInquiry,type PublicInquiry} from './lib/sync';

const statusLabel:Record<PublicInquiry['status'],string>={pending:'بانتظار المراجعة',contacted:'تم التواصل',reviewed:'تمت المراجعة',closed:'مغلق'};
export default function PlacementRequestsAdmin(){
 const demoSession=isAcademyDemoSession();
 const [rows,setRows]=useState<PublicInquiry[]>([]);
 const [loading,setLoading]=useState(true),[busy,setBusy]=useState(''),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const refresh=useCallback(async()=>{if(demoSession){setRows([]);setError('');setLoading(false);return}setLoading(true);setError('');try{setRows(await loadPublicInquiries())}catch{setError('تعذّر تحميل طلبات التواصل وتحديد المستوى حاليًا. حاول مجددًا.')}finally{setLoading(false)}},[demoSession]);
 useEffect(()=>{void refresh()},[refresh]);
 async function update(row:PublicInquiry,status:PublicInquiry['status']){setBusy(row.id);setError('');setNotice('');try{await reviewPublicInquiry(row.id,status);setRows(items=>items.map(item=>item.id===row.id?{...item,status,reviewedAt:new Date().toISOString()}:item));setNotice('تم حفظ حالة الطلب.')}catch{setError('تعذّر حفظ حالة الطلب. تحقق من صلاحيات الإدارة ثم حاول مجددًا.')}finally{setBusy('')}}
 return <section className="public-inquiries-admin">
  <header className="panel-head"><div><span className="eyebrow">متابعة العملاء</span><h1>طلبات تحديد المستوى والتواصل</h1><p>الطلبات المرسلة من الصفحة الرئيسية، مع مراجعة إدارية لكل طلب.</p></div>{!demoSession&&<button type="button" className="plain-link" onClick={()=>void refresh()} disabled={loading}><RefreshCw size={15}/> تحديث</button>}</header>
  {notice&&<p className="form-success" role="status">{notice}</p>}
  {demoSession?<div className="panel public-inquiry-demo-state"><p>طلبات التواصل الحقيقية تظهر عند الدخول بحساب إدارة موثّق. وضع العرض لا يعرض طلبات فعلية.</p><span className="feature-coming-soon">قريبًا في وضع العرض</span></div>:error?<div className="panel public-inquiry-load-error"><p className="form-error" role="alert">{error}</p><button type="button" className="btn outline" onClick={()=>void refresh()} disabled={loading}>إعادة المحاولة</button></div>:loading?<p role="status">جارٍ تحميل الطلبات…</p>:rows.length===0?<div className="panel"><p>لا توجد طلبات جديدة حاليًا.</p></div>:<div className="public-inquiry-list">{rows.map(row=><article className="panel public-inquiry-card" key={row.id}>
   <div className="public-inquiry-card-head"><div><span className="eyebrow">{row.requestType==='placement'?'تحديد مستوى':'طلب تواصل'}</span><h2>{row.fullName}</h2></div><span className={'plan-status '+(row.status==='pending'?'active':'')}>{statusLabel[row.status]}</span></div>
   <p><b>وسيلة التواصل:</b> <bdi dir="auto">{row.contact}</bdi></p>
   {row.requestedLevel&&<p><b>المستوى المبدئي:</b> {row.requestedLevel==='beginner'?'أحتاج تأسيسًا في القراءة':row.requestedLevel==='intermediate'?'أقرأ وأحفظ وأحتاج ضبطًا ومراجعة':'متقن وأبحث عن تثبيت ومتابعة'}</p>}
   {row.message&&<p className="public-inquiry-message">{row.message}</p>}
   <small><Clock3 size={14}/> {new Date(row.createdAt).toLocaleString('ar-EG')}</small>
   <div className="public-inquiry-actions">
    {(['contacted','reviewed','closed'] as const).map(status=><button key={status} type="button" className={row.status===status?'btn primary':'btn outline'} disabled={busy===row.id||row.status===status} onClick={()=>void update(row,status)}>{status==='contacted'?'تم التواصل':status==='reviewed'?'تمت المراجعة':'إغلاق الطلب'}</button>)}
   </div>
  </article>)}</div>}
  <p className="public-inquiry-privacy"><CheckCircle2 size={15}/> لا تظهر هذه البيانات إلا لأصحاب صلاحية إدارة الأكاديمية.</p>
 </section>
}
