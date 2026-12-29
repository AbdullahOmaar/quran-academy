import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { useLanguage } from './i18n'
import { academyDateKey, academyDateTimeLabel, addAcademyCalendarDays } from './lib/timezone'
import {
  broadcastAcademyQuranPosition, createLearningAssessmentError, createStudentLearningPlan, deleteHomeworkPrivateAttachment,
  loadHomeworkPrivateAttachments, loadLearningAssessmentErrors, loadLearningAssessments, loadAcademyDailyGoalDefault, saveAcademyDailyGoalDefault,
  loadLearningPlanDays, loadLearningSessions, loadLearningSessionOptions, loadHalaqaLearningProgress, loadMushafPositionCheckpoint, loadStudentLearningPlans, saveLearningPlanDay, saveMushafPositionCheckpoint,
  subscribeAcademyQuranPosition, submitLearningHomework, uploadHomeworkPrivateAttachment, saveLearningHomework, academyLocalDateTimeToUtc,
  type AcademyQuranPosition, type AcademyQuranRealtimeStatus, type HomeworkPrivateAttachment, type LearningAssessment, type LearningAssessmentError,
  type LearningPlanDay, type LearningSessionSummary, type HalaqaLearningProgress, type MushafPositionCheckpoint, type StudentLearningPlan,
} from './lib/sync'
import type { LearningHomework } from './lib/sync'
import { seedDate, seedTimestamp } from './lib/academy-model'
import WirdEmpty from './WirdEmpty'
import { WirdMascot } from './WirdMascotSlot'
import StudentLearningInsightsPanel from './StudentLearningInsightsPanel'
import { resolveStudentInsightsRetrySnapshot } from './lib/learning-load-state.mjs'

type Role='student'|'teacher'|'admin'
type Person={id:string;name:string;role:'طالب'|'معلم';active?:boolean}
type Props={user:{id:string;name:string;role:Role};people:Person[];assignedStudentIds:string[];homework:LearningHomework[];academyTimezone?:string;demo?:boolean;onChanged:()=>Promise<void>}
const ar=(a:string,e:string)=>document.documentElement.lang==='en'?e:a
const field:React.CSSProperties={width:'100%',minWidth:0,padding:'10px 12px',border:'1px solid var(--line)',borderRadius:10,background:'var(--paper,#fffefa)',color:'var(--deep,#193d3b)',font:'inherit'}
const primary:React.CSSProperties={border:0,borderRadius:10,padding:'10px 14px',background:'var(--teal,#087477)',color:'var(--paper,#fffefa)',font:'inherit',fontWeight:700,cursor:'pointer'}
const secondary:React.CSSProperties={border:'1px solid var(--line)',borderRadius:10,padding:'9px 12px',background:'var(--paper,#fffefa)',color:'var(--deep,#153e3d)',font:'inherit',cursor:'pointer'}
function Section({title,children}:{title:string;children:React.ReactNode}){return <section style={{border:'1px solid var(--line)',borderRadius:16,padding:16,background:'var(--paper,#fffefa)',display:'grid',gap:12,minWidth:0}}><h2 style={{fontSize:17,margin:0}}>{title}</h2>{children}</section>}
function Label({title,children}:{title:string;children:React.ReactNode}){return <label style={{display:'grid',gap:6,minWidth:0,fontSize:13,color:'var(--muted)'}}><span>{title}</span>{children}</label>}
const sizeLabel=(n:number)=>n<1024*1024?Math.ceil(n/1024)+' KB':(n/1024/1024).toFixed(1)+' MB'
const DEMO_LEARNING_STORE='ward-learning-loop-v2'
function readDemoLearning(){
 const seed=()=>{
  const planId='learning-plan-youssef',assessmentId='learning-assessment-youssef',sessionId='session-today-done'
  return {
   plans:[{id:planId,studentId:'s1',teacherId:'t1',learningPath:'memorization' as const,dailyTargetAmount:5,dailyTargetUnit:'ayah' as const,startsOn:seedDate(-3),endsOn:null,isActive:true},{id:'learning-plan-maryam',studentId:'s2',teacherId:'t2',learningPath:'memorization' as const,dailyTargetAmount:4,dailyTargetUnit:'ayah' as const,startsOn:seedDate(-2),endsOn:null,isActive:true}],
   days:[...Array.from({length:7},(_,i)=>({id:'learning-day-'+i,planId,planDate:seedDate(i-3),plannedAmount:5,completedAmount:i===0?5:i===1?3:0,status:(i===0?'completed':'planned') as 'completed'|'planned',rescheduledTo:null,learnerNote:i===1?'أتممت ثلاث آيات وسأكمل الباقي بعد المراجعة.':null,sessionId:i===3?sessionId:null,assessmentId:i===3?assessmentId:null})),...Array.from({length:7},(_,i)=>({id:'learning-maryam-day-'+i,planId:'learning-plan-maryam',planDate:seedDate(i-2),plannedAmount:4,completedAmount:i===0?2:0,status:(i===0?'planned':'planned') as 'planned',rescheduledTo:null,learnerNote:i===0?'أنجزت نصف الورد وسأكمل بعد تدريب الحروف.':null,sessionId:null,assessmentId:null}))],
   assessments:[{id:assessmentId,studentId:'s1',teacherId:'t1',createdAt:seedTimestamp(0,'10:00'),overallScore:94,memorizationScore:4,riwayahCode:'hafs',surahFrom:2,ayahFrom:1,surahTo:2,ayahTo:10,approvalStatus:'approved'},{id:'learning-assessment-maryam',studentId:'s2',teacherId:'t2',createdAt:seedTimestamp(-1,'20:30'),overallScore:88,memorizationScore:5,riwayahCode:'hafs',surahFrom:78,ayahFrom:1,surahTo:78,ayahTo:5,approvalStatus:'approved'}],
   errors:[{id:'learning-error-1',assessmentId,surahId:2,ayahNumber:4,category:'tajweed',repeatCount:2,correctionPlan:'إعادة موضع المد الطبيعي مع العدّ بهدوء، ثم التسميع دون استعجال.',studentFeedback:'لاحظت الفرق بعد التكرار.',createdAt:seedTimestamp(0,'10:05')},{id:'learning-error-2',assessmentId,surahId:2,ayahNumber:5,category:'pause',repeatCount:1,correctionPlan:'الوقف على رأس الآية ثم البدء بما بعدها.',studentFeedback:'سأراجع موضع الوقف قبل الحصة القادمة.',createdAt:seedTimestamp(0,'10:06')},{id:'learning-error-maryam',assessmentId:'learning-assessment-maryam',surahId:78,ayahNumber:6,category:'articulation',repeatCount:3,correctionPlan:'تدريب مخرج القاف والكاف ببطء ثم قراءة الكلمات في سياقها.',studentFeedback:'أحتاج إلى تكرار التدريب قبل الحصة.',createdAt:seedTimestamp(-1,'20:35')}],
   sessions:[{id:sessionId,studentId:'s1',teacherId:'t1',title:'مراجعة سورة البقرة وإتقان المدود',startsAt:seedTimestamp(0,'09:00'),status:'completed'}],
   sessionOptions:[{id:sessionId,studentId:'s1',teacherId:'t1',title:'مراجعة سورة البقرة وإتقان المدود',startsAt:seedTimestamp(0,'09:00'),status:'completed'}],
   progress:[{halaqaId:'group-noor',halaqaName:'حلقة النور',studentId:'s1',attendanceTotal:5,attendancePresent:5,assessmentCount:5,plannedWirdDays:7,completedWirdDays:2,errorCount:2},{halaqaId:'group-bayan',halaqaName:'مسار نور البيان',studentId:'s2',attendanceTotal:4,attendancePresent:4,assessmentCount:3,plannedWirdDays:7,completedWirdDays:1,errorCount:1}]
  }
 }
 try{const raw=localStorage.getItem(DEMO_LEARNING_STORE);if(raw){const saved=JSON.parse(raw);if(saved?.version===2&&saved.today===seedDate(0)&&saved.data)return saved.data}}catch{}
 const data=seed();try{localStorage.setItem(DEMO_LEARNING_STORE,JSON.stringify({version:2,today:seedDate(0),data}))}catch{}return data
}
function writeDemoLearning(data:unknown){try{localStorage.setItem(DEMO_LEARNING_STORE,JSON.stringify({version:2,today:seedDate(0),data}))}catch{}}
const errorLabel=(kind:string)=>({forgetting:ar('نسيان','Forgetting'),tajweed:ar('تجويد','Tajweed'),articulation:ar('مخرج','Articulation'),pause:ar('وقف','Stopping'),other:ar('أخرى','Other')} as Record<string,string>)[kind]||kind
export default function LearningLoopPanel({user,people,assignedStudentIds,homework,academyTimezone,demo=false,onChanged}:Props){
 useLanguage()
 const [plans,setPlans]=useState<StudentLearningPlan[]>([]),[days,setDays]=useState<LearningPlanDay[]>([]),[pendingPlanId,setPendingPlanId]=useState(''),[pendingPlanKey,setPendingPlanKey]=useState('')
 const [planSheetOpen,setPlanSheetOpen]=useState(false),[errorSheetOpen,setErrorSheetOpen]=useState(false)
 const [exerciseSheetOpen,setExerciseSheetOpen]=useState(false),[exerciseStudentId,setExerciseStudentId]=useState(''),[exerciseTitle,setExerciseTitle]=useState(''),[exerciseInstructions,setExerciseInstructions]=useState(''),[exerciseDue,setExerciseDue]=useState('')
 const [assessments,setAssessments]=useState<LearningAssessment[]>([]),[errors,setErrors]=useState<LearningAssessmentError[]>([])
 const [attachments,setAttachments]=useState<HomeworkPrivateAttachment[]>([]),[selectedPlan,setSelectedPlan]=useState('')
 const [sessions,setSessions]=useState<LearningSessionSummary[]>([]),[sessionOptions,setSessionOptions]=useState<LearningSessionSummary[]>([]),[progress,setProgress]=useState<HalaqaLearningProgress[]>([]),[selectedSession,setSelectedSession]=useState('')
 const [checkpoint,setCheckpoint]=useState<MushafPositionCheckpoint|null>(null),[livePosition,setLivePosition]=useState<AcademyQuranPosition|null>(null)
 const [connection,setConnection]=useState<AcademyQuranRealtimeStatus|'CONNECTING'|'UNAVAILABLE'>('CONNECTING'),[checkpointLoaded,setCheckpointLoaded]=useState(false)
 const [positionSurah,setPositionSurah]=useState('1'),[positionAyah,setPositionAyah]=useState('1'),[positionVisible,setPositionVisible]=useState(true)
 const [academyDefault,setAcademyDefault]=useState<{amount:number|null;unit:'ayah'|'page'|'juz'|'minute'|null}>({amount:null,unit:null})
 const [defaultAmount,setDefaultAmount]=useState(''),[defaultUnit,setDefaultUnit]=useState<'ayah'|'page'|'juz'|'minute'>('ayah')
 const [selectedAssignment,setSelectedAssignment]=useState(''),[selectedAssessment,setSelectedAssessment]=useState('')
 const [studentId,setStudentId]=useState(user.role==='student'?user.id:'')
 const [teacherId,setTeacherId]=useState(user.role==='teacher'?user.id:'')
 const [path,setPath]=useState<'memorization'|'revision'|'recitation'>('memorization')
 const [amount,setAmount]=useState(''),[unit,setUnit]=useState<'ayah'|'page'|'juz'|'minute'>('ayah'),[startsOn,setStartsOn]=useState(''),[startDateTouched,setStartDateTouched]=useState(false)
 const [errorSurah,setErrorSurah]=useState(''),[errorAyah,setErrorAyah]=useState(''),[errorKind,setErrorKind]=useState<'forgetting'|'tajweed'|'articulation'|'pause'|'other'>('forgetting')
 const [repeatCount,setRepeatCount]=useState('1'),[correction,setCorrection]=useState(''),[studentFeedback,setStudentFeedback]=useState(''),[privateNote,setPrivateNote]=useState('')
 const [completed,setCompleted]=useState<Record<string,string>>({}),[reschedule,setReschedule]=useState<Record<string,string>>({}),[dayLinks,setDayLinks]=useState<Record<string,{sessionId:string;assessmentId:string}>>({})
 const [file,setFile]=useState<File|null>(null),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[problem,setProblem]=useState(''),[reloadKey,setReloadKey]=useState(0),[learningInsightsLoadState,setLearningInsightsLoadState]=useState<'loading'|'ready'|'partial'|'unavailable'>('loading'),[learningInsightsHasLoaded,setLearningInsightsHasLoaded]=useState(false),[learningInsightsRefreshing,setLearningInsightsRefreshing]=useState(false),[learningInsightsSources,setLearningInsightsSources]=useState({plans:false,assessments:false,errors:false}),[planDaysLoadState,setPlanDaysLoadState]=useState<'loading'|'ready'|'unavailable'>('loading')
 const loadedLearningIdentity=useRef(''),loadedPlanDaysFor=useRef('')
 const students=useMemo(()=>people.filter(p=>p.role==='طالب'&&p.active!==false&&(user.role!=='teacher'||assignedStudentIds.includes(p.id))),[people,user.role,assignedStudentIds])
 const teachers=useMemo(()=>people.filter(p=>p.role==='معلم'&&p.active!==false),[people])
 const visibleHomework=useMemo(()=>homework.filter(item=>user.role==='admin'||(user.role==='teacher'?assignedStudentIds.includes(item.studentId):item.studentId===user.id)),[homework,user,assignedStudentIds])
 const selectedHomework=visibleHomework.find(item=>item.id===selectedAssignment)||null
 async function refresh(){
  const identity=`${demo?'demo':'live'}:${user.id}`
  const identityChanged=loadedLearningIdentity.current!==identity
  if(identityChanged){loadedLearningIdentity.current=identity;setLearningInsightsHasLoaded(false);setPlans([]);setDays([]);setAssessments([]);setErrors([]);setSelectedPlan('');setLearningInsightsSources({plans:false,assessments:false,errors:false});setPlanDaysLoadState('loading')}
  if(identityChanged||!learningInsightsHasLoaded)setLearningInsightsLoadState('loading')
  setLearningInsightsRefreshing(true)
  setProblem('')
  try{
   if(demo){const data=readDemoLearning();const allowedIds=user.role==='student'?[user.id]:user.role==='teacher'?assignedStudentIds:null;const visiblePlans=data.plans.filter((item:StudentLearningPlan)=>!allowedIds||allowedIds.includes(item.studentId));setPlans(visiblePlans);const activePlanId=identityChanged||!selectedPlan||!visiblePlans.some((item:StudentLearningPlan)=>item.id===selectedPlan)?(visiblePlans[0]?.id||''):selectedPlan;setDays(data.days.filter((item:LearningPlanDay)=>item.planId===activePlanId));setAssessments(data.assessments.filter((item:LearningAssessment)=>!allowedIds||allowedIds.includes(item.studentId)));setErrors(data.errors.filter((item:LearningAssessmentError)=>{const assessment=data.assessments.find((row:LearningAssessment)=>row.id===item.assessmentId);return !allowedIds||Boolean(assessment&&allowedIds.includes(assessment.studentId))}));setSessions(data.sessions.filter((item:LearningSessionSummary)=>!allowedIds||allowedIds.includes(item.studentId)));setSessionOptions(data.sessionOptions.filter((item:LearningSessionSummary)=>!allowedIds||allowedIds.includes(item.studentId)));setProgress(data.progress.filter((item:HalaqaLearningProgress)=>!allowedIds||allowedIds.includes(item.studentId)));if(!selectedSession&&data.sessions[0])setSelectedSession(data.sessions[0].id);if(activePlanId!==selectedPlan)setSelectedPlan(activePlanId);if(!selectedAssessment&&data.assessments[0])setSelectedAssessment(data.assessments[0].id);if(!studentId&&students[0])setStudentId(students[0].id);if(!teacherId&&teachers[0])setTeacherId(teachers[0].id);setAcademyDefault({amount:5,unit:'ayah'});setDefaultAmount('5');setDefaultUnit('ayah');setLearningInsightsSources({plans:true,assessments:true,errors:true});setPlanDaysLoadState('ready');setLearningInsightsLoadState('ready');setLearningInsightsHasLoaded(true);setLearningInsightsRefreshing(false);return}
   const results=await Promise.allSettled([
    loadStudentLearningPlans(user.role==='student'?user.id:undefined),
    loadLearningAssessments(user.role==='student'?user.id:undefined),
    loadLearningAssessmentErrors(user.role==='student'?user.id:undefined),
    loadLearningSessions(),
    loadLearningSessionOptions(),
    loadHalaqaLearningProgress(),
   ] as const)
   const failures:string[]=[]
   const retrySnapshot=resolveStudentInsightsRetrySnapshot(
    results,
    identityChanged?{plans:false,assessments:false,errors:false}:learningInsightsSources,
   )
   setLearningInsightsLoadState(retrySnapshot.loadState)
   setLearningInsightsSources(retrySnapshot.sourceAvailability)
   const [plansResult,assessmentsResult,errorsResult,sessionsResult,optionsResult,progressResult]=results
   if(plansResult.status==='fulfilled'){
    const p=plansResult.value;setPlans(p)
    if(identityChanged||!selectedPlan||!p.some(item=>item.id===selectedPlan))setSelectedPlan(p[0]?.id||'')
   }else{
    if(!retrySnapshot.sourceAvailability.plans){setPlans([]);setSelectedPlan('')}
    failures.push(ar('خطة الحفظ والمراجعة','memorization plan'))
   }
   if(assessmentsResult.status==='fulfilled')setAssessments(assessmentsResult.value)
   else failures.push(ar('التقييمات','assessments'))
   if(errorsResult.status==='fulfilled')setErrors(errorsResult.value)
   else failures.push(ar('سجل أخطاء التسميع','recitation error log'))
   if(sessionsResult.status==='fulfilled'){
    const rows=sessionsResult.value;setSessions(rows)
    if(!selectedSession&&rows[0])setSelectedSession(rows[0].id)
   }else failures.push(ar('الحصص','lessons'))
   if(optionsResult.status==='fulfilled')setSessionOptions(optionsResult.value)
   else failures.push(ar('خيارات الحصص','lesson options'))
   if(progressResult.status==='fulfilled')setProgress(progressResult.value)
   else failures.push(ar('إنجاز الحلقة','halaqa progress'))
   if(user.role==='admin'){
    try{const d=await loadAcademyDailyGoalDefault();setAcademyDefault(d);setDefaultAmount(d.amount===null?'':String(d.amount));setDefaultUnit(d.unit||'ayah');if(!amount&&d.amount!==null)setAmount(String(d.amount))}
    catch{failures.push(ar('إعداد الورد الافتراضي','default daily Wird setting'))}
   }
   if(!studentId&&students[0])setStudentId(students[0].id)
   if(!teacherId&&teachers[0])setTeacherId(teachers[0].id)
   setProblem(failures.length
    ? ar('تعذر تحميل بعض البيانات: '+failures.join('، ')+'. تظل الأقسام التي تم تحميلها متاحة؛ أعد المحاولة لتحديث الباقي.','Some learning data could not be loaded: '+failures.join(', ')+'. Successfully loaded sections remain available; retry to refresh the rest.')
    : '')
   setLearningInsightsHasLoaded(true)
  }catch{
   const retrySnapshot=resolveStudentInsightsRetrySnapshot(
    [{status:'rejected',reason:new Error('unavailable')},{status:'rejected',reason:new Error('unavailable')},{status:'rejected',reason:new Error('unavailable')}],
    identityChanged?{plans:false,assessments:false,errors:false}:learningInsightsSources,
   )
   setLearningInsightsSources(retrySnapshot.sourceAvailability)
   setLearningInsightsLoadState(retrySnapshot.loadState)
   if(!retrySnapshot.sourceAvailability.plans){setPlans([]);setSelectedPlan('')}
   setPlanDaysLoadState('unavailable');setLearningInsightsHasLoaded(true)
   setProblem(ar('تعذر تحميل مسارات التعلّم حاليًا. حاول لاحقًا.','Learning plans are temporarily unavailable. Please try again later.'))
  }
  finally{setLearningInsightsRefreshing(false)}
 }
 useEffect(()=>{void refresh()},[user.id,demo])
 useEffect(()=>{if(academyTimezone&&!startDateTouched)setStartsOn(academyDateKey(new Date(),academyTimezone))},[academyTimezone,startDateTouched])
 useEffect(()=>{
  let active=true
  const selectionKey=`${demo?'demo':'live'}:${user.id}:${selectedPlan}`
  const sameSelection=loadedPlanDaysFor.current===selectionKey
  if(!selectedPlan){loadedPlanDaysFor.current=selectionKey;setDays([]);setPlanDaysLoadState('ready');return()=>{active=false}}
  if(!sameSelection){setDays([]);setPlanDaysLoadState('loading')}
  else setPlanDaysLoadState(current=>current==='ready'?'ready':'loading')
  if(demo){setDays(readDemoLearning().days.filter((day:LearningPlanDay)=>day.planId===selectedPlan));loadedPlanDaysFor.current=selectionKey;setPlanDaysLoadState('ready');return()=>{active=false}}
  loadLearningPlanDays(selectedPlan).then(rows=>{if(active){setDays(rows);loadedPlanDaysFor.current=selectionKey;setPlanDaysLoadState('ready')}}).catch(()=>{if(active){setPlanDaysLoadState('unavailable');if(user.role!=='student')setProblem(ar('تعذر تحميل أيام خطة الحفظ. أعد المحاولة.','Plan days are unavailable. Please retry.'))}})
  return()=>{active=false}
 },[selectedPlan,demo,reloadKey,user.id])
 useEffect(()=>{
  if(demo){setCheckpoint(null);setLivePosition(null);setCheckpointLoaded(true);setConnection('UNAVAILABLE');return}
  if(!selectedSession){setCheckpoint(null);setLivePosition(null);setCheckpointLoaded(false);return}
  let active=true,stop:(()=>void)|undefined
  setConnection('CONNECTING');setCheckpointLoaded(false)
  loadMushafPositionCheckpoint(selectedSession).then(value=>{
   if(!active)return
   setCheckpoint(value);setCheckpointLoaded(true)
   if(value){setPositionSurah(String(value.surahId));setPositionAyah(String(value.ayahNumber));setPositionVisible(value.isVisible)}
  }).catch(()=>{if(active){setCheckpointLoaded(true);setProblem(ar('تعذر استعادة موضع القراءة المحفوظ.','Could not restore the saved reading position.'))}})
  subscribeAcademyQuranPosition(selectedSession,position=>{
   if(!active)return
   setLivePosition(position)
   if(position.isVisible!==undefined)setPositionVisible(position.isVisible)
   setPositionSurah(String(position.surahId));setPositionAyah(String(position.ayahNumber))
  },status=>{if(active)setConnection(status)}).then(unsubscribe=>{if(active)stop=unsubscribe;else unsubscribe()}).catch(()=>{if(active)setConnection('UNAVAILABLE')})
  return()=>{active=false;stop?.()}
 },[selectedSession,demo,reloadKey])

 useEffect(()=>{if(demo||!selectedAssignment){setAttachments([]);return}loadHomeworkPrivateAttachments(selectedAssignment).then(setAttachments).catch(()=>setProblem(ar('تعذر تحميل المرفقات.','Could not load attachments.')))},[selectedAssignment,demo,reloadKey])
 async function run(task:()=>Promise<void>):Promise<boolean>{setBusy(true);setProblem('');setNotice('');try{await task();setNotice(ar('تم الحفظ.','Saved.'));await refresh();return true}catch{setProblem(ar('تعذر إكمال العملية. لم يتم تأكيد الحفظ؛ حاول مجددًا.','The action could not be completed. Save was not confirmed; please try again.'));return false}finally{setBusy(false)}}
 async function createPlan(e:FormEvent){
  e.preventDefault();if(!studentId||!teacherId||!amount||Number(amount)<=0)return
  const requestKey=JSON.stringify({studentId,teacherId,path,amount:Number(amount),unit,startsOn})
  const requestId=pendingPlanId&&pendingPlanKey===requestKey?pendingPlanId:crypto.randomUUID()
  setPendingPlanId(requestId);setPendingPlanKey(requestKey)
  const saved=await run(async()=>{
   if(demo){const data=readDemoLearning(),planId='local-plan-'+requestId;const nextPlan={id:planId,studentId,teacherId,learningPath:path,dailyTargetAmount:Number(amount),dailyTargetUnit:unit,startsOn,endsOn:null,isActive:true};const nextDays=Array.from({length:7},(_,i)=>({id:planId+'-day-'+i,planId,planDate:seedDate(i),plannedAmount:Number(amount),completedAmount:0,status:'planned' as const,rescheduledTo:null,learnerNote:null,sessionId:null,assessmentId:null}));writeDemoLearning({...data,plans:[nextPlan,...data.plans],days:[...data.days,...nextDays]});setSelectedPlan(planId);return}
   const planId=await createStudentLearningPlan({id:requestId,studentId,teacherId,learningPath:path,dailyTargetAmount:Number(amount),dailyTargetUnit:unit,startsOn})
   setSelectedPlan(planId)
  })
  if(saved){setPendingPlanId('');setPendingPlanKey('')}
  if(saved)setPlanSheetOpen(false)
 }
 async function saveDay(day:LearningPlanDay){
  await run(async()=>{if(demo){const data=readDemoLearning();const next=data.days.map((row:LearningPlanDay)=>row.id===day.id?{...row,completedAmount:Number(completed[day.id]??day.completedAmount),status:reschedule[day.id]?'rescheduled':(Number(completed[day.id]??day.completedAmount)>=day.plannedAmount?'completed':'planned'),rescheduledTo:reschedule[day.id]||null,sessionId:dayLinks[day.id]?dayLinks[day.id].sessionId||null:day.sessionId,assessmentId:dayLinks[day.id]?dayLinks[day.id].assessmentId||null:day.assessmentId}:row);writeDemoLearning({...data,days:next});return}await saveLearningPlanDay({planId:day.planId,planDate:day.planDate,plannedAmount:day.plannedAmount,completedAmount:Number(completed[day.id]??day.completedAmount),status:reschedule[day.id]?'rescheduled':(Number(completed[day.id]??day.completedAmount)>=day.plannedAmount?'completed':'planned'),rescheduledTo:reschedule[day.id]||null,learnerNote:day.learnerNote,sessionId:dayLinks[day.id]?dayLinks[day.id].sessionId||null:day.sessionId,assessmentId:dayLinks[day.id]?dayLinks[day.id].assessmentId||null:day.assessmentId})})
 }
 async function createError(e:FormEvent){
  e.preventDefault();if(!selectedAssessment||!errorSurah||!errorAyah)return
  const assessment=assessments.find(x=>x.id===selectedAssessment);if(!assessment)return
  const saved=await run(async()=>{if(demo){const data=readDemoLearning();const next={id:'local-error-'+crypto.randomUUID(),assessmentId:selectedAssessment,surahId:Number(errorSurah),ayahNumber:Number(errorAyah),category:errorKind,repeatCount:Number(repeatCount)||1,correctionPlan:correction||null,studentFeedback:studentFeedback||null,createdAt:new Date().toISOString()};writeDemoLearning({...data,errors:[next,...data.errors]});setErrors(current=>[next,...current]);setCorrection('');setStudentFeedback('');setPrivateNote('');return}await createLearningAssessmentError({assessmentId:selectedAssessment,surahId:Number(errorSurah),ayahNumber:Number(errorAyah),category:errorKind,
   correctionPlan:correction,studentFeedback,repeatCount:Number(repeatCount)||1,privateNote,teacherId:assessment.teacherId});setCorrection('');setStudentFeedback('');setPrivateNote('')})
  if(saved)setErrorSheetOpen(false)
 }
 async function uploadAndSubmit(){
  if(!selectedHomework||!file)return
  await run(async()=>{
   const path=await uploadHomeworkPrivateAttachment({assignmentId:selectedHomework.id,studentId:selectedHomework.studentId,file})
   await submitLearningHomework({assignmentId:selectedHomework.id,text:'',attachmentUrl:'private-storage://'+path,idempotencyKey:crypto.randomUUID()})
   setFile(null);await onChanged()
   const rows=await loadHomeworkPrivateAttachments(selectedHomework.id);setAttachments(rows)
  })
 }
 async function removeAttachment(item:HomeworkPrivateAttachment){
  await run(async()=>{await deleteHomeworkPrivateAttachment(item.id,item.objectPath);if(selectedAssignment)setAttachments(await loadHomeworkPrivateAttachments(selectedAssignment))})
 }
 const selectedPlanRecord=plans.find(item=>item.id===selectedPlan)||null
 const todayKey=academyTimezone?academyDateKey(new Date(),academyTimezone):''
 const canManage=user.role!=='student'
 const canRecordError=user.role==='teacher'
 const exerciseTargetId=user.role==='student'?user.id:(exerciseStudentId||selectedPlanRecord?.studentId||students[0]?.id||'')
 const exerciseSource=errors.filter(item=>assessments.some(assessment=>assessment.id===item.assessmentId&&assessment.studentId===exerciseTargetId)).sort((a,b)=>b.createdAt.localeCompare(a.createdAt))[0]||null
 const existingDailyExercise=visibleHomework.filter(item=>item.studentId===exerciseTargetId&&(item.title.startsWith('تمرين اليوم')||item.title.startsWith('Daily practice'))).sort((a,b)=>b.dueAt.localeCompare(a.dueAt))[0]||null
 function openExerciseApproval(){
  if(!exerciseSource||user.role!=='teacher')return
  const place=ar('السورة','Surah')+' '+exerciseSource.surahId+' · '+ar('الآية','Ayah')+' '+exerciseSource.ayahNumber
  setExerciseTitle(ar('تمرين اليوم: ','Daily practice: ')+place)
  setExerciseInstructions([ar('راجع الموضع المحدد في آخر تقييم.','Review the passage identified in the latest assessment.'),exerciseSource.correctionPlan||ar('أعد تسميع الموضع بتركيز وسجّل ملاحظتك.','Recite the passage carefully and note your progress.'),exerciseSource.repeatCount>1?ar('الخطأ متكرر؛ أعد التدريب ثلاث مرات بهدوء.','This issue has recurred; practise the passage three times calmly.'):null].filter(Boolean).join(' '))
  setExerciseStudentId(exerciseTargetId)
  setExerciseDue('')
  setExerciseSheetOpen(true)
 }
 async function approveDailyExercise(e:FormEvent){
  e.preventDefault()
  if(!exerciseStudentId||!exerciseTitle.trim()||!exerciseDue||user.role!=='teacher')return
  await run(async()=>{
   const timezone=academyTimezone||'UTC'
   if(demo){
    const key='ward-loop1304-learning-v1'
    let store:{homework?:LearningHomework[]}={}
    try{store=JSON.parse(localStorage.getItem(key)||'{}')}catch{store={}}
    const item:LearningHomework={id:crypto.randomUUID(),studentId:exerciseStudentId,teacherId:user.id,title:exerciseTitle.trim(),instructions:exerciseInstructions.trim(),dueAt:academyLocalDateTimeToUtc(exerciseDue,timezone),academyTimezone:timezone,isLate:false,status:'assigned'}
    localStorage.setItem(key,JSON.stringify({...store,homework:[item,...(store.homework||[])]}))
   }else await saveLearningHomework({studentId:exerciseStudentId,teacherId:user.id,title:exerciseTitle,instructions:exerciseInstructions,dueAtLocal:exerciseDue})
   setExerciseSheetOpen(false)
   await onChanged()
  })
 }
 async function saveDefault(e:FormEvent){e.preventDefault();await run(async()=>{const value=defaultAmount.trim()===''?null:Number(defaultAmount);await saveAcademyDailyGoalDefault(value,value===null?null:defaultUnit);setAcademyDefault({amount:value,unit:value===null?null:defaultUnit})})}
 return <div style={{display:'grid',gap:14,minWidth:0}}>
  <header><h2 style={{fontSize:20,margin:0}}>{ar('حلقة التعلّم','Learning loop')}</h2><p style={{color:'var(--muted)',margin:'5px 0 0'}}>{ar('خطة واضحة، أخطاء قابلة للتصحيح، وواجبات محفوظة بأمان.','A clear plan, actionable recitation feedback and safely stored homework.')}</p></header>
  {user.role==='student'&&<StudentLearningInsightsPanel studentId={user.id} plans={plans} days={days} assessments={assessments} errors={errors} academyTimezone={academyTimezone} loadState={learningInsightsLoadState} sourceAvailability={learningInsightsSources} daysLoadState={planDaysLoadState} refreshing={learningInsightsRefreshing} onRetry={() => {setReloadKey(value=>value+1);void refresh()}}/>}
  {problem&&<div role="alert" className="form-error learning-state-error"><WirdMascot variant="error"/><span>{problem}</span><button type="button" style={secondary} disabled={busy} onClick={()=>{setReloadKey(value=>value+1);void refresh()}}>{ar('إعادة المحاولة','Try again')}</button></div>}{notice&&<p role="status" className="quick-success">{notice}</p>}
  <Section title={ar('تمرين اليوم','Daily practice')}>
   {user.role==='student'&&existingDailyExercise?<article style={{display:'grid',gap:7}}><b>{existingDailyExercise.title}</b>{existingDailyExercise.instructions&&<p style={{margin:0}}>{existingDailyExercise.instructions}</p>}<span className="status">{existingDailyExercise.status==='reviewed'?ar('اعتمده المعلم','Teacher approved'):existingDailyExercise.status==='needs_revision'?ar('مطلوب تعديل','Revision requested'):existingDailyExercise.status==='submitted'?ar('تم التسليم','Submitted'):ar('بانتظار إنجازك','Awaiting your practice')}</span><a className="plain-link" href={'#homework-'+existingDailyExercise.id}>{ar('افتح التمرين وسجّل إنجازك','Open the exercise and submit your work')}</a></article>:user.role==='student'?<WirdEmpty title={ar('لا يوجد تمرين اليوم بعد.','No daily practice yet.')} desc={ar('سيظهر التمرين هنا بعد اعتماده وإسناده من المعلم.','A practice task will appear here once your teacher approves and assigns it.')}/>:user.role==='teacher'?<>{exerciseSource?<p style={{margin:0,color:'var(--muted)'}}>{ar('اقتراح مبني على أحدث خطأ مسجل للطالب؛ راجعه وعدّل نصه قبل إسناده.','Suggested from the learner latest recorded recitation error. Review and edit it before assigning.')}</p>:<WirdEmpty title={ar('لا يوجد اقتراح تمرين جاهز الآن.','No practice suggestion yet.')} desc={ar('سجّل التقييم والخطأ أولًا ليظهر اقتراح محدد.','Record an assessment and recitation error to prepare a focused suggestion.')}/>}<Label title={ar('الطالب','Student')}><select style={field} value={exerciseStudentId||exerciseTargetId} onChange={e=>setExerciseStudentId(e.target.value)}><option value="">{ar('اختر الطالب','Choose a student')}</option>{students.map(person=><option key={person.id} value={person.id}>{person.name}</option>)}</select></Label>{exerciseSource&&<><b>{ar('الموضع المقترح','Suggested passage')}: {ar('السورة','Surah')} {exerciseSource.surahId} · {ar('الآية','Ayah')} {exerciseSource.ayahNumber}</b><small>{ar('عدد مرات التكرار','Recorded repetitions')}: {exerciseSource.repeatCount}</small><button type="button" style={secondary} disabled={busy} onClick={openExerciseApproval}>{ar('مراجعة التمرين واعتماده','Review & approve exercise')}</button></>}{exerciseSheetOpen&&createPortal(<details open className="form-disclosure" data-os223-presentation="sheet" onToggle={event=>{if(!event.currentTarget.open)setExerciseSheetOpen(false)}}><summary>{ar('مراجعة التمرين اليومي','Review daily practice')}</summary><form className="assessment-sheet-form" onSubmit={approveDailyExercise} style={{display:'grid',gap:9}}><Label title={ar('عنوان التمرين','Exercise title')}><input style={field} value={exerciseTitle} onChange={e=>setExerciseTitle(e.target.value)} required maxLength={160}/></Label><Label title={ar('تعليمات التمرين','Practice instructions')}><textarea style={field} rows={3} value={exerciseInstructions} onChange={e=>setExerciseInstructions(e.target.value)} required/></Label><Label title={ar('موعد التسليم (بتوقيت الأكاديمية)','Due date (academy timezone)')}><input style={field} type="datetime-local" value={exerciseDue} onChange={e=>setExerciseDue(e.target.value)} required/></Label><button style={primary} disabled={busy||!exerciseStudentId||!exerciseDue}>{ar('اعتماد وإسناد التمرين','Approve & assign practice')}</button></form></details>,document.body)}</>:<WirdEmpty title={ar('لا توجد اقتراحات تمارين بعد.','No practice suggestions yet.')} desc={ar('ستظهر الاقتراحات بعد توفر تقييمات وأخطاء مسجلة.','Suggestions will appear once assessments and recitation errors are available.')}/>}
  </Section>
  <Section title={ar('خطة الحفظ والمراجعة','Memorization & revision plan')}>
   {user.role==='admin'&&<><small className="form-hint">{academyDefault.amount===null?ar('لا يوجد مقدار افتراضي معتمد حاليًا.','No academy default is currently configured.'):ar('المعتمد حاليًا','Current setting')+': '+academyDefault.amount+' '+ar(({ayah:'آية',page:'صفحة',juz:'جزء',minute:'دقيقة'} as const)[academyDefault.unit||'ayah'],({ayah:'Ayah',page:'Page',juz:'Juz',minute:'Minute'} as const)[academyDefault.unit||'ayah'])}</small><details className="form-disclosure" data-os223-presentation="sheet"><summary>{ar('تعديل المقدار الافتراضي للأكاديمية','Edit academy default daily amount')}</summary><form data-os223-force-sheet="true" onSubmit={saveDefault} style={{display:'grid',gap:8,padding:12,border:'1px solid var(--line)',borderRadius:12}}><b>{ar('المقدار الافتراضي للأكاديمية','Academy default daily amount')}</b><div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}><Label title={ar('المقدار (اتركه فارغًا لإلغاء الافتراضي)','Amount (leave blank to unset)')}><input style={field} type='number' min='1' step='1' value={defaultAmount} onChange={e=>setDefaultAmount(e.target.value)}/></Label><Label title={ar('الوحدة','Unit')}><select style={field} value={defaultUnit} onChange={e=>setDefaultUnit(e.target.value as typeof defaultUnit)}><option value='ayah'>{ar('آية','Ayah')}</option><option value='page'>{ar('صفحة','Page')}</option><option value='juz'>{ar('جزء','Juz')}</option><option value='minute'>{ar('دقيقة','Minute')}</option></select></Label></div><button style={secondary} disabled={busy}>{ar('حفظ إعداد الأكاديمية','Save academy setting')}</button></form></details></>}
   {canManage&&<button type="button" style={secondary} onClick={()=>setPlanSheetOpen(true)}>{ar('إنشاء خطة لطالب','Create a student plan')}</button>}
   {canManage&&planSheetOpen&&createPortal(<details open className="form-disclosure" data-os223-presentation={user.role==='admin'?'page':'sheet'} onToggle={event=>{if(!event.currentTarget.open)setPlanSheetOpen(false)}}><summary>{ar('إنشاء خطة لطالب','Create a student plan')}</summary><form className="assessment-sheet-form" onSubmit={createPlan} style={{display:'grid',gap:10}}>
    <Label title={ar('الطالب','Student')}><select style={field} value={studentId} onChange={e=>setStudentId(e.target.value)} required><option value="">{ar('اختر الطالب','Choose a student')}</option>{students.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></Label>
    {user.role==='admin'&&<Label title={ar('المعلم المسؤول','Assigned teacher')}><select style={field} value={teacherId} onChange={e=>setTeacherId(e.target.value)} required><option value="">{ar('اختر المعلم','Choose a teacher')}</option>{teachers.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></Label>}
    <Label title={ar('المسار','Learning path')}><select style={field} value={path} onChange={e=>setPath(e.target.value as typeof path)}><option value="memorization">{ar('حفظ','Memorization')}</option><option value="revision">{ar('مراجعة','Revision')}</option><option value="recitation">{ar('تسميع','Recitation')}</option></select></Label>
    <div style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) minmax(0,1fr)',gap:8}}><Label title={ar('المقدار اليومي','Daily amount')}><input style={field} type="number" min="0.5" step="0.5" value={amount} onChange={e=>setAmount(e.target.value)} required/></Label><Label title={ar('الوحدة','Unit')}><select style={field} value={unit} onChange={e=>setUnit(e.target.value as typeof unit)}><option value="ayah">{ar('آية','Ayah')}</option><option value="page">{ar('صفحة','Page')}</option><option value="juz">{ar('جزء','Juz')}</option><option value="minute">{ar('دقيقة','Minute')}</option></select></Label></div>
    {!academyTimezone&&<small role="status" style={{color:'var(--muted)'}}>{ar('جارٍ تحميل توقيت الأكاديمية لتحديد بداية الخطة.','Waiting for the academy timezone to set the plan start date.')}</small>}
    <Label title={ar('بداية الخطة','Plan start')}><input style={field} type="date" value={startsOn} onChange={e=>{setStartDateTouched(true);setStartsOn(e.target.value)}} required/></Label>
    <button style={primary} disabled={busy||!academyTimezone||!startsOn}>{ar('حفظ الخطة وجدولة أسبوع','Save plan & schedule a week')}</button>
   </form></details>,document.body)}
   {plans.length>0&&<Label title={ar('الخطة المعروضة','Selected plan')}><select style={field} value={selectedPlan} onChange={e=>setSelectedPlan(e.target.value)}>{plans.map(p=><option key={p.id} value={p.id}>{(people.find(x=>x.id===p.studentId)?.name||p.studentId)+' · '+ar(p.learningPath==='memorization'?'حفظ':p.learningPath==='revision'?'مراجعة':'تسميع',p.learningPath)+' · '+p.dailyTargetAmount+' '+p.dailyTargetUnit}</option>)}</select></Label>}
   {days.map(day=><article key={day.id} style={{display:'grid',gap:7,padding:'10px 0',borderTop:'1px solid var(--line)'}}>
    <div style={{display:'flex',justifyContent:'space-between',gap:8,flexWrap:'wrap'}}><b>{day.planDate===todayKey?ar('ورد اليوم','Today’s Wird')+' · ':''}{day.planDate}</b><span style={{fontSize:12,color:'var(--muted)'}}>{day.status==='completed'?ar('مكتمل','Completed'):day.status==='rescheduled'?ar('أعيدت جدولته','Rescheduled'):ar('مخطط','Planned')}</span></div>
    <small>{ar('المخطط','Planned')}: {day.plannedAmount} · {ar('المنجز','Completed')}: {day.completedAmount}</small>
    {canManage&&<div style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) minmax(0,1fr)',gap:8}}><Label title={ar('الإنجاز الفعلي','Actual progress')}><input style={field} type="number" min="0" step="0.5" value={completed[day.id]??String(day.completedAmount)} onChange={e=>setCompleted(s=>({...s,[day.id]:e.target.value}))}/></Label><Label title={ar('إعادة الجدولة إلى (اختياري)','Reschedule to (optional)')}><input style={field} type="date" min={addAcademyCalendarDays(day.planDate,1)} value={reschedule[day.id]||''} onChange={e=>setReschedule(s=>({...s,[day.id]:e.target.value}))}/></Label></div>}
    {canManage&&<div style={{display:'grid',gap:8}}>
     <Label title={ar('الحصة المرتبطة (اختياري)','Linked lesson (optional)')}><select style={field} value={dayLinks[day.id]?.sessionId??day.sessionId??''} onChange={e=>setDayLinks(s=>({...s,[day.id]:{sessionId:e.target.value,assessmentId:''}}))}><option value=''>{ar('بدون حصة مرتبطة','No linked lesson')}</option>{sessionOptions.filter(item=>item.studentId===selectedPlanRecord?.studentId).map(item=><option key={item.id} value={item.id}>{item.title} · {academyDateTimeLabel(item.startsAt,academyTimezone)}</option>)}</select></Label>
     <Label title={ar('التقييم المرتبط (اختياري)','Linked assessment (optional)')}><select style={field} value={dayLinks[day.id]?.assessmentId??day.assessmentId??''} onChange={e=>setDayLinks(s=>({...s,[day.id]:{sessionId:s[day.id]?.sessionId??day.sessionId??'',assessmentId:e.target.value}}))}><option value=''>{ar('بدون تقييم مرتبط','No linked assessment')}</option>{assessments.filter(item=>item.studentId===selectedPlanRecord?.studentId).map(item=><option key={item.id} value={item.id}>{academyDateTimeLabel(item.createdAt,academyTimezone)} · {item.overallScore===null?ar('غير مُقيّم','Not scored'):item.overallScore+'/5'}</option>)}</select></Label>
    </div>}
    {day.sessionId&&<small style={{color:'var(--muted)'}}>{ar('الحصة المرتبطة','Linked lesson')}: {sessions.find(item=>item.id===day.sessionId)?.title||ar('حصة مسجلة','Recorded lesson')}</small>}
    {day.assessmentId&&<small style={{color:'var(--muted)'}}>{ar('التقييم المرتبط','Linked assessment')}: {(()=>{const item=assessments.find(value=>value.id===day.assessmentId);return !item?ar('تقييم مسجل','Recorded assessment'):item.overallScore===null?ar('بانتظار التقييم','Awaiting score'):item.overallScore+'/5'})()}</small>}
    {canManage&&<button style={secondary} disabled={busy} onClick={()=>void saveDay(day)}>{ar('حفظ التقدم','Save progress')}</button>}
   </article>)}
   {!plans.length&&<WirdEmpty title={ar('لا توجد خطة مسجلة بعد.','No learning plan has been created yet.')} desc={ar('ستظهر الخطة هنا بعد اعتمادها وإسنادها للطالب.','A plan will appear here once it is approved and assigned to the learner.')}/>}
  </Section>
  <Section title={ar('سجل أخطاء التسميع','Recitation error ledger')}>
   {canRecordError&&<button type="button" style={secondary} onClick={()=>setErrorSheetOpen(true)}>{ar('تسجيل خطأ جديد','Record a recitation error')}</button>}
   {canRecordError&&errorSheetOpen&&createPortal(<details open className="form-disclosure" data-os223-presentation="sheet" onToggle={event=>{if(!event.currentTarget.open)setErrorSheetOpen(false)}}><summary>{ar('تسجيل خطأ جديد','Record a recitation error')}</summary><form className="assessment-sheet-form" onSubmit={createError} style={{display:'grid',gap:9}}>
    <Label title={ar('التقييم المرتبط','Related assessment')}><select style={field} value={selectedAssessment} onChange={e=>setSelectedAssessment(e.target.value)} required><option value="">{ar('اختر تقييمًا','Choose an assessment')}</option>{assessments.filter(a=>user.role==='admin'||user.role==='teacher'?user.role==='admin'||assignedStudentIds.includes(a.studentId):a.studentId===user.id).map(a=><option key={a.id} value={a.id}>{people.find(p=>p.id===a.studentId)?.name||a.studentId} · {academyDateTimeLabel(a.createdAt,academyTimezone)}</option>)}</select></Label>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}><Label title={ar('رقم السورة','Surah number')}><input style={field} type="number" min="1" max="114" value={errorSurah} onChange={e=>setErrorSurah(e.target.value)} required/></Label><Label title={ar('رقم الآية','Ayah number')}><input style={field} type="number" min="1" value={errorAyah} onChange={e=>setErrorAyah(e.target.value)} required/></Label></div>
    <Label title={ar('نوع الخطأ','Error type')}><select style={field} value={errorKind} onChange={e=>setErrorKind(e.target.value as typeof errorKind)}><option value="forgetting">{ar('نسيان','Forgetting')}</option><option value="tajweed">{ar('تجويد','Tajweed')}</option><option value="articulation">{ar('مخرج','Articulation')}</option><option value="pause">{ar('وقف','Stopping')}</option><option value="other">{ar('أخرى','Other')}</option></select></Label>
    <Label title={ar('عدد مرات التكرار','Repeat count')}><input style={field} type="number" min="1" step="1" value={repeatCount} onChange={e=>setRepeatCount(e.target.value)}/></Label>
    <Label title={ar('خطة التصحيح','Correction plan')}><textarea style={field} rows={2} value={correction} onChange={e=>setCorrection(e.target.value)}/></Label>
    <Label title={ar('ملاحظة تظهر للطالب','Student-visible feedback')}><textarea style={field} rows={2} value={studentFeedback} onChange={e=>setStudentFeedback(e.target.value)}/></Label>
    <Label title={ar('ملاحظة خاصة بالمعلم (لا يراها الطالب)','Private teacher note (not visible to student)')}><textarea style={field} rows={2} value={privateNote} onChange={e=>setPrivateNote(e.target.value)}/></Label>
    <button style={primary} disabled={busy}>{ar('حفظ الخطأ','Save error')}</button>
   </form></details>,document.body)}
   {user.role==='admin'&&<div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{Object.entries(errors.reduce<Record<string,number>>((acc,item)=>{if(item.repeatCount>1)acc[item.category]=(acc[item.category]||0)+1;return acc},{})).map(([kind,count])=><span key={kind} className='status'>{errorLabel(kind)} · {count}</span>)}</div>}
   {errors.map(item=><article key={item.id} style={{borderTop:'1px solid var(--line)',paddingTop:10,display:'grid',gap:5}}><b>{ar('السورة','Surah')} {item.surahId} · {ar('الآية','Ayah')} {item.ayahNumber} · {errorLabel(item.category)}</b><small>{ar('تكرار','Repeated')}: {item.repeatCount} · {academyDateTimeLabel(item.createdAt,academyTimezone)}</small>{item.correctionPlan&&<p style={{margin:0}}>{ar('خطة التصحيح','Correction')}: {item.correctionPlan}</p>}{item.studentFeedback&&<p style={{margin:0}}>{item.studentFeedback}</p>}</article>)}
   {!errors.length&&<WirdEmpty title={ar('لا توجد أخطاء مسجلة في نطاق حسابك.','No recitation errors are recorded in your account scope.')} desc={ar('ستظهر الأخطاء هنا بعد تسجيلها في تقييم التسميع.','Errors will appear here after they are recorded in a recitation assessment.')}/>}
   <small style={{color:'var(--muted)'}}>{ar('تحديد الكلمة غير متاح حتى اعتماد كوربس موثوق؛ الملاحظات الخاصة منفصلة عن بيانات الطالب.','Word-level references stay disabled until a verified corpus is approved; private notes are stored separately.')}</small>
  </Section>
  <Section title={ar('إنجاز الحلقة','Halaqa progress')}>
   <p style={{margin:0,color:'var(--muted)'}}>{ar('الحضور والتقييمات والأوراد وأخطاء التسميع من السجلات المحفوظة. الطالب يرى إنجازه وحده.','Attendance, assessments, daily Wird and recitation errors from persisted records. Students see only their own progress.')}</p>
   {progress.length?<div style={{display:'grid',gap:10}}>{progress.map(row=><article key={row.halaqaId+'-'+row.studentId} style={{borderTop:'1px solid var(--line)',paddingTop:10,display:'grid',gap:6}}>
    <b>{user.role==='student'?ar('إنجازي','My progress'):(people.find(p=>p.id===row.studentId)?.name||ar('طالب','Student'))+' · '+row.halaqaName}</b>
    <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:8}}>
     <span>{ar('الحضور','Attendance')}: {row.attendancePresent}/{row.attendanceTotal}</span>
     <span>{ar('التقييمات','Assessments')}: {row.assessmentCount}</span>
     <span>{ar('الأوراد المكتملة','Completed Wird')}: {row.completedWirdDays}/{row.plannedWirdDays}</span>
     <span>{ar('أخطاء التسميع','Recitation errors')}: {row.errorCount}</span>
    </div>
   </article>)}</div>:<WirdEmpty title={ar('لا توجد بيانات إنجاز مسجلة بعد.','No progress records are available yet.')} desc={ar('سيظهر إنجاز الحلقة بعد توفر سجلات الحضور والتقييم والأوراد.','Halaqa progress will appear once attendance, assessment and daily Wird records are available.')}/>}
  </Section>
  <Section title={ar('المصحف الداخلي ومزامنة الموضع','Licensed Mushaf & reading position')}>
   <p style={{margin:0,color:'var(--muted)'}}>{ar('المزامنة تعرض موضع السورة والآية فقط؛ لا نص قرآني ولا كلمات تجريبية قبل اعتماد المصدر والترخيص والرواية.','Sync shows surah and ayah coordinates only; no Quran text or placeholder words before source, license and riwayah approval.')}</p>
   <Label title={ar('الحصة','Lesson')}><select style={field} value={selectedSession} onChange={e=>setSelectedSession(e.target.value)}><option value=''>{ar('اختر حصة نشطة أو مجدولة','Choose an active or scheduled lesson')}</option>{sessions.map(item=><option key={item.id} value={item.id}>{item.title} · {academyDateTimeLabel(item.startsAt,academyTimezone)}</option>)}</select></Label>
   {selectedSession&&<><div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}><span className='status'>{connection==='SUBSCRIBED'?ar('المزامنة متصلة','Live sync connected'):connection==='CONNECTING'?ar('جارٍ الاتصال','Connecting'):ar('المزامنة غير متاحة لحظيًا','Live sync unavailable')}</span><span style={{fontSize:12,color:'var(--muted)'}}>{checkpoint?ar('تمت استعادة آخر موضع محفوظ','Last saved position restored'):ar('لا يوجد موضع محفوظ بعد','No saved position yet')}</span></div>
    {user.role==='teacher'&&sessions.find(item=>item.id===selectedSession)?.status==='active'&&<div style={{display:'grid',gap:8}}><div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}><Label title={ar('رقم السورة','Surah number')}><input style={field} type='number' min='1' max='114' value={positionSurah} onChange={e=>setPositionSurah(e.target.value)}/></Label><Label title={ar('رقم الآية','Ayah number')}><input style={field} type='number' min='1' max='300' value={positionAyah} onChange={e=>setPositionAyah(e.target.value)}/></Label></div><button type='button' style={primary} disabled={busy||!checkpointLoaded} onClick={()=>void run(async()=>{const session=sessions.find(item=>item.id===selectedSession)!;const seq=Math.max(checkpoint?.sequence||0,livePosition?.sequence||0)+1;const payload:AcademyQuranPosition={sessionId:selectedSession,wordId:'ayah:'+positionSurah+':'+positionAyah,surahId:Number(positionSurah),ayahNumber:Number(positionAyah),sequence:seq,sentAt:new Date().toISOString(),isVisible:positionVisible};await saveMushafPositionCheckpoint({sessionId:selectedSession,teacherId:session.teacherId,surahId:payload.surahId,ayahNumber:payload.ayahNumber,sequence:seq,isVisible:positionVisible});setCheckpoint({sessionId:selectedSession,teacherId:session.teacherId,surahId:payload.surahId,ayahNumber:payload.ayahNumber,sequence:seq,isVisible:positionVisible,updatedAt:new Date().toISOString()});try{await broadcastAcademyQuranPosition(payload);setConnection('SUBSCRIBED')}catch{setConnection('UNAVAILABLE');setNotice(ar('تم حفظ الموضع؛ سيُستأنف البث عند عودة الاتصال.','Position saved; live broadcast will resume when connection returns.'))}})}>{ar('حفظ ومزامنة الموضع','Save & sync position')}</button><button type='button' style={secondary} disabled={busy||!checkpointLoaded} onClick={()=>setPositionVisible(v=>!v)}>{positionVisible?ar('إخفاء الموضع عن الطالب','Hide position from student'):ar('كشف الموضع للطالب','Reveal position to student')}</button></div>}
    {user.role==='student'&&<div role='status' style={{padding:12,borderRadius:12,background:'var(--surface,transparent)'}}>{(livePosition?.isVisible??checkpoint?.isVisible??true)?ar('موضع المعلم الحالي','Teacher’s current position')+': '+ar('السورة','Surah')+' '+(livePosition?.surahId??checkpoint?.surahId??'—')+' · '+ar('الآية','Ayah')+' '+(livePosition?.ayahNumber??checkpoint?.ayahNumber??'—'):ar('أخفى المعلم موضع القراءة مؤقتًا.','The teacher temporarily hid the reading position.')}</div>}
   </>}
   {!sessions.length&&<WirdEmpty title={ar('لا توجد حصص متاحة للمزامنة.','No lessons are available for sync.')} desc={ar('ستظهر الحصص هنا عند إتاحتها في نطاق حسابك.','Lessons will appear here when they become available in your account scope.')}/>}
   <small style={{color:'var(--muted)'}}>{ar('عند انقطاع الاتصال يُستعاد آخر موضع محفوظ عند إعادة الاتصال. مصدر النص والرواية ما زالا قرار مالك.','After a disconnect, the last saved position is restored on reconnect. Text source and riwayah remain owner decisions.')}</small>
  </Section>
  <Section title={ar('التسميع الصوتي المساعد','Assisted audio recitation')}>
   <p style={{margin:0}}>{ar('المسار المتاح الآن: مراجعة المعلم اليدوية والتقييم الحالي. لا يُرفع صوت الطالب إلى أي مزود، ولا توجد درجة تلقائية.','Available path: existing manual teacher review. Student audio is not sent to any provider and no automatic score is produced.')}</p>
   <small style={{color:'var(--muted)'}}>{ar('اختيار المزود والتكلفة والموافقة والاحتفاظ بالبيانات قرارات مالك موثقة في سجل WIRD-051.','Provider, cost, consent and retention decisions are recorded as owner gates in WIRD-051.')}</small>
  </Section>
  <Section title={ar('مرفقات الواجبات','Homework attachments')}>
   <Label title={ar('اختر واجبًا','Choose an assignment')}><select style={field} value={selectedAssignment} onChange={e=>setSelectedAssignment(e.target.value)}><option value="">{ar('اختر واجبًا','Choose an assignment')}</option>{visibleHomework.map(item=><option key={item.id} value={item.id}>{item.title} · {people.find(p=>p.id===item.studentId)?.name||item.studentId}</option>)}</select></Label>
   {selectedHomework&&<><small>{ar('المرفقات خاصة بالطالب والواجب. الأنواع: صوت وصورة وPDF وDOCX. الحد الأقصى 10 ميجابايت للملف.','Attachments are private to the student and assignment. Audio, image, PDF and DOCX. 10 MB maximum per file.')}</small>
    {attachments.map(item=><article key={item.id} style={{display:'flex',gap:8,alignItems:'center',justifyContent:'space-between',borderTop:'1px solid var(--line)',paddingTop:8,minWidth:0}}><div style={{minWidth:0,overflowWrap:'anywhere'}}><a href={item.signedUrl} target="_blank" rel="noreferrer">{item.fileName}</a><small style={{display:'block',color:'var(--muted)'}}>{sizeLabel(item.byteSize)}</small>{item.mimeType.startsWith('audio/')&&<audio controls preload="none" src={item.signedUrl} style={{width:'100%',maxWidth:240}}/>}{item.mimeType.startsWith('image/')&&<img src={item.signedUrl} alt={item.fileName} style={{display:'block',maxWidth:150,maxHeight:120,objectFit:'contain',marginTop:6}}/>}</div>{user.role==='student'&&item.studentId===user.id&&<button type="button" style={secondary} disabled={busy} onClick={()=>void removeAttachment(item)}>{ar('حذف','Delete')}</button>}</article>)}
    {user.role==='student'&&selectedHomework.studentId===user.id&&['assigned','overdue','needs_revision'].includes(selectedHomework.status)&&<div style={{display:'grid',gap:8,borderTop:'1px solid var(--line)',paddingTop:10}}><Label title={ar('إضافة ملف','Add a file')}><input type="file" accept="audio/mpeg,audio/mp4,audio/wav,audio/webm,image/jpeg,image/png,image/webp,application/pdf,.docx" onChange={e=>setFile(e.target.files?.[0]||null)}/></Label><button type="button" style={primary} disabled={busy||!file} onClick={()=>void uploadAndSubmit()}>{ar('رفع المرفق وتسليم الواجب','Upload attachment & submit')}</button></div>}
   </>}
   {!selectedHomework&&<p style={{margin:0,color:'var(--muted)'}}>{ar('اختر واجبًا لعرض مرفقاته أو رفع ملف.','Choose an assignment to view or upload attachments.')}</p>}
  </Section>
 </div>
}
