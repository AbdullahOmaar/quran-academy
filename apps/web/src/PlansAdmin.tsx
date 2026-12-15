import {useEffect,useMemo,useState} from 'react';
import {Check,Edit3,Plus,RefreshCw,Save,Users,Package,Clock3} from 'lucide-react';
import {assignAcademyPlan,consumeAcademySession,loadAcademyPlans,loadAcademySubscriptions,saveAcademyPlan,type AcademyPlan} from './lib/sync';

type Person={id:string;name:string;role:'طالب'|'معلم';active?:boolean};
const blank=():Omit<AcademyPlan,'id'>=>({name:'',description:'',billingMode:'per_session',price:0,currency:'EGP',sessionsIncluded:8,durationDays:30,services:[],features:[],isActive:true,isFeatured:false,sortOrder:0});
export default function PlansAdmin({people}:{people:Person[]}){
 const [plans,setPlans]=useState<AcademyPlan[]>([]),[subs,setSubs]=useState<Awaited<ReturnType<typeof loadAcademySubscriptions>>>([]);
 const [draft,setDraft]=useState<Omit<AcademyPlan,'id'>&{id?:string}>(blank()),[editing,setEditing]=useState(false),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(''),[success,setSuccess]=useState('');
 const [studentId,setStudentId]=useState(''),[planId,setPlanId]=useState('');
 const [deducting,setDeducting]=useState('');
 const refresh=async()=>{setLoading(true);setError('');try{const [p,s]=await Promise.all([loadAcademyPlans(),loadAcademySubscriptions()]);setPlans(p);setSubs(s)}catch(e){setError(e instanceof Error?e.message:'تعذر تحميل الباقات والاشتراكات')}finally{setLoading(false)}};
 useEffect(()=>{void refresh()},[]);
 const students=useMemo(()=>people.filter(p=>p.role==='طالب'&&p.active!==false),[people]);
 const set=(key:keyof typeof draft,value:any)=>setDraft(old=>({...old,[key]:value}));
 async function save(){setBusy(true);setError('');setSuccess('');try{await saveAcademyPlan({...draft,name:draft.name.trim(),services:draft.services,features:draft.features});setSuccess('تم حفظ الباقة في قاعدة البيانات.');setEditing(false);setDraft(blank());await refresh()}catch(e){setError(e instanceof Error?e.message:'تعذر حفظ الباقة')}finally{setBusy(false)}}
 async function assign(){if(!studentId||!planId)return;setBusy(true);setError('');setSuccess('');try{await assignAcademyPlan(studentId,planId);setSuccess('تم ربط الطالب بالباقة وإضافة رصيد الحصص.');await refresh()}catch(e){setError(e instanceof Error?e.message:'تعذر ربط الباقة')}finally{setBusy(false)}}
 async function consume(studentId:string){setBusy(true);setError('');setSuccess('');try{await consumeAcademySession(studentId);setSuccess('تم خصم حصة من رصيد الطالب.');await refresh()}catch(e){setError(e instanceof Error?e.message:'تعذر خصم الحصة')}finally{setBusy(false)}}
 async function deduct(student:string){setDeducting(student);setError('');setSuccess('');try{const result=await consumeAcademySession(student);setSuccess(result.sessionsRemaining===null?'تم تسجيل الخصم.':'تم خصم حصة. المتبقي: '+result.sessionsRemaining);await refresh()}catch(e){setError(e instanceof Error?e.message:'تعذر خصم الحصة')}finally{setDeducting('')}}
 const line=(value:string)=>value.split('\n').map(v=>v.trim()).filter(Boolean);
 return <section className="plans-admin" dir="auto">
  <header className="plans-heading"><div><span className="eyebrow">إدارة الاشتراكات</span><h1>الباقات والاشتراكات</h1><p>تحكم في الأسعار والحصص والمدة والمميزات، واربط الطلاب بباقاتهم.</p></div><button type="button" className="btn primary" onClick={()=>{setDraft(blank());setEditing(true)}}><Plus size={16}/> باقة جديدة</button></header>
  {error&&<p className="form-error" role="alert">{error}</p>}{success&&<p className="form-success" role="status">{success}</p>}
  {editing&&<div className="panel plan-editor"><div className="panel-head"><h2>{draft.id?'تعديل الباقة':'إنشاء باقة جديدة'}</h2><button type="button" className="plain-link" onClick={()=>setEditing(false)}>إغلاق</button></div>
   <div className="plan-form-grid">
    <label>اسم الباقة<input value={draft.name} onChange={e=>set('name',e.target.value)} placeholder="مثال: باقة التأسيس" required/></label>
    <label>السعر بالجنيه<input type="number" min="0" step="0.01" value={draft.price} onChange={e=>set('price',Number(e.target.value))}/></label>
    <label>نوع الفوترة<select value={draft.billingMode} onChange={e=>set('billingMode',e.target.value)}><option value="per_session">باقة حصص</option><option value="monthly">اشتراك شهري</option></select></label>
    <label>عدد الحصص<input type="number" min="1" value={draft.sessionsIncluded??''} onChange={e=>set('sessionsIncluded',e.target.value===''?null:Number(e.target.value))}/></label>
    <label>المدة بالأيام<input type="number" min="1" value={draft.durationDays} onChange={e=>set('durationDays',Number(e.target.value))}/></label>
    <label>ترتيب الظهور<input type="number" value={draft.sortOrder} onChange={e=>set('sortOrder',Number(e.target.value))}/></label>
    <label className="plan-wide">وصف الباقة<textarea value={draft.description} onChange={e=>set('description',e.target.value)}/></label>
    <label className="plan-wide">الخدمات (كل خدمة في سطر)<textarea value={draft.services.join('\n')} onChange={e=>set('services',line(e.target.value))}/></label>
    <label className="plan-wide">المميزات (كل ميزة في سطر)<textarea value={draft.features.join('\n')} onChange={e=>set('features',line(e.target.value))}/></label>
    <label className="plan-check"><input type="checkbox" checked={draft.isActive} onChange={e=>set('isActive',e.target.checked)}/> مفعّلة وتظهر في الهوم</label>
    <label className="plan-check"><input type="checkbox" checked={draft.isFeatured} onChange={e=>set('isFeatured',e.target.checked)}/> باقة مميزة</label>
   </div><div className="plan-actions"><button className="btn primary" type="button" disabled={busy||!draft.name.trim()} onClick={()=>void save()}><Save size={16}/> {busy?'جارٍ الحفظ':'حفظ الباقة'}</button></div>
  </div>}
  <div className="plan-grid">{loading?<p>جارٍ تحميل الباقات…</p>:plans.length?plans.map(plan=><article className="panel plan-card" key={plan.id}><div className="plan-card-top"><span className="plan-icon"><Package size={20}/></span><span className={plan.isActive?'plan-status active':'plan-status'}>{plan.isActive?'مفعّلة':'موقوفة'}</span></div><h2>{plan.name}</h2><p>{plan.description}</p><strong className="plan-price">{plan.price.toLocaleString('ar-EG')} ج.م</strong><div className="plan-facts"><span><Clock3 size={15}/>{plan.sessionsIncluded??'غير محدود'} حصة</span><span>{plan.durationDays} يوم</span><span>ترتيب {plan.sortOrder}</span></div><ul>{plan.features.map(f=><li key={f}><Check size={14}/>{f}</li>)}</ul><button type="button" className="plain-link" onClick={()=>{setDraft({...plan});setEditing(true)}}><Edit3 size={15}/> تعديل الباقة</button></article>):<div className="panel"><p>لا توجد باقات بعد. أنشئ أول باقة من الزر أعلاه.</p></div>}</div>
  <div className="panel plan-assign"><div className="panel-head"><h2><Users size={18}/> ربط طالب بباقة</h2></div><div className="plan-assign-row"><label>الطالب<select value={studentId} onChange={e=>setStudentId(e.target.value)}><option value="">اختر الطالب</option>{students.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label>الباقة<select value={planId} onChange={e=>setPlanId(e.target.value)}><option value="">اختر الباقة</option>{plans.filter(p=>p.isActive).map(p=><option key={p.id} value={p.id}>{p.name} · {p.price} ج.م</option>)}</select></label><button type="button" className="btn primary" disabled={busy||!studentId||!planId} onClick={()=>void assign()}>تأكيد الاشتراك</button></div></div>
  <div className="panel plan-subscriptions"><div className="panel-head"><h2>الاشتراكات الحالية</h2><button className="plain-link" type="button" onClick={()=>void refresh()}><RefreshCw size={14}/> تحديث</button></div>{subs.length?<div className="table-scroll"><table><thead><tr><th>الطالب</th><th>الباقة</th><th>الحالة</th><th>المتبقي</th><th>تنتهي</th><th>إجراء</th><th>إجراء</th></tr></thead><tbody>{subs.map(s=><tr key={s.id}><td>{s.studentName}</td><td>{s.planName}</td><td>{s.status}</td><td>{s.sessionsRemaining??'—'} / {s.sessionsTotal??'—'}</td><td>{s.endsOn||'—'}</td><td><button type="button" className="plain-link" disabled={busy||s.status!=='active'||s.sessionsRemaining===0} onClick={()=>void consume(s.studentId)}>خصم حصة</button></td><td><button type="button" className="plain-link" disabled={deducting===s.studentId||s.status!=='active'||s.sessionsRemaining===0} onClick={()=>void deduct(s.studentId)}>{deducting===s.studentId?'جارٍ الخصم…':'خصم حصة'}</button></td></tr>)}</tbody></table></div>:<p>لا توجد اشتراكات مسجلة حتى الآن.</p>}</div>
 </section>
}
