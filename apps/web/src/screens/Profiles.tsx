import { useEffect, useMemo, useState } from 'react';
import { tokens } from '../tokens';
import Shell from './Shell';
import { getAppContext,listSessions,listWird,listEvaluations,listConversations,type AppContext,type AcademySession,type WirdEntry,type Evaluation,type Conversation } from '../data/learning';
import { listAssignedStudents,type AssignedStudent } from '../data/learning-lookups';
import { authenticatedProfileRole } from '../domain/profile-routing';
import { shiftCalendarAnchor } from '../domain/calendar';
import { loadMediaItems, teacherPublished } from '../admin/media';
import { approvedProfilePosts, loadProfilePosts } from '../admin/profile-posts';

type Role='student'|'teacher';
type ProfileRecord={bio:string|null;age_years:number|null;country:string|null;languages:string[];learning_goal?:string|null;level?:string|null;experience_years?:number|null;ijazat?:string[];services?:string[]};
const BASE_C=tokens.color;
const card:React.CSSProperties={background:'var(--profile-surface)',border:'1px solid var(--profile-divider)',borderRadius:16,padding:20,color:'var(--profile-text)'};
const muted:React.CSSProperties={color:'var(--profile-secondary)'};
const button:React.CSSProperties={minHeight:42,padding:'0 14px',borderRadius:10,border:'1px solid var(--profile-divider)',background:'var(--profile-button)',color:'var(--profile-text)',fontFamily:'inherit',fontWeight:600,cursor:'pointer',textDecoration:'none',display:'inline-flex',alignItems:'center',justifyContent:'center',transition:'background .15s ease,border-color .15s ease,color .15s ease'};
const fmt=(value:string)=>new Date(value).toLocaleString('ar-EG',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
function api(){const url=import.meta.env.VITE_SUPABASE_URL as string|undefined;const anon=import.meta.env.VITE_SUPABASE_ANON_KEY as string|undefined;const access=sessionStorage.getItem('wird-token')||localStorage.getItem('werd_access_token');if(!url||!anon||!access)throw new Error('تعذر الاتصال بحسابك. سجّل الدخول مرة أخرى.');return{url:url.replace(/\/$/,''),anon,access};}
async function rows<T>(table:string,query:string):Promise<T[]>{const a=api();const r=await fetch(a.url+'/rest/v1/'+table+'?'+query,{headers:{apikey:a.anon,Authorization:'Bearer '+a.access,'Accept-Profile':'quran_academy'}});const body=await r.text();if(!r.ok)throw new Error(body||'تعذر تحميل بيانات الملف.');return JSON.parse(body) as T[];}
function initials(name:string){return name.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('')||'و';}
function dayKey(d:Date){return [d.getFullYear(),d.getMonth(),d.getDate()].join('-');}
function sameDay(a:Date,b:Date){return dayKey(a)===dayKey(b);}
function Metric({label,value}:{label:string;value:string|number}){return <div style={{background:'var(--profile-subtle)',borderRadius:12,padding:14,minWidth:0,color:'var(--profile-text)'}}><small style={muted}>{label}</small><strong style={{display:'block',fontSize:23,marginTop:5}}>{value}</strong></div>}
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
 const [media,setMedia]=useState<ReturnType<typeof loadMediaItems>>([]);
 const [posts,setPosts]=useState<ReturnType<typeof loadProfilePosts>>([]);
 const [tab,setTab]=useState('');
 const [calendarPeriod,setCalendarPeriod]=useState<'weekly'|'monthly'>('weekly');
 const [calendarAnchor,setCalendarAnchor]=useState(()=>new Date());
 const [calendarSelected,setCalendarSelected]=useState(()=>new Date());
 const [activeSession,setActiveSession]=useState<AcademySession|null>(null);
 const [theme,setTheme]=useState<'light'|'dark'>(()=>{try{const saved=localStorage.getItem('wird-profile-theme');if(saved==='light'||saved==='dark')return saved;}catch{}return typeof window!=='undefined'&&window.matchMedia?.('(prefers-color-scheme: dark)').matches?'dark':'light';});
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
    Promise.resolve(isTeacher?loadMediaItems().filter(x=>x.teacher===c.displayName):[]),
    Promise.resolve(isTeacher?approvedProfilePosts(loadProfilePosts(),c.displayName):[])
   ]);
   if(!alive)return;
   setContext(c);setRole(resolvedRole);setProfile(profileData[0]||null);setSessions(sessionsData);setWird(wirdData);setEvaluations(evaluationData);setConversations(conversationData);setStudents(studentData);setMedia(mediaData);setPosts(postData);
   setTab(new URLSearchParams(window.location.search).get('tab')==='calendar'?'التقويم':'التعريفية');
  })().catch(e=>{if(alive)setError((e as Error).message||'تعذر تحميل الملف الشخصي.');}).finally(()=>{if(alive)setLoading(false);});
  return()=>{alive=false;};
 },[]);
 const tabs=useMemo(()=>role==='teacher'?['التعريفية','لوحة المعلم','التقويم','الطلاب والحصص','التقييمات','المحادثات']:['التعريفية','لوحة الطالب','التقويم','التقدم والورد','التقييمات','المحادثات'],[role]);
 useEffect(()=>{try{localStorage.setItem('wird-profile-theme',theme);}catch{}},[theme]);
 const dark=theme==='dark';
 const C={canvas:dark?'#18191A':'#F0F2F5',surface:dark?'#242526':'#FFFFFF',border:dark?'#3E4042':'#CED0D4',muted:dark?'#B0B3B8':'#65676B',danger:dark?'#FF6B6B':'#D93025',interactive:dark?'#7CB7FF':'#0866FF',text:dark?'#E4E6EB':'#050505',primary:'#0866FF',ivory:dark?'#3A3B3C':'#E4E6EB'};
 const themeVars={'--profile-page':C.canvas,'--profile-surface':C.surface,'--profile-divider':C.border,'--profile-secondary':C.muted,'--profile-text':C.text,'--profile-blue':C.interactive,'--profile-button':dark?'#3A3B3C':'#E4E6EB','--profile-subtle':dark?'#3A3B3C':'#E4E6EB'} as React.CSSProperties;
 if(loading)return <main dir="rtl" style={{minHeight:'100dvh',background:C.canvas,padding:'100px 18px',fontFamily:tokens.font.ui}}><Shell/><p role="status" style={{textAlign:'center',color:C.muted}}>جارٍ التحقق من حسابك وتحميل ملفك الشخصي…</p></main>;
 if(!role||!context)return <main dir="rtl" style={{minHeight:'100dvh',background:C.canvas,padding:'100px 18px',fontFamily:tokens.font.ui}}><Shell/><section style={{...card,maxWidth:600,margin:'0 auto'}}><h1>تعذر فتح الملف الشخصي</h1><p role="alert" style={{color:C.danger}}>{error||'تعذر تحديد دور الحساب.'}</p><a href="?account" style={button}>العودة إلى حسابي</a></section></main>;
 const teacher=role==='teacher';
 const name=context.displayName;
 const title=teacher?'معلّم في وِرد أكاديمي':'طالب في وِرد أكاديمي';
 const visibleEvaluations=evaluations.filter(e=>teacher?e.evaluation_type==='teacher':e.evaluation_type==='student');
 const upcoming=sessions.filter(s=>new Date(s.ends_at)>=new Date()).sort((a,b)=>a.starts_at.localeCompare(b.starts_at));
 const calendarStart=(()=>{const d=new Date(calendarAnchor);d.setHours(0,0,0,0);if(calendarPeriod==='weekly')d.setDate(d.getDate()-((d.getDay()+6)%7));else d.setDate(1);return d;})();
 const calendarFirst=(()=>{const d=new Date(calendarStart);if(calendarPeriod==='monthly')d.setDate(d.getDate()-((d.getDay()+6)%7));return d;})();
 const calendarDays=Array.from({length:calendarPeriod==='weekly'?7:42},(_,i)=>{const d=new Date(calendarFirst);d.setDate(d.getDate()+i);return d;});
 const sessionsOnDay=(d:Date)=>sessions.filter(s=>sameDay(new Date(s.starts_at),d)).sort((a,b)=>a.starts_at.localeCompare(b.starts_at));
  const moveCalendar=(amount:number)=>{const d=shiftCalendarAnchor(calendarAnchor,amount,calendarPeriod);setCalendarAnchor(d);setCalendarSelected(d);};
 const calendarHeading=new Intl.DateTimeFormat('ar-EG',{month:'long',year:'numeric'}).format(calendarAnchor);
 const approvedMedia=media.filter(x=>x.status==='معتمد');
 const isTeacherPublished=teacherPublished(media,name);
 const video=approvedMedia.find(x=>x.kind==='فيديو تعريفي');
 const about=profile?.bio||'لم تُضف نبذة تعريفية لهذا الحساب بعد.';
 const panel=()=>{
  if(tab==='التعريفية')return <div style={{display:'grid',gap:14}}>
   <section style={{...card,padding:18}}>
    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:10,marginBottom:12}}><h2 style={{margin:0,fontSize:21}}>نظرة عامة</h2><span style={{color:C.interactive,fontWeight:700,fontSize:13}}>حول الملف الشخصي</span></div>
    <p style={{lineHeight:1.9,...muted,margin:'0 0 14px'}}>{about}</p>
    <div style={{display:'grid',gap:0}}>
     <div style={{display:'flex',alignItems:'center',gap:12,padding:'12px 2px',borderTop:'1px solid '+C.border}}><span aria-hidden="true" style={{width:38,height:38,borderRadius:'50%',background:C.ivory,color:C.interactive,display:'grid',placeItems:'center',fontSize:18}}>⌖</span><div><strong style={{display:'block',fontSize:14}}>الدولة</strong><span style={{...muted,fontSize:14}}>{profile?.country||'لم تُحدد بعد'}</span></div></div>
     <div style={{display:'flex',alignItems:'center',gap:12,padding:'12px 2px',borderTop:'1px solid '+C.border}}><span aria-hidden="true" style={{width:38,height:38,borderRadius:'50%',background:C.ivory,color:C.interactive,display:'grid',placeItems:'center',fontSize:18}}>♙</span><div><strong style={{display:'block',fontSize:14}}>العمر</strong><span style={{...muted,fontSize:14}}>{profile?.age_years?profile.age_years+' سنة':'لم يُحدد بعد'}</span></div></div>
     <div style={{display:'flex',alignItems:'center',gap:12,padding:'12px 2px',borderTop:'1px solid '+C.border}}><span aria-hidden="true" style={{width:38,height:38,borderRadius:'50%',background:C.ivory,color:C.interactive,display:'grid',placeItems:'center',fontSize:18}}>文</span><div><strong style={{display:'block',fontSize:14}}>اللغات</strong><span style={{...muted,fontSize:14}}>{profile?.languages?.length?profile.languages.join(' · '):'لم تُحدد بعد'}</span></div></div>
     {teacher?<><div style={{display:'flex',alignItems:'center',gap:12,padding:'12px 2px',borderTop:'1px solid '+C.border}}><span aria-hidden="true" style={{width:38,height:38,borderRadius:'50%',background:C.ivory,color:C.interactive,display:'grid',placeItems:'center',fontSize:18}}>★</span><div><strong style={{display:'block',fontSize:14}}>سنوات الخبرة</strong><span style={{...muted,fontSize:14}}>{profile?.experience_years??'غير محددة'}</span></div></div>{!!profile?.ijazat?.length&&<div style={{display:'flex',alignItems:'center',gap:12,padding:'12px 2px',borderTop:'1px solid '+C.border}}><span aria-hidden="true" style={{width:38,height:38,borderRadius:'50%',background:C.ivory,color:C.interactive,display:'grid',placeItems:'center',fontSize:18}}>✓</span><div><strong style={{display:'block',fontSize:14}}>الإجازات</strong><span style={{...muted,fontSize:14}}>{profile.ijazat.join(' · ')}</span></div></div>}</>:<><div style={{display:'flex',alignItems:'center',gap:12,padding:'12px 2px',borderTop:'1px solid '+C.border}}><span aria-hidden="true" style={{width:38,height:38,borderRadius:'50%',background:C.ivory,color:C.interactive,display:'grid',placeItems:'center',fontSize:18}}>▤</span><div><strong style={{display:'block',fontSize:14}}>المستوى</strong><span style={{...muted,fontSize:14}}>{profile?.level||'لم يُحدد بعد'}</span></div></div>{!!profile?.learning_goal&&<div style={{display:'flex',alignItems:'center',gap:12,padding:'12px 2px',borderTop:'1px solid '+C.border}}><span aria-hidden="true" style={{width:38,height:38,borderRadius:'50%',background:C.ivory,color:C.interactive,display:'grid',placeItems:'center',fontSize:18}}>◎</span><div><strong style={{display:'block',fontSize:14}}>الهدف التعليمي</strong><span style={{...muted,fontSize:14}}>{profile.learning_goal}</span></div></div>}</>}
    </div>
   </section>
   {teacher&&<><section style={card}><h2 style={{marginTop:0}}>الإجازات والمؤهلات</h2>{profile?.ijazat?.length?profile.ijazat.map(x=><p key={x}>✓ {x}</p>):<Empty>لا توجد إجازات مسجلة على الملف بعد.</Empty>}<h3>الخدمات</h3>{profile?.services?.length?<div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{profile.services.map(x=><span key={x} style={{background:'var(--profile-subtle)',color:C.interactive,borderRadius:999,padding:'7px 12px'}}>{x}</span>)}</div>:<Empty>لم تُحدد الخدمات بعد.</Empty>}</section>
   <section style={card}><h2 style={{marginTop:0}}>الفيديو التعريفي</h2>{video&&isTeacherPublished?<div style={{background:C.canvas,borderRadius:12,padding:16}}><strong>{video.title}</strong><p style={muted}>الفيديو معتمد من الإدارة، لكن رابط ملف الفيديو غير متاح في بيانات المحتوى الحالية.</p></div>:<Empty>لا يوجد فيديو تعريفي معتمد ومتاح للعرض حاليًا.</Empty>}</section>
   <section style={card}><h2 style={{marginTop:0}}>منشورات المعلم</h2>{posts.length?posts.map(p=><article key={p.id} style={{borderTop:'1px solid '+C.border,padding:'12px 0'}}><small style={muted}>{p.createdAt}</small><p style={{lineHeight:1.8}}>{p.body}</p></article>):<Empty>لا توجد منشورات معتمدة ومسموح بعرضها حاليًا.</Empty>}</section>
   <section style={card}><h2 style={{marginTop:0}}>عينات ومواد معتمدة</h2>{approvedMedia.filter(x=>x.kind!=='فيديو تعريفي').length?approvedMedia.filter(x=>x.kind!=='فيديو تعريفي').map(x=><p key={x.id}>✓ {x.title}</p>):<Empty>لا توجد مواد إضافية معتمدة.</Empty>}</section></>}
   </div>;
  if(tab==='لوحة الطالب'||tab==='لوحة المعلم')return <div style={{display:'grid',gap:14}}><section style={card}><h2 style={{marginTop:0}}>ملخص {teacher?'المعلم':'الطالب'}</h2><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(135px,1fr))',gap:10}}><Metric label={teacher?'الطلاب المعيّنون':'الحصص القادمة'} value={teacher?students.length:upcoming.length}/><Metric label="الحصص المسجلة" value={sessions.length}/><Metric label={teacher?'تقييمات الطلاب':'تقييمات المعلم'} value={visibleEvaluations.length}/><Metric label={teacher?'المحادثات':'سجل الورد'} value={teacher?conversations.length:wird.length}/></div></section><section style={card}><h2 style={{marginTop:0}}>أقرب الحصص</h2>{upcoming.slice(0,4).length?upcoming.slice(0,4).map(s=><p key={s.id} style={{borderTop:'1px solid '+C.border,paddingTop:10}}><strong>{s.title}</strong><br/><small style={muted}>{fmt(s.starts_at)}</small></p>):<Empty>لا توجد حصص قادمة.</Empty>}<button type="button" onClick={()=>setTab('التقويم')} style={{...button,marginTop:10}}>عرض التقويم داخل الملف</button></section></div>;
  if(tab==='التقويم')return <section style={card}><div style={{display:'flex',gap:10,alignItems:'center',justifyContent:'space-between',flexWrap:'wrap'}}><div><h2 style={{margin:'0 0 4px'}}>تقويم الحصص</h2><small style={muted}>مواعيدك المسجلة داخل ملفك الشخصي</small><a href="?calendar" style={{display:'inline-block',marginTop:6,color:C.interactive,fontWeight:700,textDecoration:'none'}}>فتح التقويم الكامل ←</a></div><strong>{calendarHeading}</strong></div><div style={{display:'flex',gap:7,alignItems:'center',flexWrap:'wrap',marginTop:14}}><button type="button" style={calendarPeriod==='weekly'?{...button,background:C.primary,color:'#fff',borderColor:C.primary}:button} aria-pressed={calendarPeriod==='weekly'} onClick={()=>setCalendarPeriod('weekly')}>أسبوعي</button><button type="button" style={calendarPeriod==='monthly'?{...button,background:C.interactive,color:'#fff',borderColor:C.interactive}:button} aria-pressed={calendarPeriod==='monthly'} onClick={()=>setCalendarPeriod('monthly')}>شهري</button><span style={{flex:1}}/><button type="button" style={button} onClick={()=>moveCalendar(-1)}>السابق</button><button type="button" style={button} onClick={()=>{const d=new Date();setCalendarAnchor(d);setCalendarSelected(d);}}>اليوم</button><button type="button" style={button} onClick={()=>moveCalendar(1)}>التالي</button></div><div style={{display:'grid',gridTemplateColumns:'repeat(7,minmax(0,1fr))',gap:5,marginTop:16}}>{['إث','ثل','أر','خم','جم','سب','أح'].map(x=><strong key={x} style={{textAlign:'center',fontSize:12,color:C.muted}}>{x}</strong>)}{calendarDays.map(d=>{const count=sessionsOnDay(d).length,chosen=sameDay(d,calendarSelected);return <button type="button" key={dayKey(d)} onClick={()=>setCalendarSelected(d)} aria-pressed={chosen} style={{minWidth:0,minHeight:calendarPeriod==='weekly'?88:58,padding:4,border:'1px solid '+(chosen?C.interactive:C.border),borderRadius:9,background:chosen?(dark?'#263B53':'#E7F3FF'):C.surface,color:d.getMonth()===calendarAnchor.getMonth()?C.text:C.muted,fontFamily:'inherit',cursor:'pointer'}}><span>{d.getDate()}</span>{count>0&&<small style={{display:'block',color:C.interactive,fontSize:11}}>{count} حصة</small>}</button>;})}</div><h3 style={{fontSize:17,margin:'18px 0 10px'}}>حصص {new Intl.DateTimeFormat('ar-EG',{weekday:'long',day:'numeric',month:'long'}).format(calendarSelected)}</h3>{sessionsOnDay(calendarSelected).length===0?<Empty>لا توجد حصص في هذا اليوم.</Empty>:sessionsOnDay(calendarSelected).map(s=><button type="button" key={s.id} onClick={()=>setActiveSession(s)} style={{...button,width:'100%',height:'auto',minHeight:66,justifyContent:'space-between',textAlign:'right',marginBottom:8,padding:12,flexWrap:'wrap'}}><span><strong>{s.title}</strong><small style={{display:'block',color:C.muted,marginTop:5}}>{new Date(s.starts_at).toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'})} – {new Date(s.ends_at).toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'})}</small></span><small style={{color:C.interactive}}>{s.status} · التفاصيل</small></button>)}</section>;
  if(tab==='التقدم والورد')return <div style={{display:'grid',gap:14}}><section style={card}><h2 style={{marginTop:0}}>سجل الورد والتقدم</h2><Metric label="إجمالي سجلات الورد" value={wird.length}/><p><a href="?wird-record" style={{color:C.interactive,fontWeight:700}}>عرض السجل الكامل ←</a></p></section><section style={card}><h3 style={{marginTop:0}}>آخر التسميعات</h3>{wird.slice(0,8).length?wird.slice(0,8).map(w=><p key={w.id} style={{borderTop:'1px solid '+C.border,paddingTop:10}}><strong>{w.range_text}</strong><br/><small style={muted}>{w.recorded_on} · {w.grade} · {w.status}</small></p>):<Empty>لم يتم تسجيل ورد حتى الآن.</Empty>}</section></div>;
  if(tab==='الطلاب والحصص')return <section style={card}><h2 style={{marginTop:0}}>الطلاب المعيّنون</h2>{students.length?students.map(s=><article key={s.student_profile_id} style={{borderTop:'1px solid '+C.border,padding:'12px 0'}}><strong>{s.display_name}</strong></article>):<Empty>لا يوجد طلاب معيّنون لهذا المعلم حتى الآن.</Empty>}<h3>الحصص</h3>{sessions.length?sessions.map(s=><p key={s.id}>{s.title} · {fmt(s.starts_at)}</p>):<Empty>لا توجد حصص مسجلة.</Empty>}</section>;
  if(tab==='التقييمات')return <section style={card}><h2 style={{marginTop:0}}>التقييمات</h2>{visibleEvaluations.length?visibleEvaluations.map(e=><article key={e.id} style={{borderTop:'1px solid '+C.border,padding:'12px 0'}}><strong>{'★'.repeat(e.score)}{'☆'.repeat(5-e.score)} · {e.score}/5</strong><small style={{display:'block',...muted}}>{new Date(e.created_at).toLocaleDateString('ar-EG')}</small>{e.comment&&<p>{e.comment}</p>}</article>):<Empty>لا توجد تقييمات منشورة حتى الآن.</Empty>}<a href="?evaluations" style={{color:C.interactive,fontWeight:700}}>عرض كل التقييمات ←</a></section>;
  return <section style={card}><h2 style={{marginTop:0}}>المحادثات</h2>{conversations.length?conversations.map(c=><article key={c.id} style={{borderTop:'1px solid '+C.border,padding:'12px 0'}}><strong>{c.subject||'محادثة'}</strong>{c.unread_count>0&&<span style={{marginInlineStart:8,color:C.interactive}}>· {c.unread_count} غير مقروءة</span>}</article>):<Empty>لا توجد محادثات حتى الآن.</Empty>}<a href="?chat" style={{...button,marginTop:10}}>فتح المحادثات</a></section>;
 };
 return <main dir="rtl" className="wird-profile-theme" data-theme={theme} style={{...themeVars,minHeight:'100dvh',background:C.canvas,color:C.text,fontFamily:tokens.font.ui,paddingBottom:100,overflowX:'hidden'}}><style>{`.wird-profile-theme button:hover,.wird-profile-theme a:hover{filter:brightness(${dark?'1.16':'0.96'});}.wird-profile-theme button:focus-visible,.wird-profile-theme a:focus-visible{outline:3px solid ${dark?'#7CB7FF':'#0866FF'};outline-offset:2px;}.wird-profile-theme input,.wird-profile-theme textarea,.wird-profile-theme select{background:var(--profile-button);color:var(--profile-text);border-color:var(--profile-divider);}`}</style><Shell profileTheme={theme}/><div style={{height:64}}/>
 <div style={{maxWidth:1000,margin:'0 auto',padding:'10px 18px',display:'flex',alignItems:'center',justifyContent:'space-between',gap:12}}>
  <div style={{display:'flex',alignItems:'center',gap:10}}><a href="?account" aria-label="العودة" style={{width:38,height:38,borderRadius:'50%',display:'grid',placeItems:'center',background:C.surface,border:'1px solid '+C.border,color:C.text,textDecoration:'none',fontSize:24,lineHeight:1}}>‹</a><strong style={{fontSize:18}}>الملف الشخصي</strong></div>
  <button type="button" onClick={()=>setTheme(dark?'light':'dark')} aria-label={dark?'تفعيل الوضع الفاتح':'تفعيل الوضع الداكن'} aria-pressed={dark} style={{...button,minWidth:42,width:42,padding:0,borderRadius:'50%',background:C.surface,color:C.text}}>{dark?'☀':'☾'}</button>
 </div>
 <div role="img" aria-label="غلاف الملف الشخصي" style={{height:'clamp(190px,30vw,330px)',width:'100%',maxWidth:1000,margin:'0 auto',background:"linear-gradient(110deg,rgba(16,47,42,.16),rgba(16,47,42,.02)),url('/cover.jpg') center/cover",borderRadius:'0 0 16px 16px'}}/>
 <div style={{maxWidth:1000,margin:'0 auto',padding:'0 16px',position:'relative'}}>
  <section style={{...card,marginTop:0,borderTop:0,borderTopLeftRadius:0,borderTopRightRadius:0,padding:'0 20px 18px',textAlign:'center'}}>
   <div style={{display:'flex',justifyContent:'center',marginTop:-82,position:'relative',zIndex:1}}>
    {context.avatarUrl?<img src={context.avatarUrl} alt={'الصورة الشخصية لـ'+name} style={{width:'clamp(132px,20vw,176px)',height:'clamp(132px,20vw,176px)',borderRadius:'50%',objectFit:'cover',border:'7px solid '+C.surface,background:C.surface,boxShadow:'0 2px 12px rgba(0,0,0,.16)'}}/>:<div role="img" aria-label={'الصورة الشخصية لـ'+name} style={{width:'clamp(132px,20vw,176px)',height:'clamp(132px,20vw,176px)',borderRadius:'50%',border:'7px solid '+C.surface,background:C.primary,color:'#fff',display:'grid',placeItems:'center',fontSize:'clamp(38px,6vw,52px)',fontWeight:800,boxShadow:'0 2px 12px rgba(0,0,0,.16)'}}>{initials(name)}</div>}
   </div>
   <h1 style={{fontSize:'clamp(26px,4vw,36px)',fontWeight:800,lineHeight:1.3,margin:'10px 0 2px',textAlign:'center'}}>{name}</h1>
   <p style={{margin:'0 auto',maxWidth:720,lineHeight:1.9,textAlign:'center',fontSize:15,color:C.muted}}><strong style={{color:C.interactive,fontWeight:700}}>{title}</strong>{about&&about!=='لم تُضف نبذة تعريفية لهذا الحساب بعد.'?' · '+about:' · لم تُضف نبذة تعريفية لهذا الحساب بعد.'}</p>
   <div aria-label="إجراءات الملف الشخصي" style={{display:'flex',justifyContent:'center',alignItems:'center',gap:10,flexWrap:'wrap',marginTop:18,paddingBottom:18,borderBottom:'1px solid '+C.border}}>
    <button type="button" onClick={()=>setTab('التقويم')} style={{...button,background:C.interactive,color:'#fff',borderColor:C.interactive,minWidth:132}}>التقويم والحصص</button>
    <a href="?chat" style={{...button,minWidth:132}}>المحادثات</a>
    <button type="button" onClick={()=>setTab('التقييمات')} style={{...button,minWidth:132}}>التقييمات</button>
   </div>
  </section>
  <div role="tablist" aria-label="أقسام الملف الشخصي" style={{position:'sticky',top:64,zIndex:10,display:'flex',gap:4,background:C.surface,border:'1px solid '+C.border,borderTop:0,borderRadius:'0 0 14px 14px',overflowX:'auto',marginTop:0,padding:'4px 6px',boxShadow:'0 2px 8px rgba(16,47,42,.04)',scrollbarWidth:'thin'}} onKeyDown={e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const i=tabs.indexOf(tab);const next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowLeft'?1:-1)+tabs.length)%tabs.length;setTab(tabs[next]);(e.currentTarget.querySelectorAll('[role="tab"]')[next] as HTMLButtonElement|undefined)?.focus();}}>
   {tabs.map((t,index)=><button key={t} id={'profile-tab-'+role+'-'+index} role="tab" aria-selected={tab===t} aria-controls="authenticated-profile-panel" tabIndex={tab===t?0:-1} onClick={()=>setTab(t)} style={{flex:'0 0 auto',minWidth:112,minHeight:50,border:0,borderBottom:tab===t?'3px solid '+C.interactive:'3px solid transparent',background:'transparent',color:tab===t?C.interactive:C.muted,fontFamily:'inherit',fontWeight:tab===t?700:500,cursor:'pointer'}}>{t}</button>)}
  </div>
  <section id="authenticated-profile-panel" role="tabpanel" aria-labelledby={'profile-tab-'+role+'-'+tabs.indexOf(tab)} style={{marginTop:14,minHeight:260}}>{panel()}</section>
 </div>
 {activeSession&&<div role="dialog" aria-modal="true" aria-label="تفاصيل الحصة" onClick={()=>setActiveSession(null)} style={{position:'fixed',inset:0,zIndex:50,background:'#102f2a88',display:'grid',placeItems:'center',padding:16}}><section onClick={e=>e.stopPropagation()} style={{...card,width:'100%',maxWidth:460}}><div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8}}><h2 style={{marginTop:0}}>تفاصيل الحصة</h2><button type="button" style={button} onClick={()=>setActiveSession(null)}>إغلاق</button></div><strong>{activeSession.title}</strong><p style={muted}>{fmt(activeSession.starts_at)} – {new Date(activeSession.ends_at).toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'})}</p><p>الحالة: {activeSession.status}</p>{activeSession.join_url&&(Date.now()>=new Date(activeSession.starts_at).getTime()-15*60*1000?<a href={activeSession.join_url} target="_blank" rel="noreferrer" style={{color:C.interactive}}>فتح رابط الاجتماع</a>:<p style={muted}>رابط الاجتماع سيظهر قبل الموعد بـ15 دقيقة.</p>)}</section></div>}
 </main>;
}
