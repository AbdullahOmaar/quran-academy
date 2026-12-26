import {useCallback,useEffect,useState} from 'react';
import {CheckCircle2,Clock3,RefreshCw} from 'lucide-react';
import {loadPublicInquiries,reviewPublicInquiry,type PublicInquiry} from './lib/sync-public-admin';
import WirdEmpty from './WirdEmpty';

const tx=(ar:string,en:string)=>document.documentElement.lang==='en'?en:ar;
const statusLabel=(status:PublicInquiry['status'])=>({
 pending:tx('بانتظار المراجعة','Awaiting review'),
 contacted:tx('تم التواصل','Contacted'),
 reviewed:tx('تمت المراجعة','Reviewed'),
 closed:tx('مغلق','Closed')
})[status];
export default function PlacementRequestsAdmin({demoSession}:{demoSession:boolean}){
 const [rows,setRows]=useState<PublicInquiry[]>([]);
 const [loading,setLoading]=useState(true),[busy,setBusy]=useState(''),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const refresh=useCallback(async()=>{if(demoSession){setRows([]);setError('');setLoading(false);return}setLoading(true);setError('');try{setRows(await loadPublicInquiries())}catch{setError(tx('تعذّر تحميل طلبات التواصل وتحديد المستوى حاليًا. حاول مجددًا.','Placement requests are currently unavailable. Please try again.'))}finally{setLoading(false)}},[demoSession]);
 useEffect(()=>{void refresh()},[refresh]);
 async function update(row:PublicInquiry,status:PublicInquiry['status']){setBusy(row.id);setError('');setNotice('');try{await reviewPublicInquiry(row.id,status);setRows(items=>items.map(item=>item.id===row.id?{...item,status,reviewedAt:new Date().toISOString()}:item));setNotice(tx('تم حفظ حالة الطلب.','Request status saved.'))}catch{setError(tx('تعذّر حفظ حالة الطلب. تحقق من صلاحيات الإدارة ثم حاول مجددًا.','Could not save the request status. Check admin permissions and try again.'))}finally{setBusy('')}}
 return <section className="public-inquiries-admin">
  <header className="panel-head"><div><span className="eyebrow">{tx('متابعة العملاء','Customer follow-up')}</span><h1>{tx('طلبات تحديد المستوى والتواصل','Placement and contact requests')}</h1><p>{tx('الطلبات المرسلة من الصفحة الرئيسية، مع مراجعة إدارية لكل طلب.','Requests sent from the homepage, with an admin review for each request.')}</p></div>{!demoSession&&<button type="button" className="plain-link" onClick={()=>void refresh()} disabled={loading}><RefreshCw size={15}/> {tx('تحديث','Refresh')}</button>}</header>
  {notice&&<p className="form-success" role="status">{notice}</p>}
  {demoSession?<div className="panel public-inquiry-demo-state"><WirdEmpty title={tx('متابعة الطلبات قريبًا','Request management coming soon')} desc={tx('تظهر الطلبات الحقيقية بعد الدخول بحساب إدارة موثّق. وضع العرض لا يعرض بيانات عملاء فعلية.','Real requests appear after signing in with a verified admin account. Demo mode never shows real customer data.')}/><span className="feature-coming-soon">{tx('قريبًا','Coming soon')}</span></div>:error?<div className="panel public-inquiry-load-error"><p className="form-error" role="alert">{error}</p><button type="button" className="btn outline" onClick={()=>void refresh()} disabled={loading}>{tx('إعادة المحاولة','Try again')}</button></div>:loading?<p role="status">{tx('جارٍ تحميل الطلبات…','Loading requests…')}</p>:rows.length===0?<div className="panel"><WirdEmpty title={tx('لا توجد طلبات جديدة','No new requests')} desc={tx('ستظهر هنا طلبات تحديد المستوى والتواصل عند وصولها.','Placement and contact requests will appear here when received.')}/></div>:<div className="public-inquiry-list">{rows.map(row=><article className="panel public-inquiry-card" key={row.id}>
   <div className="public-inquiry-card-head"><div><span className="eyebrow">{row.requestType==='placement'?tx('تحديد مستوى','Placement') :tx('طلب تواصل','Contact request')}</span><h2>{row.fullName}</h2></div><span className={'plan-status '+(row.status==='pending'?'active':'')}>{statusLabel(row.status)}</span></div>
   <p><b>{tx('وسيلة التواصل:','Contact:')}</b> <bdi dir="auto">{row.contact}</bdi></p>
   {row.requestedLevel&&<p><b>{tx('المستوى المبدئي:','Starting level:')}</b> {row.requestedLevel==='beginner'?tx('أحتاج تأسيسًا في القراءة','I need reading foundations'):row.requestedLevel==='intermediate'?tx('أقرأ وأحفظ وأحتاج ضبطًا ومراجعة','I can read and memorize; I need refinement and review'):tx('متقن وأبحث عن تثبيت ومتابعة','I am proficient and looking for retention and follow-up')}</p>}
   {row.message&&<p className="public-inquiry-message">{row.message}</p>}
   <small><Clock3 size={14}/> {new Date(row.createdAt).toLocaleString(document.documentElement.lang==='en'?'en-US':'ar-EG')}</small>
   <div className="public-inquiry-actions">
    {(['contacted','reviewed','closed'] as const).map(status=><button key={status} type="button" className={row.status===status?'btn primary':'btn outline'} disabled={busy===row.id||row.status===status} onClick={()=>void update(row,status)}>{status==='contacted'?tx('تم التواصل','Mark contacted'):status==='reviewed'?tx('تمت المراجعة','Mark reviewed'):tx('إغلاق الطلب','Close request')}</button>)}
   </div>
  </article>)}</div>}
  <p className="public-inquiry-privacy"><CheckCircle2 size={15}/> {tx('لا تظهر هذه البيانات إلا لأصحاب صلاحية إدارة الأكاديمية.','Only authorized academy administrators can view this information.')}</p>
 </section>
}
