import {useEffect,useState} from 'react';
import {BarChart3,ShieldCheck} from 'lucide-react';
import {loadPublicHomeEvents,type PublicHomeDailyEvent} from './lib/sync-public-admin';

const labels:Record<PublicHomeDailyEvent['eventKey'],string>={home_view:'زيارات الهوم',login_cta:'ضغط دخول الأكاديمية',placement_start:'بدء تحديد المستوى',placement_submit:'إرسال طلب تحديد المستوى',contact_submit:'طلبات التواصل',faq_open:'فتح الأسئلة الشائعة',plan_interaction:'التفاعل مع الباقات'};
export default function HomeFunnelAdmin(){
 const [rows,setRows]=useState<PublicHomeDailyEvent[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState('');
 const enabled=import.meta.env.VITE_PUBLIC_HOME_ANALYTICS_ENABLED==='true';
 useEffect(()=>{let active=true;if(!enabled){setLoading(false);return}void loadPublicHomeEvents().then(value=>{if(active)setRows(value)}).catch(()=>{if(active)setError('تعذّر تحميل القياس التجميعي حاليًا.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[enabled]);
 const totals=rows.reduce<Record<string,number>>((acc,row)=>({...acc,[row.eventKey]:(acc[row.eventKey]||0)+row.eventCount}),{});
 return <section className="home-funnel-admin">
  <header className="panel-head"><div><span className="eyebrow">قياس تجربة الزائر</span><h1><BarChart3 size={22}/> رحلة الصفحة الرئيسية</h1><p>أعداد يومية مجمعة فقط، من غير معرّفات زوار أو ملفات تعريف ارتباط أو تتبع إعلاني.</p></div></header>
  {!enabled?<div className="panel home-funnel-disabled"><ShieldCheck size={22}/><div><b>القياس متوقف افتراضيًا</b><p>لن تُجمع أحداث قبل اعتماد المالك لتفعيل القياس ومدة الاحتفاظ بالبيانات.</p></div></div>:loading?<p role="status">جارٍ تحميل القياس…</p>:error?<p className="form-error" role="alert">{error}</p>:<><div className="home-funnel-grid">{Object.entries(labels).map(([key,label])=><article className="panel" key={key}><small>{label}</small><strong>{(totals[key]||0).toLocaleString('ar-EG')}</strong></article>)}</div><p className="home-funnel-note">الفترة المعروضة: آخر 30 يومًا. لا يتم تخزين بيانات شخصية أو معرّفات جلسات.</p></>}
 </section>
}
