import { useEffect, useMemo, useState } from 'react';
import { tokens } from '../tokens';
import Shell from './Shell';
import { getAppContext,listSessions,listWird,listEvaluations,listConversations,type AppContext,type AcademySession,type WirdEntry,type Evaluation,type Conversation } from '../data/learning';
import { listAssignedStudents,type AssignedStudent } from '../data/learning-lookups';
import { authenticatedProfileRole } from '../domain/profile-routing';

type Role='student'|'teacher';
type ProfileRecord={bio:string|null;age_years:number|null;country:string|null;languages:string[];learning_goal?:string|null;level?:string|null;experience_years?:number|null;ijazat?:string[];services?:string[]};
type TeacherMedia={id:string;kind:string;title:string;media_url:string|null;status:string};
type TeacherPost={id:string;body:string;created_at:string;status:string};
const C=tokens.color;
const card:React.CSSProperties={background:C.surface,border:'1px solid '+C.border,borderRadius:16,padding:20};
const muted:React.CSSProperties={color:C.muted};
const button:React.CSSProperties={minHeight:42,padding:'0 14px',borderRadius:10,border:'1px solid '+C.border,background:C.surface,color:C.text,fontFamily:'inherit',fontWeight:600,cursor:'pointer',textDecoration:'none',display:'inline-flex',alignItems:'center',justifyContent:'center'};
const fmt=(value:string)=>new Date(value).toLocaleString('ar-EG',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
function api(){const url=import.meta.env.VITE_SUPABASE_URL as string|undefined;const anon=import.meta.env.VITE_SUPABASE_ANON_KEY as string|undefined;const access=sessionStorage.getItem('wird-token')||localStorage.getItem('werd_access_token');if(!url||!anon||!access)throw new Error('تعذر الاتصال بحسابك. سجّل الدخول مرة أخرى.');return{url:url.replace(/\/$/,''),anon,access};}
async function rows<T>(table:string,query:string):Promise<T[]>{const a=api();const r=await fetch(a.url+'/rest/v1/'+table+'?'+query,{headers:{apikey:a.anon,Authorization:'Bearer '+a.access,'Accept-Profile':'quran_academy'}});const body=await r.text();if(!r.ok)throw new Error(body||'تعذر تحميل بيانات الملف.');return JSON.parse(body) as T[];}
function initials(name:string){return name.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('')||'و';}
function Metric({label,value}:{label:string;value:string|number}){return <div style={{background:C.canvas,borderRadius:12,padding:14,minWidth:0}}><small style={muted}>{label}</small><strong style={{display:'block',fontSize:23,marginTop:5}}>{value}</strong></div>}
function Empty({children}:{children:string}){return <p style={{...muted,margin:'12px 0'}}>{children}</p>;}
export default function Profiles(){
 const [context,setContext]=useState<AppContext|null>(null);
 const [role,setRole]=useState<Role|null>(null);
 const [profile,setProfile]=useState<ProfileRecord|null>(null);
 const [sessions,setSessions]=useState<AcademySession[]>([]);
 const [wird,setWird]=useState<WirdEntry[]>([]);
 const [evaluations,setEvaluations]=useState<Evaluation[]>([]);
 const [conversations,setConversations]=useState<Conversation[]>([]);
 const [students,setStudents]=useState<AssignedStudent[]>([]);
 const [media,setMedia]=useState<TeacherMedia[]>([]);
 const [posts,setPosts]=useState<TeacherPost[]>([]);
 const [tab,setTab]=useState('');
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 useEffect(()=>{
  let alive=true;
  const token=sessionStorage.getItem('wird-token')||localStorage.getItem('werd_access_token');
  if(!token){window.location.replace('?login');return()=>{alive=false;};}
  (async()=>{
   const c=await getAppContext();
   const resolvedRole=authenticatedProfileRole(c.role);
   if(!resolvedRole){window.location.replace('?account');return;}
   const isTeacher=resolvedRole==='teacher';
   if((isTeacher&&!c.teacherProfileId)||(!isTeacher&&!c.studentProfileId))throw new Error('حسابك غير مرتبط بملف '+(isTeacher?'معلم':'طالب')+' داخل الأكاديمية. تواصل مع الإدارة.');
   const [sessionsData,wirdData,evaluationData,conversationData,profileData,studentData,mediaData,postData]=await Promise.all([
    listSessions(c),listWird(c),listEvaluations(c),listConversations(c),
    rows<ProfileRecord>(isTeacher?'teacher_profiles':'student_profiles','select=*&id=eq.'+(isTeacher?c.teacherProfileId:c.studentProfileId)+'&tenant_id=eq.'+c.tenantId+'&limit=1'),
    isTeacher?listAssignedStudents(c):Promise.resolve([]),
    isTeacher?rows<TeacherMedia>('teacher_media','select=id,kind,title,media_url,status&tenant_id=eq.'+c.tenantId+'&teacher_profile_id=eq.'+c.teacherProfileId+'&status=eq.approved&order=created_at.desc'):Promise.resolve([]),
    isTeacher?rows<TeacherPost>('teacher_profile_posts','select=id,body,created_at,status&tenant_id=eq.'+c.tenantId+'&teacher_profile_id=eq.'+c.teacherProfileId+'&status=eq.approved&order=created_at.desc'):Promise.resolve([])
   ]);
   if(!alive)return;
   setContext(c);setRole(resolvedRole);setProfile(profileData[0]||null);setSessions(sessionsData);setWird(wirdData);setEvaluations(evaluationData);setConversations(conversationData);setStudents(studentData);setMedia(mediaData);setPosts(postData);
   setTab(isTeacher?'التعريفية':'التعريفية');
  })().catch(e=>{if(alive)setError((e as Error).message||'تعذر تحميل الملف الشخصي.');}).finally(()=>{if(alive)setLoading(false);});
  return()=>{alive=false;};
 },[]);
 const tabs=useMemo(()=>role==='teacher'?['التعريفية','لوحة المعلم','التقويم','الطلاب والحصص','التقييمات','المحادثات']:['التعريفية','لوحة الطالب','التقويم','التقدم والورد','التقييمات','المحادثات'],[role]);
 if(loading)return <main dir="rtl" style={{minHeight:'100dvh',background:C.canvas,padding:'100px 18px',fontFamily:tokens.font.ui}}><Shell/><p role="status" style={{textAlign:'center',color:C.muted}}>جارٍ التحقق من حسابك وتحميل ملفك الشخصي…</p></main>;
 if(!role||!context)return <main dir="rtl" style={{minHeight:'100dvh',background:C.canvas,padding:'100px 18px',fontFamily:tokens.font.ui}}><Shell/><section style={{...card,maxWidth:600,margin:'0 auto'}}><h1>تعذر فتح الملف الشخصي</h1><p role="alert" style={{color:C.danger}}>{error||'تعذر تحديد دور الحساب.'}</p><a href="?account" style={button}>العودة إلى حسابي</a></section></main>;
 const teacher=role==='teacher';
 const name=context.displayName;
 const title=teacher?'معلّم في وِرد أكاديمي':'طالب في وِرد أكاديمي';
 const visibleEvaluations=evaluations.filter(e=>teacher?e.evaluation_type==='student':e.evaluation_type==='teacher');
 const upcoming=sessions.filter(s=>new Date(s.ends_at)>=new Date()).sort((a,b)=>a.starts_at.localeCompare(b.starts_at));
 const approvedMedia=media.filter(x=>x.status==='approved');
 const video=approvedMedia.find(x=>x.kind==='intro_video'&&x.media_url);
 const about=profile?.bio||'لم تُضف نبذة تعريفية لهذا الحساب بعد.';
 const panel=()=>{
  if(tab==='التعريفية')return <div style={{display:'grid',gap:14}}>
   <section style={card}><h2 style={{marginTop:0}}>نبذة ومعلومات عامة</h2><p style={{lineHeight:1.9,...muted}}>{about}</p><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(145px,1fr))',gap:10}}>
    <Metric label="العمر" value={profile?.age_years?profile.age_years+' سنة':'غير محدد'}/><Metric label="الدولة" value={profile?.country||'غير محددة'}/><Metric label="اللغات" value={profile?.languages?.length?profile.languages.join(' · '):'غير محددة'}/>
    {teacher?<Metric label="سنوات الخبرة" value={profile?.experience_years??'غير محددة'}/>:<Metric label="المستوى" value={profile?.level||'غير محدد'}/>}
   </div>{!teacher&&profile?.learning_goal&&<p><strong>الهدف التعليمي: </strong>{profile.learning_goal}</p>}</section>
   {teacher&&<><section style={card}><h2 style={{marginTop:0}}>الإجازات والمؤهلات</h2>{profile?.ijazat?.length?profile.ijazat.map(x=><p key={x}>✓ {x}</p>):<Empty>لا توجد إجازات مسجلة على الملف بعد.</Empty>}<h3>الخدمات</h3>{profile?.services?.length?<div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{profile.services.map(x=><span key={x} style={{background:'#edf4f0',color:C.interactive,borderRadius:999,padding:'7px 12px'}}>{x}</span>)}</div>:<Empty>لم تُحدد الخدمات بعد.</Empty>}</section>
   <section style={card}><h2 style={{marginTop:0}}>الفيديو التعريفي</h2>{video?<video controls preload="metadata" src={video.media_url||undefined} style={{width:'100%',maxHeight:360,borderRadius:12}}/>:<Empty>لا يوجد فيديو تعريفي معتمد ومتاح للعرض حاليًا.</Empty>}</section>
   <section style={card}><h2 style={{marginTop:0}}>منشورات المعلم</h2>{posts.length?posts.map(p=><article key={p.id} style={{borderTop:'1px solid '+C.border,padding:'12px 0'}}><small style={muted}>{new Date(p.created_at).toLocaleDateString('ar-EG')}</small><p style={{lineHeight:1.8}}>{p.body}</p></article>):<Empty>لا توجد منشورات معتمدة ومسموح بعرضها حاليًا.</Empty>}</section>
   <section style={card}><h2 style={{marginTop:0}}>عينات ومواد معتمدة</h2>{approvedMedia.filter(x=>x.kind!=='intro_video').length?approvedMedia.filter(x=>x.kind!=='intro_video').map(x=><p key={x.id}>✓ {x.title}</p>):<Empty>لا توجد مواد إضافية معتمدة.</Empty>}</section></>}
   </div>;
  if(tab==='لوحة الطالب'||tab==='لوحة المعلم')return <div style={{display:'grid',gap:14}}><section style={card}><h2 style={{marginTop:0}}>ملخص {teacher?'المعلم':'الطالب'}</h2><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(135px,1fr))',gap:10}}><Metric label={teacher?'الطلاب المعيّنون':'الحصص القادمة'} value={teacher?students.length:upcoming.length}/><Metric label="الحصص المسجلة" value={sessions.length}/><Metric label={teacher?'تقييمات الطلاب':'تقييمات المعلم'} value={visibleEvaluations.length}/><Metric label={teacher?'المحادثات':'سجل الورد'} value={teacher?conversations.length:wird.length}/></div></section><section style={card}><h2 style={{marginTop:0}}>أقرب الحصص</h2>{upcoming.slice(0,4).length?upcoming.slice(0,4).map(s=><p key={s.id} style={{borderTop:'1px solid '+C.border,paddingTop:10}}><strong>{s.title}</strong><br/><small style={muted}>{fmt(s.starts_at)}</small></p>):<Empty>لا توجد حصص قادمة.</Empty>}<a href="?calendar" style={{color:C.interactive,fontWeight:700}}>فتح التقويم ←</a></section></div>;
  if(tab==='التقويم')return <section style={card}><h2 style={{marginTop:0}}>التقويم والحصص</h2>{upcoming.length?upcoming.map(s=><article key={s.id} style={{borderTop:'1px solid '+C.border,padding:'12px 0'}}><strong>{s.title}</strong><p style={{...muted,margin:'5px 0'}}>{fmt(s.starts_at)} – {new Date(s.ends_at).toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'})}</p>{s.join_url&&(Date.now()>=new Date(s.starts_at).getTime()-15*60*1000?<a href={s.join_url} target="_blank" rel="noreferrer" style={{color:C.interactive}}>فتح الاجتماع</a>:<small style={muted}>رابط الاجتماع سيظهر قبل الموعد بـ15 دقيقة.</small>)}</article>):<Empty>لا توجد حصص قادمة في جدولك.</Empty>}<a href="?calendar" style={{...button,marginTop:12}}>فتح التقويم الكامل</a></section>;
  if(tab==='التقدم والورد')return <div style={{display:'grid',gap:14}}><section style={card}><h2 style={{marginTop:0}}>سجل الورد والتقدم</h2><Metric label="إجمالي سجلات الورد" value={wird.length}/><p><a href="?wird-record" style={{color:C.interactive,fontWeight:700}}>فتح سجل الورد الكامل ←</a></p></section><section style={card}><h3 style={{marginTop:0}}>آخر التسميعات</h3>{wird.slice(0,8).length?wird.slice(0,8).map(w=><p key={w.id} style={{borderTop:'1px solid '+C.border,paddingTop:10}}><strong>{w.range_text}</strong><br/><small style={muted}>{w.recorded_on} · {w.grade} · {w.status}</small></p>):<Empty>لم يتم تسجيل ورد حتى الآن.</Empty>}</section></div>;
  if(tab==='الطلاب والحصص')return <section style={card}><h2 style={{marginTop:0}}>الطلاب المعيّنون</h2>{students.length?students.map(s=><article key={s.student_profile_id} style={{borderTop:'1px solid '+C.border,padding:'12px 0'}}><strong>{s.display_name}</strong></article>):<Empty>لا يوجد طلاب معيّنون لهذا المعلم حتى الآن.</Empty>}<h3>الحصص</h3>{sessions.length?sessions.map(s=><p key={s.id}>{s.title} · {fmt(s.starts_at)}</p>):<Empty>لا توجد حصص مسجلة.</Empty>}</section>;
  if(tab==='التقييمات')return <section style={card}><h2 style={{marginTop:0}}>التقييمات</h2>{visibleEvaluations.length?visibleEvaluations.map(e=><article key={e.id} style={{borderTop:'1px solid '+C.border,padding:'12px 0'}}><strong>{'★'.repeat(e.score)}{'☆'.repeat(5-e.score)} · {e.score}/5</strong><small style={{display:'block',...muted}}>{new Date(e.created_at).toLocaleDateString('ar-EG')}</small>{e.comment&&<p>{e.comment}</p>}</article>):<Empty>لا توجد تقييمات منشورة حتى الآن.</Empty>}<a href="?evaluations" style={{color:C.interactive,fontWeight:700}}>عرض كل التقييمات ←</a></section>;
  return <section style={card}><h2 style={{marginTop:0}}>المحادثات</h2>{conversations.length?conversations.map(c=><article key={c.id} style={{borderTop:'1px solid '+C.border,padding:'12px 0'}}><strong>{c.subject||'محادثة'}</strong>{c.unread_count>0&&<span style={{marginInlineStart:8,color:C.interactive}}>· {c.unread_count} غير مقروءة</span>}</article>):<Empty>لا توجد محادثات حتى الآن.</Empty>}<a href="?chat" style={{...button,marginTop:10}}>فتح المحادثات</a></section>;
 };
 return <main dir="rtl" style={{minHeight:'100dvh',background:C.canvas,color:C.text,fontFamily:tokens.font.ui,paddingBottom:100,overflowX:'hidden'}}><Shell/><div style={{height:64}}/><div style={{height:210,background:"linear-gradient(110deg,rgba(16,47,42,.22),rgba(16,47,42,.04)),url('/cover.jpg') center/cover"}}/><div style={{maxWidth:1000,margin:'-64px auto 0',padding:'0 16px',position:'relative'}}><section style={{...card,padding:18}}><div style={{display:'flex',alignItems:'flex-end',gap:16,flexWrap:'wrap'}}>{context.avatarUrl?<img src={context.avatarUrl} alt={'صورة '+name} style={{width:112,height:112,borderRadius:'50%',objectFit:'cover',border:'5px solid #fff',marginTop:-66,background:'#fff'}}/>:<div aria-label="الصورة الشخصية غير مضافة" style={{width:112,height:112,borderRadius:'50%',border:'5px solid #fff',marginTop:-66,background:C.primary,color:'#fff',display:'grid',placeItems:'center',fontSize:32,fontWeight:700}}>{initials(name)}</div>}<div style={{flex:'1 1 220px'}}><h1 style={{fontSize:26,margin:'0 0 4px'}}>{name}</h1><strong style={{color:C.interactive,fontSize:14}}>{title}</strong><p style={{...muted,margin:'6px 0 0',fontSize:14}}>{about}</p></div></div></section>
 <div role="tablist" aria-label="أقسام الملف الشخصي" style={{position:'sticky',top:64,zIndex:10,display:'flex',gap:4,background:C.surface,borderBottom:'1px solid '+C.border,overflowX:'auto',marginTop:12,padding:'4px 6px',boxShadow:'0 2px 8px rgba(16,47,42,.04)'}} onKeyDown={e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const i=tabs.indexOf(tab);const next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowLeft'?1:-1)+tabs.length)%tabs.length;setTab(tabs[next]);(e.currentTarget.querySelectorAll('[role="tab"]')[next] as HTMLButtonElement|undefined)?.focus();}}>
 {tabs.map((t,index)=><button key={t} id={'profile-tab-'+role+'-'+index} role="tab" aria-selected={tab===t} aria-controls="authenticated-profile-panel" tabIndex={tab===t?0:-1} onClick={()=>setTab(t)} style={{flex:'0 0 auto',minWidth:100,minHeight:48,border:0,borderBottom:tab===t?'3px solid '+C.interactive:'3px solid transparent',background:'transparent',color:tab===t?C.interactive:C.muted,fontFamily:'inherit',fontWeight:tab===t?700:500,cursor:'pointer'}}>{t}</button>)}</div>
 <section id="authenticated-profile-panel" role="tabpanel" aria-labelledby={'profile-tab-'+role+'-'+tabs.indexOf(tab)} style={{marginTop:14,minHeight:260}}>{panel()}</section></div></main>;
}
