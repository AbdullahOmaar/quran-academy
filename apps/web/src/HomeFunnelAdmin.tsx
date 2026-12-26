import {useEffect,useState} from 'react';
import {BarChart3,ShieldCheck} from 'lucide-react';
import {loadPublicHomeEvents,type PublicHomeDailyEvent} from './lib/sync-public-admin';
import WirdEmpty from './WirdEmpty';

const tx=(ar:string,en:string)=>document.documentElement.lang==='en'?en:ar;
export default function HomeFunnelAdmin(){
 const labels:Record<PublicHomeDailyEvent['eventKey'],string>={
  home_view:tx('زيارات الصفحة الرئيسية','Homepage visits'),
  login_cta:tx('ضغط دخول الأكاديمية','Academy sign-in clicks'),
  placement_start:tx('بدء تحديد المستوى','Placement started'),
  placement_submit:tx('إرسال طلب تحديد المستوى','Placement request submitted'),
  contact_submit:tx('طلبات التواصل','Contact requests'),
  faq_open:tx('فتح الأسئلة الشائعة','FAQ opened'),
  plan_interaction:tx('التفاعل مع الباقات','Plan interactions')
 };
 const [rows,setRows]=useState<PublicHomeDailyEvent[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState('');
 const enabled=import.meta.env.VITE_PUBLIC_HOME_ANALYTICS_ENABLED==='true';
 useEffect(()=>{let active=true;if(!enabled){setLoading(false);return}void loadPublicHomeEvents().then(value=>{if(active)setRows(value)}).catch(()=>{if(active)setError(tx('تعذّر تحميل القياس التجميعي حاليًا.','Aggregated analytics are currently unavailable.'))}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[enabled]);
 const totals=rows.reduce<Record<string,number>>((acc,row)=>({...acc,[row.eventKey]:(acc[row.eventKey]||0)+row.eventCount}),{});
 return <section className="home-funnel-admin">
  <header className="panel-head"><div><span className="eyebrow">{tx('قياس تجربة الزائر','Visitor experience')}</span><h1><BarChart3 size={22}/> {tx('رحلة الصفحة الرئيسية','Homepage journey')}</h1><p>{tx('أعداد يومية مجمعة فقط، من غير معرّفات زوار أو ملفات تعريف ارتباط أو تتبع إعلاني.','Aggregated daily counts only, without visitor IDs, cookies, or ad tracking.')}</p></div></header>
  {!enabled?<div className="panel home-funnel-disabled"><ShieldCheck size={22}/><div><WirdEmpty title={tx('القياس قريبًا','Analytics coming soon')} desc={tx('القياس غير مفعّل. لن تُجمع أي أحداث قبل اعتماد المالك لتفعيله وتحديد مدة الاحتفاظ بالبيانات.','Analytics are not enabled. No events will be collected until the owner approves activation and the data-retention period.')}/><span className="feature-coming-soon">{tx('قريبًا','Coming soon')}</span></div></div>:loading?<p role="status">{tx('جارٍ تحميل القياس…','Loading analytics…')}</p>:error?<p className="form-error" role="alert">{error}</p>:<><div className="home-funnel-grid">{Object.entries(labels).map(([key,label])=><article className="panel" key={key}><small>{label}</small><strong>{(totals[key]||0).toLocaleString(document.documentElement.lang==='en'?'en-US':'ar-EG')}</strong></article>)}</div><p className="home-funnel-note">{tx('الفترة المعروضة: آخر 30 يومًا. لا يتم تخزين بيانات شخصية أو معرّفات جلسات.','Period: last 30 days. No personal data or session identifiers are stored.')}</p></>}
 </section>
}
