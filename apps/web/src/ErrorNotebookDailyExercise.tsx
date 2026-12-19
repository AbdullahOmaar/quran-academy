import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { useLanguage } from './i18n'
import { academyDateTimeLabel } from './lib/timezone'
import { seedDate } from './lib/academy-model'
import {
  approveDailyLearningExercise, completeDailyLearningExercise, loadDailyExerciseCompletions,
  loadDailyLearningExercises, saveDailyLearningExercise,
  type DailyExerciseCompletion, type DailyLearningExercise, type LearningAssessment, type LearningAssessmentError, type LearningSessionSummary
} from './lib/sync'

type Role='student'|'teacher'|'admin'
type Person={id:string;name:string;role:'طالب'|'معلم';active?:boolean}
type Props={user:{id:string;name:string;role:Role};people:Person[];assignedStudentIds:string[];assessments:LearningAssessment[];errors:LearningAssessmentError[];sessions:LearningSessionSummary[];demo?:boolean}
const ar=(a:string,e:string)=>document.documentElement.lang==='en'?e:a
const button:React.CSSProperties={border:0,borderRadius:10,padding:'10px 14px',background:'var(--teal,#087477)',color:'var(--paper,#fffefa)',font:'inherit',fontWeight:700,cursor:'pointer'}
const secondary:React.CSSProperties={border:'1px solid var(--line)',borderRadius:10,padding:'9px 12px',background:'var(--paper,#fffefa)',color:'var(--deep,#153e3d)',font:'inherit',cursor:'pointer'}
const field:React.CSSProperties={width:'100%',minWidth:0,padding:'10px 12px',border:'1px solid var(--line)',borderRadius:10,background:'var(--paper,#fffefa)',color:'var(--deep,#193d3b)',font:'inherit'}
const label=(kind:string)=>({forgetting:ar('نسيان','Forgetting'),tajweed:ar('تجويد','Tajweed'),articulation:ar('مخرج','Articulation'),pause:ar('وقف','Stopping'),other:ar('أخرى','Other')} as Record<string,string>)[kind]||kind
const DEMO_KEY='ward-learning-loop-v2'
function readDemo(){try{return JSON.parse(localStorage.getItem(DEMO_KEY)||'{}')}catch{return {}}}
function writeDemo(data:any){try{localStorage.setItem(DEMO_KEY,JSON.stringify({...data,version:2,today:data.today||seedDate(0)}))}catch{}}
function readDemoWithSeed(){
 const data=readDemo()
 if(!Array.isArray(data.dailyExercises))data.dailyExercises=[{
  id:'demo-daily-exercise-youssef',studentId:'s1',teacherId:'t1',assessmentId:'learning-assessment-youssef',
  assessmentErrorId:'learning-error-1',title:ar('مراجعة موضع المد','Review the madd point'),
  instructions:ar('راجع السورة 2، الآية 4. كرر الموضع ثلاث مرات بهدوء، ثم أعد التسميع مع تطبيق خطة التصحيح.','Review surah 2, ayah 4. Repeat the marked passage three times calmly, then recite it again using the correction plan.'),
  status:'approved',createdAt:new Date().toISOString(),approvedAt:new Date().toISOString()
 }]
 if(!Array.isArray(data.dailyExerciseCompletions))data.dailyExerciseCompletions=[]
 writeDemo(data)
 return data
}
function id(){return crypto.randomUUID()}
export default function ErrorNotebookDailyExercise({user,people,assignedStudentIds,assessments,errors,sessions,demo=false}:Props){
 useLanguage()
 const [exercises,setExercises]=useState<DailyLearningExercise[]>([])
 const [completions,setCompletions]=useState<DailyExerciseCompletion[]>([])
 const [sheet,setSheet]=useState(false),[editingId,setEditingId]=useState('')
 const [studentId,setStudentId]=useState(user.role==='student'?user.id:'')
 const [assessmentId,setAssessmentId]=useState(''),[errorId,setErrorId]=useState('')
 const [title,setTitle]=useState(''),[instructions,setInstructions]=useState('')
 const [completionNotes,setCompletionNotes]=useState<Record<string,string>>({})
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(''),[problem,setProblem]=useState('')
 const canManage=user.role!=='student'
 const scopedAssessments=useMemo(()=>assessments.filter(a=>user.role==='admin'||(user.role==='teacher'?assignedStudentIds.includes(a.studentId):a.studentId===user.id)).sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt)),[assessments,user,assignedStudentIds])
 const scopedErrors=useMemo(()=>errors.filter(error=>{const a=assessments.find(row=>row.id===error.assessmentId);return Boolean(a&&(user.role==='admin'||(user.role==='teacher'?assignedStudentIds.includes(a.studentId):a.studentId===user.id)))}),[errors,assessments,user,assignedStudentIds])
 const students=useMemo(()=>people.filter(p=>p.role==='طالب'&&p.active!==false&&(user.role!=='teacher'||assignedStudentIds.includes(p.id))),[people,user.role,assignedStudentIds])
 const latestAssessment=scopedAssessments.find(a=>user.role==='student'?a.studentId===user.id:!studentId||a.studentId===studentId)
 const selectedAssessment=scopedAssessments.find(a=>a.id===assessmentId)||latestAssessment
 const candidateErrors=scopedErrors.filter(e=>e.assessmentId===selectedAssessment?.id)
 const groupedErrors=useMemo(()=>{
  const groups=new Map<string,{key:string;surahId:number;ayahNumber:number;category:string;occurrences:number;repeats:number;latest:LearningAssessmentError}>()
  for(const item of scopedErrors){const key=[item.surahId,item.ayahNumber,item.category].join(':');const current=groups.get(key)
   if(current){current.occurrences++;current.repeats+=item.repeatCount;if(Date.parse(item.createdAt)>Date.parse(current.latest.createdAt))current.latest=item}
   else groups.set(key,{key,surahId:item.surahId,ayahNumber:item.ayahNumber,category:item.category,occurrences:1,repeats:item.repeatCount,latest:item})
  }
  return [...groups.values()].sort((a,b)=>b.repeats-a.repeats||b.occurrences-a.occurrences||Date.parse(b.latest.createdAt)-Date.parse(a.latest.createdAt))
 },[scopedErrors])
 async function refresh(){
  setProblem('')
  try{
   if(demo){const data=readDemo();if(!Array.isArray(data.plans)||!Array.isArray(data.errors)||!Array.isArray(data.assessments)){setExercises([]);setCompletions([]);return}const seeded=readDemoWithSeed(),rows=(seeded.dailyExercises||[]) as DailyLearningExercise[],done=(seeded.dailyExerciseCompletions||[]) as DailyExerciseCompletion[]
    const visible=rows.filter(x=>user.role==='admin'||(user.role==='teacher'?assignedStudentIds.includes(x.studentId):x.studentId===user.id&&x.status==='approved'))
    const visibleIds=new Set(visible.map(x=>x.id));setExercises(visible);setCompletions(done.filter(x=>visibleIds.has(x.exerciseId)));return}
   const rows=await loadDailyLearningExercises(user.role==='student'?user.id:undefined)
   setExercises(rows);setCompletions(await loadDailyExerciseCompletions(rows.map(x=>x.id)))
  }catch{setProblem(ar('تعذر تحميل دفتر الأخطاء والتمرين اليومي. حاول لاحقًا.','The error notebook and daily exercise are temporarily unavailable. Please try again.'))}
 }
 useEffect(()=>{void refresh()},[user.id,demo,assessments.length,errors.length])
 function openDraft(){
  const assessment=scopedAssessments.find(a=>user.role==='admin'||user.role==='teacher'&&(!studentId||a.studentId===studentId))
  const related=scopedErrors.filter(e=>e.assessmentId===assessment?.id)
  const error=related[0]
  setEditingId('');setAssessmentId(assessment?.id||'');setErrorId(error?.id||'')
  setStudentId(assessment?.studentId||studentId||'')
  setTitle(error?ar('تمرين مراجعة موضع متكرر','Review a recurring recitation point'):ar('تمرين من التقييم الأخير','Practice from the latest assessment'))
  setInstructions(error?ar(`راجع السورة ${error.surahId}، الآية ${error.ayahNumber}. كرر الموضع ${Math.max(3,error.repeatCount)} مرات بهدوء، ثم أعد التسميع مع تطبيق خطة التصحيح.`,`Review surah ${error.surahId}, ayah ${error.ayahNumber}. Repeat the marked passage ${Math.max(3,error.repeatCount)} times calmly, then recite it again using the correction plan.`):'')
  setMessage('');setProblem('');setSheet(true)
 }
 function editDraft(item:DailyLearningExercise){
  setEditingId(item.id);setStudentId(item.studentId);setAssessmentId(item.assessmentId);setErrorId(item.assessmentErrorId);setTitle(item.title);setInstructions(item.instructions);setMessage('');setProblem('');setSheet(true)
 }
 async function saveDraft(approve=false){
  if(!selectedAssessment||!errorId||!studentId||!title.trim()||!instructions.trim())return
  setBusy(true);setProblem('');setMessage('')
  try{
   let savedId=editingId
   if(demo){const data=readDemoWithSeed();const rows=(data.dailyExercises||[]) as DailyLearningExercise[]
    const now=new Date().toISOString();savedId=savedId||'local-exercise-'+id()
    const row:DailyLearningExercise={id:savedId,studentId,teacherId:selectedAssessment.teacherId,assessmentId:selectedAssessment.id,assessmentErrorId:errorId,title:title.trim(),instructions:instructions.trim(),status:'draft',createdAt:now,approvedAt:null}
    writeDemo({...data,dailyExercises:[row,...rows.filter(x=>x.id!==savedId)]})
   }else savedId=await saveDailyLearningExercise({id:editingId||undefined,studentId,teacherId:selectedAssessment.teacherId,assessmentId:selectedAssessment.id,assessmentErrorId:errorId,title:title.trim(),instructions:instructions.trim()})
   if(approve){if(demo){const data=readDemoWithSeed();writeDemo({...data,dailyExercises:(data.dailyExercises||[]).map((x:DailyLearningExercise)=>x.id===savedId?{...x,status:'approved',approvedAt:new Date().toISOString()}:x)})}else await approveDailyLearningExercise(savedId)}
   await refresh();setEditingId(savedId);setMessage(approve?ar('تم اعتماد التمرين وإتاحته للطالب.','Exercise approved and shared with the student.'):ar('تم حفظ المسودة.','Draft saved.'))
   if(approve)setSheet(false)
  }catch{setProblem(ar('لم يتم تأكيد حفظ التمرين. راجع الاتصال والصلاحية ثم حاول مجددًا.','Exercise save was not confirmed. Check access and connection, then try again.'))}
  finally{setBusy(false)}
 }
 async function complete(item:DailyLearningExercise){
  setBusy(true);setProblem('');setMessage('')
  try{
   if(demo){const data=readDemoWithSeed(),rows=(data.dailyExerciseCompletions||[]) as DailyExerciseCompletion[],next:DailyExerciseCompletion={id:'local-completion-'+id(),exerciseId:item.id,studentId:user.id,note:(completionNotes[item.id]||'').trim(),completedAt:new Date().toISOString()}
    writeDemo({...data,dailyExerciseCompletions:[next,...rows.filter(x=>x.exerciseId!==item.id||x.studentId!==user.id)]})
   }else await completeDailyLearningExercise({exerciseId:item.id,studentId:user.id,note:completionNotes[item.id]||''})
   await refresh();setMessage(ar('سجلنا إنجاز التمرين. أحسنت.','Practice completion recorded. Well done.'))
  }catch{setProblem(ar('تعذر تسجيل الإنجاز؛ لم يتم تأكيد الحفظ.','Completion could not be confirmed.'))}
  finally{setBusy(false)}
 }
 const completionFor=(exerciseId:string)=>completions.find(x=>x.exerciseId===exerciseId&&x.studentId===user.id)
 const reportAssessments=scopedAssessments.slice(0,4)
 return <div style={{display:'grid',gap:14,minWidth:0}}>
  {problem&&<p className="form-error" role="alert">{problem}</p>}{message&&<p className="quick-success" role="status">{message}</p>}
  <section className="compact-card" style={{display:'grid',gap:12}}>
   <header className="compact-card-head"><div><h2>{ar('دفتر أخطاء التسميع','Recitation error notebook')}</h2><p>{ar('نجمع المواضع المتكررة لتتحول إلى مراجعة واضحة.','Recurring recitation points are grouped into a focused review list.')}</p></div></header>
   {groupedErrors.length?groupedErrors.map(group=><article key={group.key} style={{borderTop:'1px solid var(--line)',paddingTop:10,display:'grid',gap:5}}>
    <b>{ar('السورة','Surah')} {group.surahId} · {ar('الآية','Ayah')} {group.ayahNumber} · {label(group.category)}</b>
    <small>{ar('مرات التكرار المسجلة','Recorded repetitions')}: {group.repeats} · {ar('مرات الظهور','Occurrences')}: {group.occurrences}</small>
    {group.latest.correctionPlan&&<p style={{margin:0}}>{ar('التصحيح المقترح','Correction')}: {group.latest.correctionPlan}</p>}
    {group.latest.studentFeedback&&<p style={{margin:0}}>{ar('ملاحظتك','Your note')}: {group.latest.studentFeedback}</p>}
   </article>):<p style={{margin:0,color:'var(--muted)'}}>{ar('لا توجد أخطاء مسجلة في نطاق حسابك بعد.','No recitation errors are recorded in your account scope yet.')}</p>}
   <small style={{color:'var(--muted)'}}>{ar('الملاحظات الخاصة بالمعلم لا تظهر هنا.','Private teacher notes are never shown in this notebook.')}</small>
  </section>
  <section className="compact-card" style={{display:'grid',gap:12}}>
   <header className="compact-card-head"><div><h2>{ar('التمرين اليومي','Daily practice')}</h2><p>{ar('تمرين قصير مبني على أحدث تقييم، ويعتمده المعلم قبل إرساله.','A short exercise based on the latest assessment, approved by the teacher before sharing.')}</p></div></header>
   {canManage&&<button type="button" style={secondary} onClick={openDraft} disabled={!scopedAssessments.length||!scopedErrors.length}>{ar('تحضير تمرين من أحدث تقييم','Prepare from latest assessment')}</button>}
   {canManage&&<small style={{color:'var(--muted)'}}>{ar('لا يوجد تمرين آلي أو تقييم بالذكاء الاصطناعي؛ المعلم يراجع النص ويعتمده.','No AI-generated exercise or scoring. The teacher reviews and approves the wording.')}</small>}
   {exercises.map(item=><article key={item.id} style={{borderTop:'1px solid var(--line)',paddingTop:10,display:'grid',gap:7}}>
    <div style={{display:'flex',gap:8,justifyContent:'space-between',alignItems:'center',flexWrap:'wrap'}}><b>{item.title}</b><span className="status">{item.status==='approved'?ar('معتمد','Approved'):ar('مسودة','Draft')}</span></div>
    <p style={{margin:0}}>{item.instructions}</p>
    <small style={{color:'var(--muted)'}}>{ar('السورة','Surah')} {scopedErrors.find(e=>e.id===item.assessmentErrorId)?.surahId??'—'} · {ar('الآية','Ayah')} {scopedErrors.find(e=>e.id===item.assessmentErrorId)?.ayahNumber??'—'} · {academyDateTimeLabel(item.createdAt)}</small>
    {canManage&&item.status==='draft'&&<div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button style={secondary} type="button" onClick={()=>editDraft(item)}>{ar('تعديل المسودة','Edit draft')}</button><button style={button} type="button" disabled={busy} onClick={()=>editDraft(item)}>{ar('مراجعة واعتماد','Review & approve')}</button></div>}
    {user.role==='student'&&item.status==='approved'&&!completionFor(item.id)&&<><textarea style={field} rows={2} maxLength={500} value={completionNotes[item.id]||''} onChange={e=>setCompletionNotes(s=>({...s,[item.id]:e.target.value}))} placeholder={ar('ملاحظة اختيارية بعد التمرين','Optional note after practice')}/><button style={button} type="button" disabled={busy} onClick={()=>void complete(item)}>{ar('أتممت التمرين','Mark as completed')}</button></>}
    {user.role==='student'&&completionFor(item.id)&&<span className="status">{ar('مكتمل','Completed')} · {academyDateTimeLabel(completionFor(item.id)!.completedAt)}</span>}
    {user.role!=='student'&&completions.some(x=>x.exerciseId===item.id)&&<small>{ar('سجل الطالب الإنجاز','Student completion recorded')} · {academyDateTimeLabel(completions.find(x=>x.exerciseId===item.id)!.completedAt)}</small>}
   </article>)}
   {!exercises.length&&<p style={{margin:0,color:'var(--muted)'}}>{ar('لا يوجد تمرين معتمد بعد. سيظهر هنا بعد مراجعة المعلم.','No approved daily exercise yet. It will appear here after teacher review.')}</p>}
  </section>
  <section className="compact-card" style={{display:'grid',gap:10}}>
   <header className="compact-card-head"><div><h2>{ar('ملخص الجلسات والتقييمات','Session & assessment summary')}</h2><p>{ar('التقييم والأخطاء والتمرين المرتبط في مكان واحد.','Assessment, recurring errors and the linked practice in one place.')}</p></div></header>
   {reportAssessments.map(assessment=>{const related=scopedErrors.filter(e=>e.assessmentId===assessment.id),exercise=exercises.find(x=>x.assessmentId===assessment.id);return <article key={assessment.id} style={{borderTop:'1px solid var(--line)',paddingTop:9,display:'grid',gap:5}}>
    <b>{people.find(p=>p.id===assessment.studentId)?.name||ar('الطالب','Student')} · {sessions.find(s=>s.id===assessment.sessionId)?.title||ar('جلسة مسجلة','Recorded session')} · {academyDateTimeLabel(assessment.createdAt)}</b>
    <small>{ar('التقييم','Assessment')}: {assessment.overallScore===null?ar('غير مُقيّم','Not scored'):assessment.overallScore+'/5'} · {ar('الأخطاء المرتبطة','Linked errors')}: {related.length}</small>
    {exercise&&<small>{ar('التمرين','Exercise')}: {exercise.title} · {exercise.status==='approved'?ar('معتمد','Approved'):ar('مسودة','Draft')}</small>}
   </article>})}
   {!reportAssessments.length&&<p style={{margin:0,color:'var(--muted)'}}>{ar('لا توجد تقييمات مسجلة بعد.','No assessments are available yet.')}</p>}
  </section>
  {sheet&&createPortal(<details open className="form-disclosure" data-os223-presentation="sheet" onToggle={e=>{if(!e.currentTarget.open)setSheet(false)}}><summary>{ar('تحضير تمرين يومي','Prepare daily exercise')}</summary>
   <form className="assessment-sheet-form" onSubmit={e=>{e.preventDefault();void saveDraft(false)}} style={{display:'grid',gap:10}}>
    {user.role==='admin'&&<label style={{display:'grid',gap:6}}>{ar('الطالب','Student')}<select style={field} value={studentId} onChange={e=>{setStudentId(e.target.value);const next=scopedAssessments.find(a=>a.studentId===e.target.value);setAssessmentId(next?.id||'');const nextError=scopedErrors.find(row=>row.assessmentId===next?.id);setErrorId(nextError?.id||'')}} required>{students.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>}
    <label style={{display:'grid',gap:6}}>{ar('التقييم','Assessment')}<select style={field} value={assessmentId||selectedAssessment?.id||''} onChange={e=>{setAssessmentId(e.target.value);const next=scopedErrors.find(x=>x.assessmentId===e.target.value);setErrorId(next?.id||'')}} required>{scopedAssessments.filter(a=>user.role==='admin'||a.studentId===studentId||user.role==='teacher'&&assignedStudentIds.includes(a.studentId)).map(a=><option key={a.id} value={a.id}>{people.find(p=>p.id===a.studentId)?.name||a.studentId} · {academyDateTimeLabel(a.createdAt)}</option>)}</select></label>
    <label style={{display:'grid',gap:6}}>{ar('الخطأ المرتبط','Linked error')}<select style={field} value={errorId} onChange={e=>setErrorId(e.target.value)} required>{candidateErrors.map(e=><option key={e.id} value={e.id}>{ar('سورة','Surah')} {e.surahId} · {ar('آية','Ayah')} {e.ayahNumber} · {label(e.category)}</option>)}</select></label>
    <label style={{display:'grid',gap:6}}>{ar('عنوان التمرين','Exercise title')}<input style={field} value={title} maxLength={120} onChange={e=>setTitle(e.target.value)} required/></label>
    <label style={{display:'grid',gap:6}}>{ar('خطوات التمرين','Practice instructions')}<textarea style={field} rows={4} maxLength={1200} value={instructions} onChange={e=>setInstructions(e.target.value)} required/></label>
    {problem&&<p className="form-error" role="alert">{problem}</p>}
    <button style={secondary} type="submit" disabled={busy||!title.trim()||!instructions.trim()||!errorId}>{ar('حفظ المسودة','Save draft')}</button>
    <button style={button} type="button" disabled={busy||!title.trim()||!instructions.trim()||!errorId} onClick={()=>void saveDraft(true)}>{ar('اعتماد وإرسال للطالب','Approve & share with student')}</button>
   </form>
  </details>,document.body)}
 </div>
}
