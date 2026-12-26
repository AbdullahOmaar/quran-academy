import { useState, useEffect, useRef, useCallback, lazy, Suspense, type ReactNode, type FormEvent, type ChangeEvent, type Dispatch, type SetStateAction } from 'react'
import { createPortal } from 'react-dom'
import { WirdMushafLoader, WirdMushafMark } from './WirdMushafMark'
import { WirdMascot } from './WirdMascotSlot'
import WirdRoleHero from './WirdRoleHero'
import WirdEmpty from './WirdEmpty'
const ScheduleWaitingState=lazy(()=>import('./ScheduleWaitingState'))
const ProfileAcademicPanel=lazy(()=>import('./components/ProfileAcademicPanel'))
import AdminChatPreviewMessages from './components/AdminChatPreviewMessages'
import ReleaseHealth from './components/ReleaseHealth'
import LanguagePicker from './components/LanguagePicker'
import InternalBrand from './components/InternalBrand'
import NotificationPopover from './components/NotificationPopover'
import { useStoredState } from './lib/persisted-state'
import type { StudentLearningInsights } from './lib/student-learning-insights'
import type { LearningHomework } from './lib/sync'
import { loadLearningHomework } from './lib/sync-learning'
import { academyRoleLabel, decodeChatMessage, defaultAvatarFor, defaultAvatars, demoUsers, seedDate, seedTimestamp, personReferenceMatches, roleHomes, roleNames, roleNamesEn, sessionStudentPeople, uniquePersonId, type AcademyCertificate, type AcademyGroup, type AcademyInvoice, type AcademyNotification, type AcademyPerson, type AttendanceRecord, type PostponementRequest, type Role, type SessionRecord, type TeacherAssessment, type TeacherReview, type User, type WirdEntry } from './lib/academy-model'
import { signInAcademy, signOutAcademy, clearAcademySessionForLocalDemo, SyncIndicator, isAcademyAuthConfigured, isAcademyDemoMode, restoreAcademySession, loadAcademyUsername, updateAcademyUsername, recordPublicHomeEvent, loadAcademyWorkspaceSnapshot, loadLearningAssessments, loadLearningAssessmentErrors, loadAcademyProfileSocial, createAcademyProfilePost, saveAcademyProfileIntroVideo, addAcademyProfilePlaylistVideo, deleteAcademyProfileVideo, createAcademyMember, enqueueAcademyOperation, waitForAcademyOperation, loadAccountMedia, uploadAccountMedia, loadAcademyFinance, createAcademyInvoice, submitAcademyPaymentProof, reviewAcademyPaymentProof, loadAcademyReports, loadAcademyNotifications,  sendAcademyNotification, markAcademyNotificationRead, loadAcademyProfileModeration, reviewAcademyProfileContent, reviewAcademyTeacherReview, requestAcademyPasswordReset, getAcademyRecoverySession, updateAcademyPassword, loadAcademyChatMessages, sendAcademyChatMessage, subscribeAcademyChatMessages, enqueueAcademySessionReminder, submitAcademyTeacherReview, verifyAcademySessionMeetingJoin, academyLocalDateTimeToUtc } from './lib/sync'
import { loadAcademyTeacherAvailability, saveAcademyTeacherAvailability } from './lib/teacher-availability'
import { subscribeWorkspaceRefresh } from './lib/workspace-refresh'
import { createAcademyPostponementRequest, decideAcademyPostponementRequest, loadAcademyPostponements } from './lib/sync-postponements'
import { Link, Navigate, Outlet, Route, Routes, useNavigate, useSearchParams, useLocation, useOutletContext } from 'react-router-dom'
import { readLanguage, translate, type Language } from './i18n'
import { isValidMeetingUrl, meetingProviderName, academyDateTimeEpoch, sessionStartEpoch, getUpcomingSessions, academyTodayKey, dedupePostponementRequests, friendlyUiError, meetingJoinLabel, meetingStateLabel, canJoinSession, sessionModeLabel, safeSessionText, safeSessionTime, safeSessionDay, isUnapprovedDemoSessionTitle, canStartSession, canFinishSession, canMarkAttendance, hasScheduleConflict, weekDays, type MeetingVerificationState } from './lib/session-utils'
const LiveMushafPanel = lazy(() => import('./LiveMushafPanel'))
const W=lazy(()=>import('./W'))
const LearningModulesPage = lazy(() => import('./LearningModulesPage'))
const StudentLessonPrepCard = lazy(() => import('./StudentLessonPrepCard'))
const SessionRecitationErrorForm = lazy(() => import('./SessionRecitationErrorForm'))
const PlansAdmin = lazy(() => import('./PlansAdmin'))
const PlacementRequestsAdmin = lazy(() => import('./PlacementRequestsAdmin'))
const HomeFunnelAdmin = lazy(() => import('./HomeFunnelAdmin'))
const AdminOperationsCenter = lazy(() => import('./AdminOperationsCenter'))
const PublicFaq = lazy(() => import('./PublicSiteSections').then(module => ({ default: module.PublicFaq })))
const PublicInquirySection = lazy(() => import('./PublicSiteSections').then(module => ({ default: module.PublicInquirySection })))
const PublicPlans = lazy(() => import('./PublicSiteSections').then(module => ({ default: module.PublicPlans })))
import { dateKey, formatLocaleDigits, formatIntlNumber, formatPendingCount, formatScoreDigits, personInitial, normalizeVerseRange, normalizeJournalText, formatTime, journalDateLabel } from './lib/formatters'
import { academyDateKey, academyDateLabel, academyDateTimeLabel } from './lib/timezone'
import { countUnreadNotifications, filterNotificationsForAccount } from './lib/notification-badge'
import { roleNavigation, resolveRoleNavigationLabel, type RoleNavigationIcon, type RoleNavigationItem } from './lib/role-navigation'


import {
  BookOpen, ArrowLeft, CalendarDays, Check, CheckCircle2, Search,
  Clock3, GraduationCap, LogOut, MessageCircle, Plus, ShieldCheck,
  Star, Users, X, Bell, BookMarked, ClipboardList, UserRound, Send, CircleAlert, ClipboardCheck,
  CalendarClock, LayoutDashboard, UserPlus, Eye, MoreHorizontal, Camera, Play, Save, Video, CreditCard, Award, Printer, FileDown, BellRing, Languages, Moon, Sun, RefreshCw
} from 'lucide-react'

const roleNavigationIcons:Record<RoleNavigationIcon,typeof LayoutDashboard>={
 dashboard:LayoutDashboard,calendar:CalendarDays,classes:BookOpen,journal:BookMarked,evaluations:Star,
 payments:CreditCard,certificates:Award,chat:MessageCircle,learning:ClipboardList,students:Users,
 studentEvaluations:ClipboardCheck,postponements:CalendarClock,reviews:Star,plans:CreditCard,
 placement:ClipboardCheck,homeMetrics:FileDown,groups:Users,sessions:CalendarClock,records:ClipboardList,
 notifications:BellRing,reports:FileDown
}

type ProfileSocialPost={id:string;body:string;createdAt:string;isPublished?:boolean}
type ProfileSocialVideo={id:string;title:string;url:string;isPublished?:boolean}
type ProfileSocialData={introVideoUrl:string;introVideoIsPublished?:boolean;playlist:ProfileSocialVideo[];posts:ProfileSocialPost[]}
type ProfileAcademicData={sessions?:SessionRecord[];attendance?:AttendanceRecord[];assessments?:TeacherAssessment[];teacherReviews?:TeacherReview[];certificates?:AcademyCertificate[];people?:AcademyPerson[]}

function youtubeEmbedUrl(value:string){try{const url=new URL(value);if(url.protocol!=='https:')return '';let id='';if(url.hostname==='youtu.be')id=url.pathname.split('/').filter(Boolean)[0]||'';else if(['youtube.com','www.youtube.com','m.youtube.com','www.youtube-nocookie.com'].includes(url.hostname)){if(url.pathname==='/watch')id=url.searchParams.get('v')||'';else if(url.pathname.startsWith('/embed/'))id=url.pathname.split('/')[2]||''}return /^[A-Za-z0-9_-]{11}$/.test(id)?'https://www.youtube-nocookie.com/embed/'+id:''}catch{return ''}}
function uiText(ar:string,en:string){return readLanguage()==='en'?en:ar}
const safeClassTitle=(t?:string)=>safeSessionText(t,uiText('حصة بدون عنوان','Untitled class'));
function displayAccountName(user:User){return readLanguage()==='en'&&user.role==='admin'&&user.name==='مدير الأكاديمية'?'Academy Admin':user.name}

function isLocalDemoUser(user:User|null|undefined):boolean{return Boolean(user&&!user.authUserId&&typeof user.email==='string'&&user.email.toLowerCase().endsWith('@ward.demo' )&&['student','teacher','admin'].includes(user.role))}

function useAcademyLanguage(){
 const [language,setLocalLanguage]=useState<Language>(readLanguage)
 const t=(key:Parameters<typeof translate>[1])=>translate(language,key)
 const setLanguage=useCallback((next:Language|((current:Language)=>Language))=>{
  const current=readLanguage()
  const resolved=typeof next==='function'?next(current):next
  try{localStorage.setItem('ward-language-v1',resolved)}catch{}
  const direction=resolved==='ar'?'rtl':'ltr'
  document.documentElement.lang=resolved;document.documentElement.dir=direction;document.documentElement.dataset.language=resolved
  document.body.lang=resolved;document.body.dir=direction;document.body.dataset.language=resolved
  setLocalLanguage(resolved)
  window.dispatchEvent(new Event('ward-language-updated'))
 },[])
 useEffect(()=>{
  const sync=()=>setLocalLanguage(readLanguage())
  window.addEventListener('ward-language-updated',sync)
  const direction=language==='ar'?'rtl':'ltr'
  document.documentElement.lang=language;document.documentElement.dir=direction;document.documentElement.dataset.language=language
  document.body.lang=language;document.body.dir=direction;document.body.dataset.language=language
  try{localStorage.setItem('ward-language-v1',language)}catch{}
  return()=>window.removeEventListener('ward-language-updated',sync)
 },[language])
 return {language,setLanguage,t}
}

function NumericValue({children,className=''}:{children:ReactNode;className?:string}){return <bdi dir="ltr" className={`numeric-ltr ${className}`}>{children}</bdi>}

function ScoreValue({value}:{value:number|string}){return <bdi dir="ltr" data-digit-locale="western" className="score-value">{formatScoreDigits(value)}/5</bdi>}
function DateValue({value}:{value:string}){return <bdi dir="ltr" className="date-value">{journalDateLabel(value,readLanguage())}</bdi>}



function normalizeArabicDigitsInTree(root:ParentNode){const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node:Node|null;const arabic=document.documentElement.lang!=='en';while((node=walker.nextNode())){const parent=node.parentElement;if(!parent||parent.closest('input,textarea,select,script,style,code,pre,[contenteditable="true"],.demo-password,[data-digit-locale="western"]'))continue;const current=node.nodeValue||'';const localized=arabic?current.replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[Number(d)]):current.replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));if(localized!==current)node.nodeValue=localized;}}


function encodeChatMessage(role:'student'|'teacher',sender:string,text:string,readAt:string|null=null,id?:string){const stableId=id||'local-'+crypto.randomUUID();return '[[chat:v2|'+role+'|'+encodeURIComponent(sender)+'|'+(readAt?'read':'unread')+'|'+stableId+']]'+text}
function sessionStatusLabel(status:SessionRecord['status']){const labels=readLanguage()==='en'?{planned:'Scheduled',active:'In progress',completed:'Completed',cancelled:'Cancelled'}:{planned:'مجدولة',active:'جارية',completed:'مكتملة',cancelled:'ملغاة'};return labels[status]??labels.cancelled}
function sessionDateLabel(date:string){return new Date(date+'T12:00:00').toLocaleDateString(readLanguage()==='en'?'en-US':'ar-EG',{day:'numeric',month:'long'})}
function weekDayLabel(day:string){const labels:Record<string,string>={'الأحد':'Sunday','الإثنين':'Monday','الاثنين':'Monday','الثلاثاء':'Tuesday','الأربعاء':'Wednesday','الاربعاء':'Wednesday','الخميس':'Thursday','الجمعة':'Friday','السبت':'Saturday'};return labels[day]||day}


function Brand(){return <Link to="/" className="brand"><span className="brand-symbol"><BookOpen size={25}/><i/></span><span><b>وِرد</b><small>أكاديمي</small></span></Link>}
function Button({children,onClick,kind='primary',type='button',disabled=false}:{children:ReactNode;onClick?:()=>void;kind?:'primary'|'light'|'outline'|'danger';type?:'button'|'submit';disabled?:boolean}){return <button type={type} disabled={disabled} onClick={onClick} className={`btn ${kind}`}>{children}</button>}
function PublicHeader(){const {language,setLanguage}=useAcademyLanguage();const label=language==='ar'?'Switch language to English':'تغيير اللغة إلى العربية';return <header className="public-header wrap"><Brand/><div className="public-header-actions"><button type="button" className="public-language-toggle" onClick={()=>setLanguage(language==='ar'?'en':'ar')} aria-label={label} title={label}><Languages size={18} aria-hidden="true"/></button></div></header>}
function Footer(){const {t}=useAcademyLanguage();return <footer className="footer"><div className="wrap foot-inner"><Brand/><p>{t('public.footer')}</p><span>© 2026 وِرد أكاديمي</span></div></footer>}


function HomePage(){const {language,t}=useAcademyLanguage();useEffect(()=>{void recordPublicHomeEvent('home_view')},[]);return <div className="public-page" dir={language==='ar'?'rtl':'ltr'}><PublicHeader/><main>
  <section className="landing-hero">
    <div className="hero-pattern"/>
    <div className="wrap landing-grid">
      <div className="landing-copy"><span className="eyebrow">{t('public.homeEyebrow')}</span>
        <h1>{language==='ar'?<>رحلتك مع القرآن<br/><em>تبدأ بوِرد</em></>:<>{'Your Quran journey'}<br/><em>{'starts with Wird'}</em></>}</h1>
        <p>{t('public.homeDescription')}</p>
        <Link className="btn primary hero-cta" to="/login" onClick={()=>void recordPublicHomeEvent('login_cta')}>{t('public.enterAcademy')} <ArrowLeft size={18}/></Link>
        <div className="landing-assurance"><ShieldCheck size={17}/><span>{t('public.trust')}</span></div>
      </div>
      <div className="landing-art">
        <div className="art-frame"><div className="art-glow"/><div className="quran-stand"><BookOpen size={105} strokeWidth={1}/></div><div className="art-verse">وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا</div><span className="art-deco deco-a">۞</span><span className="art-deco deco-b">✧</span></div>
        <div className="art-note"><span><BookMarked size={21}/></span><div><b>{t('public.artTitle')}</b><small>{t('public.artSubtitle')}</small></div></div>
      </div>
    </div>
  </section>
  <PublicServices/>
  <PublicPlans/>
  <PublicInquirySection/>
  <PublicFaq/>
</main><Footer/></div>}

function PublicServices(){return <section className="landing-bottom public-services-section"><div className="wrap"><div className="public-plans-heading"><span className="eyebrow">{uiText('خدمات الأكاديمية','Academy services')}</span><h2>{uiText('أربع خدمات لمسارات تعلّم واضحة','Four services for clear learning paths')}</h2></div><div className="landing-points public-service-grid">
 <article><span><BookOpen/></span><b>{uiText('تحفيظ القرآن الكريم','Quran memorization')}</b><small>{uiText('حفظ ومراجعة وتثبيت الورد خطوة بخطوة.','Memorization, revision and steady progress.')}</small></article>
 <article><span><GraduationCap/></span><b>{uiText('أحكام التجويد ومخارج الحروف','Tajweed and articulation')}</b><small>{uiText('تصحيح التلاوة وتعلّم الأحكام ومخارج الحروف.','Improve recitation, Tajweed rules and articulation.')}</small></article>
 <article><span><BookMarked/></span><b>{uiText('نور البيان','Noor Al-Bayan')}</b><small>{uiText('تأسيس القراءة العربية بالتدرّج والتمرين.','Build Arabic reading foundations step by step.')}</small></article>
 <article><span><Languages/></span><b>{uiText('العربية لغير الناطقين بها','Arabic for non-native speakers')}</b><small>{uiText('تعلّم العربية بمسار مناسب لغير الناطقين بها.','A guided Arabic learning path for non-native speakers.')}</small></article>
 </div></div></section>}


function LoginPage({onLogin,people,authConfigured,demoMode}:{onLogin:(u:User)=>void;people:AcademyPerson[];authConfigured:boolean;demoMode:boolean}) {
 const navigate=useNavigate()
 const {language,t}=useAcademyLanguage()
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[error,setError]=useState(''),[quickStudentId,setQuickStudentId]=useState('s1'),[quickTeacherId,setQuickTeacherId]=useState('t1')
 async function enterQuickAccess(role:Role){
  const demo=demoUsers.find(item=>item.role===role);
  if(!demo)return;
  setError('');
  if(!demoMode){setError(uiText('الدخول السريع ظاهر، لكن حسابات العرض المحلية غير مفعّلة في هذه البيئة.','Quick access is visible, but local display accounts are disabled in this environment.'));return;}
  if(authConfigured){
   try{
    const cleared=await clearAcademySessionForLocalDemo();
    if(!cleared)throw new Error('The Supabase session could not be conclusively cleared.');
   }catch{
    setError(uiText('تعذر التأكد من إنهاء جلسة الحساب الحقيقي؛ لم يتم فتح حساب العرض.','Could not verify that the real academy session was cleared; the display account was not opened.'));
    return;
   }
  }
  onLogin(demo);
  navigate(roleHomes[role]);
 }
 async function submit(e:FormEvent){e.preventDefault();setError('');const demo=demoUsers.find(u=>u.email===email.trim());if(authConfigured){try{const identity=await signInAcademy(email,password);const found:User={...identity};onLogin(found);navigate(roleHomes[found.role])}catch(error){setError(friendlyUiError(error,t('login.errorAuth')))}return}if(demoMode&&demo&&password==='ward123'){onLogin(demo);navigate(roleHomes[demo.role]);return}if(!demoMode){setError(t('login.errorSetup'));return}const person=people.find(p=>p.email===email.trim()&&p.active!==false);const found:User|undefined=person?{id:person.id,name:person.name,role:person.role==='طالب'?'student':'teacher',email:person.email,title:person.role}:undefined;if(!found||password!=='ward123'){setError(t('login.errorCredentials'));return}onLogin(found);navigate(roleHomes[found.role])}
 return <div className="login-page" dir={language==='ar'?'rtl':'ltr'}><PublicHeader/><div className="login-shell">
   <div className="login-decoration"><span className="eyebrow">{t('login.welcomeBack')}</span><h1>{t('login.title')}</h1><p>{t('login.description')}</p><div className="login-motif"><BookOpen size={76}/><span>۞</span></div></div>
   <form className="login-card" onSubmit={submit}><span className="eyebrow">{t('login.eyebrow')}</span><h2>{t('login.heading')}</h2><p>{t('login.intro')}</p>
    <label>{t('login.email')}<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/></label>
    <label>{t('login.password')}<input type="password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••"/></label>
    {authConfigured&&<Link className="plain-link login-recovery-link" to="/reset-password">{t('login.forgotPassword')}</Link>}
    {error&&<div className="error-box"><CircleAlert size={16}/>{error}</div>}
    <Button type="submit">{t('login.submit')} <ArrowLeft size={17}/></Button>
    <div className="login-rule"><ShieldCheck size={15}/> {t('login.noSelfSignup')}</div>
    {import.meta.env.VITE_ACADEMY_QUICK_ACCESS?.trim()==='true'&&<section className="demo-access" aria-label={uiText('حسابات الدخول السريع','Quick sign-in accounts')}>
     <b>{uiText('دخول سريع','Quick access')}</b>
     <label className="demo-access-picker">{uiText('اختيار الطالب','Choose student')}<select value={quickStudentId} onChange={event=>setQuickStudentId(event.target.value)}>{demoUsers.map(demo=>demo.role==='student'?<option key={demo.id} value={demo.id}>{demo.name} · @{demo.username}</option>:null)}</select></label>
     <label className="demo-access-picker">{uiText('اختيار المعلم','Choose teacher')}<select value={quickTeacherId} onChange={event=>setQuickTeacherId(event.target.value)}>{demoUsers.map(demo=>demo.role==='teacher'?<option key={demo.id} value={demo.id}>{demo.name} · @{demo.username}</option>:null)}</select></label>
     <button type="button" onClick={()=>void enterQuickAccess('admin')} aria-label={uiText('دخول سريع كـ الأدمن','Quick sign in as Admin')}><span>{uiText('الأدمن','Admin')}</span><small>{displayAccountName(demoUsers.find(user=>user.role==='admin')!)}</small><span className="demo-access-enter">{uiText('دخول','Enter')}</span></button>
     <button type="button" onClick={()=>void enterQuickAccess('teacher')} aria-label={uiText('دخول سريع كـ المعلم','Quick sign in as Teacher')}><span>{uiText('المعلم','Teacher')}</span><small>{displayAccountName(demoUsers.find(user=>user.id===quickTeacherId)!)}</small><span className="demo-access-enter">{uiText('دخول','Enter')}</span></button>
     <button type="button" onClick={()=>void enterQuickAccess('student')} aria-label={uiText('دخول سريع كـ الطالب','Quick sign in as Student')}><span>{uiText('الطالب','Student')}</span><small>{displayAccountName(demoUsers.find(user=>user.id===quickStudentId)!)}</small><span className="demo-access-enter">{uiText('دخول','Enter')}</span></button>
     <small className="demo-password">{uiText('حسابات عرض محلية منفصلة؛ لا تعرض بيانات الأكاديمية الحقيقية.','Isolated local display accounts; academy records are not exposed.')}</small>
    </section>}
   </form>
 </div><Footer/></div>
}

function PasswordRecoveryPage({authConfigured}:{authConfigured:boolean}) {
 const {language,t}=useAcademyLanguage()
 const [email,setEmail]=useState('')
 const [password,setPassword]=useState('')
 const [confirmPassword,setConfirmPassword]=useState('')
 const [recoveryMode,setRecoveryMode]=useState(false)
 const [checking,setChecking]=useState(true)
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 const [success,setSuccess]=useState('')
 useEffect(()=>{
  let active=true
  if(!authConfigured){setChecking(false);return}
  void getAcademyRecoverySession().then(hasSession=>{if(active)setRecoveryMode(hasSession)}).catch(()=>{if(active)setRecoveryMode(false)}).finally(()=>{if(active)setChecking(false)})
  return()=>{active=false}
 },[authConfigured])
 async function submit(event:FormEvent){
  event.preventDefault();setError('');setSuccess('')
  if(!authConfigured){setError(t('login.errorSetup'));return}
  setBusy(true)
  try{
   if(recoveryMode){
    if(password.length<8){setError(t('recovery.passwordMin'));return}
    if(password!==confirmPassword){setError(t('recovery.passwordMismatch'));return}
    await updateAcademyPassword(password)
    setRecoveryMode(false);setPassword('');setConfirmPassword('');setSuccess(t('recovery.updated'))
   }else{
    if(!email.trim())return
    await requestAcademyPasswordReset(email)
    setSuccess(t('recovery.sent'))
   }
  }catch(cause){setError(friendlyUiError(cause,t('recovery.error')))}
  finally{setBusy(false)}
 }
 return <div className="login-page" dir={language==='ar'?'rtl':'ltr'}><PublicHeader/><div className="login-shell">
  <div className="login-decoration"><span className="eyebrow">{t('recovery.eyebrow')}</span><h1>{recoveryMode?t('recovery.updateTitle'):t('recovery.title')}</h1><p>{recoveryMode?t('recovery.updateDescription'):t('recovery.description')}</p><div className="login-motif"><ShieldCheck size={76}/><span>۞</span></div></div>
  <form className="login-card" onSubmit={submit}>
   {checking?<p role="status">{t('recovery.checking')}</p>:recoveryMode?<><label>{t('recovery.newPassword')}<input type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)}/></label><label>{t('recovery.confirmPassword')}<input type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)}/></label></>:<label>{t('login.email')}<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/></label>}
   {error&&<div className="error-box" role="alert"><CircleAlert size={16}/>{error}</div>}
   {success&&<div className="quick-success" role="status">{success}</div>}
   {!checking&&<Button type="submit" disabled={busy}>{busy?t('recovery.working'):recoveryMode?t('recovery.updateButton'):t('recovery.sendButton')}</Button>}
   <Link className="plain-link" to="/login">{t('recovery.backToLogin')}</Link>
  </form>
 </div><Footer/></div>
}
function AppShell({user,onLogout,children,sessions,academyTimezone,workspaceState,workspaceError,onRetryWorkspace}:{user:User;onLogout:()=>void;children:ReactNode;sessions:SessionRecord[];academyTimezone?:string;workspaceState:'idle'|'loading'|'ready'|'error';workspaceError:string;onRetryWorkspace:()=>void}) {
 const location=useLocation()
 const [bottomNavVisible,setBottomNavVisible]=useState(true)
 const lastScrollY=useRef(0)
 useEffect(()=>{
  lastScrollY.current=window.scrollY
  const onScroll=()=>{
   setBottomNavVisible(true)
   lastScrollY.current=window.scrollY
  }
  window.addEventListener('scroll',onScroll,{passive:true})
  return()=>window.removeEventListener('scroll',onScroll)
 },[])
 useEffect(()=>{setBottomNavVisible(true);lastScrollY.current=window.scrollY},[location.pathname])
 const [mobile,setMobile]=useState(false)
 const [notificationsOpen,setNotificationsOpen]=useState(false)
 const notificationButtonRef=useRef<HTMLButtonElement>(null)
 const previousMobile=useRef(false)
 useEffect(()=>{
  if(previousMobile.current&&!mobile){
   requestAnimationFrame(()=>document.querySelector<HTMLButtonElement>('.top-avatar-button')?.focus({preventScroll:true}))
  }
  previousMobile.current=mobile
 },[mobile])
 useEffect(()=>{
  const onKeyDown=(event:KeyboardEvent)=>{
   if(event.key!=='Escape')return;
   const layers=Array.from(document.querySelectorAll<HTMLElement>('#academy-drawer.sidebar.open,.notification-popover,details.form-disclosure[open],.profile-edit-bottom-sheet,.lesson-bottom-sheet[open]'))
    .filter(el=>{const rect=el.getBoundingClientRect();const style=getComputedStyle(el);return rect.width>0&&rect.height>0&&style.visibility!=='hidden'&&style.display!=='none'})
    .sort((a,b)=>(Number.parseInt(getComputedStyle(a).zIndex,10)||0)-(Number.parseInt(getComputedStyle(b).zIndex,10)||0));
   const top=layers[layers.length-1];
   if(!top)return;
   event.preventDefault();
   if(top.matches('#academy-drawer.sidebar.open')){setMobile(false);return}
   if(top.matches('.notification-popover')){setNotificationsOpen(false);return}
   if(top.matches('details.form-disclosure[open]')){(top as HTMLDetailsElement).open=false;return}
   top.querySelector<HTMLButtonElement>('[data-sheet-close],.close-side,button[aria-label]')?.click();
  };
  window.addEventListener('keydown',onKeyDown);
  return()=>window.removeEventListener('keydown',onKeyDown);
 },[mobile,notificationsOpen])
 const authNotifications=isAcademyAuthConfigured()&&Boolean(user.authUserId)
 const notificationStorageKey=authNotifications?`ward-notifications-auth-${user.authUserId||user.id}`:user.email.endsWith('@ward.demo')?`ward-notifications-demo-${seedDate(0)}`:'ward-notifications-v1';
 const [notifications,setNotifications]=useStoredState<AcademyNotification[]>(notificationStorageKey,[]);
 useEffect(()=>{if(!user.email.endsWith('@ward.demo'))return;let active=true;void import('./lib/academy-demo-data').then(({initialNotifications})=>{if(!active)return;let hasSaved=false;try{hasSaved=localStorage.getItem(notificationStorageKey)!==null}catch{}if(!hasSaved)setNotifications(initialNotifications.filter(item=>item.recipientId===user.id))});return()=>{active=false}},[user.id,user.email,notificationStorageKey,setNotifications])
 const [notificationSyncError,setNotificationSyncError]=useState('')
 const [notificationReadError,setNotificationReadError]=useState('')
 const [notificationReadRetryId,setNotificationReadRetryId]=useState<string|null>(null)
 const [reminderSyncError,setReminderSyncError]=useState('')
 const [notificationSyncReady,setNotificationSyncReady]=useState(!authNotifications)
 const [notificationSyncBusy,setNotificationSyncBusy]=useState(false)
 useEffect(()=>{
  if(!authNotifications){setNotificationSyncReady(true);setNotificationSyncBusy(false);setNotificationSyncError('');setNotificationReadError('');setNotificationReadRetryId(null);setReminderSyncError('');return}
  setNotificationReadError('')
  setNotificationReadRetryId(null)
  setReminderSyncError('')
  let active=true
  const refresh=()=>{
   setNotificationSyncBusy(true)
   setNotificationSyncReady(false)
   setNotificationSyncError('')
   void loadAcademyNotifications(user.id).then(rows=>{
    if(active){setNotifications(rows);setNotificationSyncError('');setNotificationSyncReady(true)}
   }).catch(()=>{
    if(active){setNotificationSyncError(uiText('تعذرت مزامنة الإشعارات حاليًا. حاول مرة أخرى.','Notifications could not sync. Try again.'));setNotificationSyncReady(false)}
   }).finally(()=>{if(active)setNotificationSyncBusy(false)})
  }
  refresh()
  const listener=()=>refresh()
  window.addEventListener('ward-notifications-updated',listener)
  return()=>{active=false;window.removeEventListener('ward-notifications-updated',listener)}
 },[authNotifications,user.authUserId,user.id])
 const {language,setLanguage,t}=useAcademyLanguage()
 const [darkMode,setDarkMode]=useState(()=>{try{return localStorage.getItem('ward-theme-v1')==='dark'}catch{return false}})
 const [remindersEnabled,setRemindersEnabled]=useState(()=>{try{return localStorage.getItem('ward-reminders-v1')==='enabled'}catch{return false}})
 const reminderClaims=useRef(new Set<string>())
 const [profilePhoto,setProfilePhoto]=useState(()=>defaultAvatarFor(user.email))
 const [profileMediaError,setProfileMediaError]=useState('')
 const profilePhotoInput=useRef<HTMLInputElement>(null)
 useEffect(()=>{
  // Clear the previous account's private image immediately; never show it while the next account loads.
  setProfilePhoto(defaultAvatarFor(user.email))
  setProfileMediaError('')
  if(!user.authUserId)return
  let active=true
  let refreshing=false
  let refreshTimer:number|undefined
  const refresh=()=>{
   if(refreshing)return
   refreshing=true
   void loadAccountMedia('avatar').then(url=>{
    if(!active)return
    setProfilePhoto(url||defaultAvatarFor(user.email))
    setProfileMediaError('')
    if(refreshTimer!==undefined)window.clearTimeout(refreshTimer)
    refreshTimer=url?window.setTimeout(()=>refresh(),55*60*1000):undefined
   }).catch(()=>{
    if(active){
     setProfilePhoto(defaultAvatarFor(user.email))
     setProfileMediaError(uiText('صورة الحساب غير متاحة حاليًا. حاول مرة أخرى.','Profile photo is temporarily unavailable. Please try again.'))
    }
   }).finally(()=>{refreshing=false})
  }
  const onResume=()=>{if(document.visibilityState==='visible')refresh()}
  refresh()
  document.addEventListener('visibilitychange',onResume)
  window.addEventListener('focus',onResume)
  const onProfileMedia=(event:Event)=>{
   const detail=(event as CustomEvent<{userId:string;kind:'avatar'|'cover';url:string}>).detail
   if(detail?.userId!==user.authUserId||detail.kind!=='avatar')return
   setProfilePhoto(detail.url)
   if(refreshTimer!==undefined)window.clearTimeout(refreshTimer)
   refreshTimer=detail.url?window.setTimeout(()=>refresh(),55*60*1000):undefined
  }
  window.addEventListener('ward-profile-media-updated',onProfileMedia)
  return()=>{
   active=false
   if(refreshTimer!==undefined)window.clearTimeout(refreshTimer)
   document.removeEventListener('visibilitychange',onResume)
   window.removeEventListener('focus',onResume)
   window.removeEventListener('ward-profile-media-updated',onProfileMedia)
  }
 },[user.authUserId,user.email])
 async function saveProfilePhoto(event:ChangeEvent<HTMLInputElement>){
  const file=event.currentTarget.files?.[0]
  event.currentTarget.value=''
  if(!file)return
  setProfileMediaError('')
  const supportedTypes=['image/jpeg','image/png','image/webp','image/avif']
  if(!supportedTypes.includes(file.type)){
   setProfileMediaError(uiText('الصيغ المدعومة: JPG أو PNG أو WEBP أو AVIF.','Supported formats: JPG, PNG, WEBP, and AVIF.'))
   return
  }
  if(file.size<=0||file.size>3*1024*1024){
   setProfileMediaError(uiText('حجم الصورة يجب ألا يتجاوز 3 ميجابايت.','The image must not exceed 3 MB.'))
   return
  }
  try{
   const url=await uploadAccountMedia('avatar',file)
   setProfilePhoto(url)
   window.dispatchEvent(new CustomEvent('ward-profile-media-updated',{detail:{userId:user.authUserId,kind:'avatar',url}}))
  }catch{setProfileMediaError(uiText('تعذر تغيير صورة الحساب حاليًا. حاول مرة أخرى.','Could not update the profile photo. Please try again.'))}
 }
 useEffect(()=>{document.documentElement.dataset.theme=darkMode?'dark':'light';document.body.dataset.theme=darkMode?'dark':'light';try{localStorage.setItem('ward-theme-v1',darkMode?'dark':'light')}catch{}},[darkMode])
 useEffect(()=>{normalizeArabicDigitsInTree(document.body);const observer=new MutationObserver(()=>normalizeArabicDigitsInTree(document.body));const refresh=()=>normalizeArabicDigitsInTree(document.body);observer.observe(document.body,{subtree:true,childList:true,characterData:true});window.addEventListener('ward-language-updated',refresh);return ()=>{observer.disconnect();window.removeEventListener('ward-language-updated',refresh)}},[])
 useEffect(()=>{
  if(!remindersEnabled)return
  let active=true
  const check=()=>{
   const now=new Date()
   const relevant=sessions.filter(session=>session.status==='planned'&&(user.role==='admin'||(user.role==='teacher'?session.teacher===user.name:session.student===user.name||(session.students||[]).includes(user.name))))
   for(const session of relevant){
    const startMs=sessionStartEpoch(session);if(!Number.isFinite(startMs))continue
    const delta=startMs-now.getTime()
    if(delta<14*60*1000||delta>15*60*1000)continue
    const key=`ward-session-reminder:${user.id}:${session.id}`
    if(authNotifications&&user.role!=='admin'){
     void enqueueAcademySessionReminder(session.id).then(created=>{if(active){setReminderSyncError('');if(created)window.dispatchEvent(new Event('ward-notifications-updated'))}}).catch(()=>{if(active)setReminderSyncError(uiText('تعذر جدولة تذكير الحصة حاليًا. ستظل إشعارات الأكاديمية متاحة.','Could not schedule this class reminder. Academy notifications remain available.'))})
     continue
    }
    if(reminderClaims.current.has(key))continue
    try{if(localStorage.getItem(key)){reminderClaims.current.add(key);continue}localStorage.setItem(key,'sent')}catch{}
    reminderClaims.current.add(key)
    const title=`${t('reminders.title')}: ${safeClassTitle(session.title)}`
    const body=`${t('reminders.body')} ${formatTime(session.time)}`
    setNotifications(rows=>[{id:key,recipientId:user.id,title,body,createdAt:new Date().toISOString(),readBy:[]},...rows.filter(item=>item.id!==key)])
   }
  }
  check()
  const timer=window.setInterval(check,30000)
  return()=>{active=false;window.clearInterval(timer)}
 },[remindersEnabled,sessions,user.id,user.name,user.role,language,authNotifications])
 function enableReminders(){
  setRemindersEnabled(true)
  try{localStorage.setItem('ward-reminders-v1','enabled')}catch{}
 }
 function toggleReminders(){if(remindersEnabled){setRemindersEnabled(false);try{localStorage.setItem('ward-reminders-v1','disabled')}catch{};return}void enableReminders()}
  const visibleNotifications=filterNotificationsForAccount(notifications,user).sort((a,b)=>b.createdAt.localeCompare(a.createdAt))
 const unreadNotificationCount=countUnreadNotifications(notifications,user,notificationSyncReady)

 async function markNotificationRead(id:string){
  if(authNotifications){
   try{
    await markAcademyNotificationRead(id)
    setNotifications(rows=>rows.map(n=>n.id===id?{...n,readBy:Array.from(new Set([...(n.readBy||[]),user.id]))}:n))
    setNotificationReadError('')
    setNotificationReadRetryId(null)
   }catch{
    setNotificationReadError(uiText('تعذر تحديث حالة الإشعار. حاول مرة أخرى.','Could not update the notification status. Try again.'))
    setNotificationReadRetryId(id)
   }
   return
  }
  setNotifications(rows=>rows.map(n=>{const readBy=Array.isArray(n.readBy)?n.readBy:[];return n.id===id&&!readBy.includes(user.id)?{...n,readBy:[...readBy,user.id]}:n}))
  setNotificationReadError('')
  setNotificationReadRetryId(null)
 }
 const roleItems:readonly RoleNavigationItem[]=roleNavigation[user.role]
 const navItems=roleItems.map(item=>({
  key:item.key,path:item.path,
  drawerLabel:resolveRoleNavigationLabel(item.drawerLabel,language,t),
  DrawerIcon:roleNavigationIcons[item.drawerIcon],
  primary:item.primary?{order:item.primary.order,label:resolveRoleNavigationLabel(item.primary.label,language,t),Icon:roleNavigationIcons[item.primary.icon]}:null
 }))
 const drawerNav=navItems.filter(item=>!item.primary)
 const primaryNav=navItems.flatMap(item=>item.primary?[{path:item.path,order:item.primary.order,label:item.primary.label,Icon:item.primary.Icon}]:[]).sort((a,b)=>a.order-b.order)
 return <div className="app-shell" dir={language==='ar'?'rtl':'ltr'}><aside id="academy-drawer" className={mobile?'sidebar open':'sidebar'} aria-hidden={!mobile} aria-modal={mobile?'true':undefined} role="dialog" aria-label={t('common.mainMenu')} tabIndex={-1}><div className="drawer-header"><div className="side-brand"><Brand/></div><button className="close-side" type="button" onClick={()=>setMobile(false)} aria-label={t('common.closeMenu')}><X/></button></div><div className="side-user"><button type="button" className="drawer-avatar-button" onClick={()=>profilePhotoInput.current?.click()} aria-label={t('common.addOrChangePhoto')}>{profilePhoto?<img src={profilePhoto} alt={uiText('صورة الملف الشخصي','Profile photo')}/>:<UserRound size={25}/>}<span className="drawer-avatar-camera"><Camera size={12}/></span></button><Link className="side-user-details drawer-profile-link" to={`${roleHomes[user.role]}?tab=profile`} onClick={()=>setMobile(false)}><b>{displayAccountName(user)}</b>{user.username&&<small className="drawer-username" dir="ltr">@{user.username}</small>}<small>{user.email}</small><span className="drawer-role-chip">{language==='en'?roleNamesEn[user.role]:roleNames[user.role]}</span></Link><input ref={profilePhotoInput} className="drawer-photo-input" type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden onChange={saveProfilePhoto}/></div>{profileMediaError&&<small className="drawer-photo-error" role="alert">{profileMediaError}</small>}<div className="drawer-section-label">{t('common.mainMenu')}</div><nav className="side-nav" aria-label={t('common.mainMenu')}>{drawerNav.map(({key,path,drawerLabel,DrawerIcon})=><Link key={key} to={path} onClick={()=>setMobile(false)} className={(location.pathname+location.search===path?'selected':'')}><DrawerIcon size={18}/>{drawerLabel}</Link>)}<div className="drawer-tools"><div className="drawer-section-label">{t('common.preferences')}</div><button type="button" className="theme-mode-control" role="switch" aria-checked={darkMode} aria-label={t('theme.dark')} title={t('common.theme')} onClick={()=>setDarkMode(value=>{const next=!value;try{localStorage.setItem('ward-theme-v1',next?'dark':'light')}catch{};document.documentElement.dataset.theme=next?'dark':'light';document.body.dataset.theme=next?'dark':'light';return next})}>{darkMode?<Sun size={18}/>:<Moon size={18}/>}<span>{darkMode?t('theme.light'):t('theme.dark')}</span><span className={`theme-switch ${darkMode?'is-on':''}`} aria-hidden="true"><i/></span></button><button type="button" onClick={toggleReminders}><BellRing size={18}/><span>{remindersEnabled?t('common.remindersOff'):t('common.remindersOn')}</span><span className={`drawer-setting-state ${remindersEnabled?'enabled':''}`}>{remindersEnabled?t('common.enabled'):t('common.disabled')}</span></button><div className="drawer-sync"><SyncIndicator/></div></div></nav><ReleaseHealth enabled={user.role==='admin'}/><div className="side-bottom"><button type="button" className="drawer-logout" onClick={onLogout}><LogOut size={18}/><span>{t('common.logout')}</span></button></div></aside>
 <div className="app-main"><header className="app-topbar"><InternalBrand to={roleHomes[user.role]} label={uiText('الرئيسية','Home')}/><div className="top-actions"><button className="top-avatar top-avatar-button" type="button" aria-label={t('common.openMenu')} title={t('common.openMenu')} aria-controls="academy-drawer" aria-expanded={mobile} onClick={()=>{setMobile(value=>!value);setNotificationsOpen(false);window.dispatchEvent(new Event('ward-close-language-picker'))}}>{profilePhoto?<img src={profilePhoto} alt=""/>:<UserRound size={19}/>}</button><div className="notification-wrap"><button ref={notificationButtonRef} className="top-icon" type="button" aria-label={unreadNotificationCount?uiText('الإشعارات غير المقروءة: '+formatLocaleDigits(unreadNotificationCount),'Unread notifications: '+unreadNotificationCount):uiText('الإشعارات','Notifications')} aria-expanded={notificationsOpen} aria-controls="academy-notifications" onClick={()=>{setNotificationsOpen(value=>!value);window.dispatchEvent(new Event('ward-close-language-picker'))}}><Bell size={19} strokeWidth={1.7}/>{unreadNotificationCount>0&&<i className="notification-dot" aria-hidden="true"/>}</button><NotificationPopover open={notificationsOpen} anchorRef={notificationButtonRef} notifications={visibleNotifications} userId={user.id} busy={notificationSyncBusy} syncError={notificationSyncError} readError={notificationReadError} readRetryId={notificationReadRetryId} reminderError={reminderSyncError} labels={{title:t('common.notifications'),close:t('common.close'),markRead:t('common.markRead'),empty:t('common.noNotifications'),syncing:uiText('جارٍ مزامنة الإشعارات…','Syncing notifications…'),retry:uiText('إعادة المحاولة','Retry'),retryRead:uiText('إعادة محاولة القراءة','Retry read')}} formatDate={value=>academyDateTimeLabel(value,academyTimezone,language)} onClose={()=>setNotificationsOpen(false)} onRetrySync={()=>window.dispatchEvent(new Event('ward-notifications-updated'))} onRetryRead={()=>{if(notificationReadRetryId)void markNotificationRead(notificationReadRetryId)}} onMarkRead={id=>void markNotificationRead(id)}/></div><LanguagePicker language={language} setLanguage={setLanguage}/></div></header><main className="dashboard-content">{workspaceState==='loading'&&<div className="workspace-state"><WirdMascot variant="loading"/><span>{uiText('جارٍ تحميل بيانات الأكاديمية','Preparing your academy')}</span></div>}{workspaceState==='error'&&<div className="workspace-state is-error" role="alert"><WirdMascot variant="error"/><div><b>{uiText('تعذر تحميل بيانات الأكاديمية','Could not load academy data')}</b><p>{workspaceError}</p></div><button type="button" onClick={onRetryWorkspace}>{uiText('إعادة المحاولة','Try again')}</button></div>}<div className="route-transition" key={location.pathname}>{children}</div></main>{createPortal(<nav className={bottomNavVisible?"mobile-bottom-nav":"mobile-bottom-nav is-hidden"} aria-hidden={!bottomNavVisible} aria-label={uiText('التنقل الرئيسي','Primary navigation')}>{primaryNav.map(({path,label,Icon})=><Link key={path} to={path} tabIndex={bottomNavVisible?0:-1} aria-current={location.pathname+location.search===path?'page':undefined} className={location.pathname+location.search===path?'selected':''}><Icon size={19}/><span>{label}</span></Link>)}</nav>,document.body)}</div>
 {mobile&&<button className="sidebar-scrim" onClick={()=>setMobile(false)} aria-label={uiText('إغلاق القائمة','Close menu')}/>}</div>
}

function PageTitle({eyebrow,title,desc,action}:{eyebrow:string;title:string;desc:string;action?:ReactNode}){return <div className="dash-title"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{desc}</p></div>{action}</div>}
function Stat({icon:Icon,label,value,sub,tone='teal'}:{icon:any;label:string;value:string;sub:string;tone?:string}){return <div className="stat-card"><span className={`stat-icon ${tone}`}><Icon size={20}/></span><div><small>{label}</small><b>{formatLocaleDigits(value)}</b><span>{sub}</span></div></div>}
function Panel({title,extra,children}:{title:string;extra?:ReactNode;children:ReactNode}){return <section className="panel"><div className="panel-head"><h3>{title}</h3>{extra}</div>{children}</section>}


function AcademicProfile({role,initialName,username,userId,accountUserId,academyTimezone,stats,academicData,readOnly=false}:{role:'student'|'teacher'|'admin';initialName:string;username?:string;userId:string;accountUserId:string;academyTimezone?:string;stats?:{studentProgress?:number;attendanceRate?:number;studentCount?:number;averageRating?:number|null};academicData?:ProfileAcademicData;readOnly?:boolean}) {
 const {language}=useAcademyLanguage();
 useEffect(()=>{void import('./styles/profile-records.css')},[]);
 const tr=(ar:string,en:string)=>language==='en'?en:ar;
 const profileDigits=(value:string|number)=>formatLocaleDigits(value,language);
 const student=role==='student',admin=role==='admin';
 const defaultBio=student?'رحلتي مع القرآن الكريم — حفظٌ ومراجعةٌ وخطوةٌ كل يوم.':admin?'أدير شؤون الأكاديمية وأدعم رحلة الحفظ والتعلّم.':'معلّم القرآن الكريم وأحكام التجويد؛ أرافق الطلاب في رحلة الحفظ والإتقان.';
 const [profile,setProfile]=useStoredState<{name:string;bio:string}>(`ward-profile-v1-${role}-${userId}`,{name:initialName,bio:defaultBio});
 const name=readOnly?initialName:profile.name,setName=(value:string)=>setProfile(current=>({...current,name:value}));
 const [profilePhoto,setProfilePhoto]=useState(()=>defaultAvatarFor(initialName))
 const [profileMediaError,setProfileMediaError]=useState('')
 const avatarInput=useRef<HTMLInputElement>(null)
 useEffect(()=>{
  setProfilePhoto(defaultAvatarFor(initialName))
  setProfileMediaError('')
  const authenticatedAccount=/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(accountUserId)
  if(readOnly||!authenticatedAccount)return
  let active=true
  let refreshing=false
  let refreshTimer:number|undefined
  const refresh=()=>{
   if(refreshing)return
   refreshing=true
   void loadAccountMedia('avatar').then(url=>{
    if(!active)return
    setProfilePhoto(url||defaultAvatarFor(initialName))
    setProfileMediaError('')
    if(refreshTimer!==undefined)window.clearTimeout(refreshTimer)
    refreshTimer=url?window.setTimeout(()=>refresh(),55*60*1000):undefined
   }).catch(()=>{
    if(active){
     setProfilePhoto(defaultAvatarFor(initialName))
     setProfileMediaError(uiText('صورة الحساب غير متاحة حاليًا. حاول مرة أخرى.','Profile photo is temporarily unavailable. Please try again.'))
    }
   }).finally(()=>{refreshing=false})
  }
  const onResume=()=>{if(document.visibilityState==='visible')refresh()}
  refresh()
  document.addEventListener('visibilitychange',onResume)
  window.addEventListener('focus',onResume)
  const onMedia=(event:Event)=>{
   const detail=(event as CustomEvent<{userId:string;kind:'avatar'|'cover';url:string}>).detail
   if(detail?.userId!==accountUserId||detail.kind!=='avatar')return
   setProfilePhoto(detail.url)
   if(refreshTimer!==undefined)window.clearTimeout(refreshTimer)
   refreshTimer=detail.url?window.setTimeout(()=>refresh(),55*60*1000):undefined
  }
  window.addEventListener('ward-profile-media-updated',onMedia)
  return()=>{
   active=false
   if(refreshTimer!==undefined)window.clearTimeout(refreshTimer)
   document.removeEventListener('visibilitychange',onResume)
   window.removeEventListener('focus',onResume)
   window.removeEventListener('ward-profile-media-updated',onMedia)
  }
 },[userId,accountUserId,initialName,readOnly])
 async function saveAvatar(event:ChangeEvent<HTMLInputElement>){
  if(readOnly)return;
  const file=event.currentTarget.files?.[0];event.currentTarget.value=''
  if(!file)return
  setProfileMediaError('')
  try{const url=await uploadAccountMedia('avatar',file);setProfilePhoto(url);window.dispatchEvent(new CustomEvent('ward-profile-media-updated',{detail:{userId:accountUserId,kind:'avatar',url}}))}
  catch{setProfileMediaError(uiText('تعذر تغيير صورة الحساب حاليًا. حاول مرة أخرى.','Could not update the profile photo. Please try again.'))}
 }

 const bio=readOnly?tr(defaultBio,student?'My Quran journey — memorization, review, and one step every day.':admin?'I manage academy operations and support the learning journey.':'Quran and Tajweed teacher, guiding students on their journey to memorization and mastery.'):profile.bio===defaultBio?tr(defaultBio,student?'My Quran journey — memorization, review, and one step every day.':admin?'I manage academy operations and support the learning journey.':'Quran and Tajweed teacher, guiding students on their journey to memorization and mastery.'):profile.bio,setBio=(value:string)=>setProfile(current=>({...current,bio:value}));
 const socialSeed:ProfileSocialData={introVideoUrl:'',playlist:accountUserId==='t1'?[{id:'hafs-resource-1',title:'أحكام سرعة التلاوة — Arabic 101',url:'https://www.youtube.com/watch?v=xq4rm8Y-jlI',isPublished:true},{id:'hafs-resource-2',title:'الوقف والابتداء في التلاوة — Arabic 101',url:'https://www.youtube.com/watch?v=TuvHtvj0tUA',isPublished:true}]:accountUserId==='t2'?[{id:'bayan-resource-1',title:'تعلم قراءة القرآن للمبتدئين — الدرس الأول',url:'https://www.youtube.com/watch?v=K4kJNB_XFdo',isPublished:true}]:[],posts:accountUserId==='s1'?[{id:'student-post-1',body:'بفضل الله أتممت مراجعة ورد اليوم، وأسأل الله الثبات والقبول. خطوة صغيرة كل يوم تصنع فرقًا.',createdAt:seedTimestamp(-1)},{id:'student-post-2',body:'أنهيت مراجعة سورة الملك اليوم، والحمد لله على التوفيق.',createdAt:new Date(seedDate(-2)+'T09:00:00+02:00').toISOString()}]:accountUserId==='t1'?[{id:'teacher-post-1',body:'من أجمل لحظات التعليم أن نرى أثر المراجعة في تلاوة الطالب وثقته. بارك الله في كل مجتهد.',createdAt:seedTimestamp(-1)},{id:'teacher-post-2',body:'التدرج والثبات مفتاح الإتقان؛ نبدأ بورد يسير ونحافظ عليه.',createdAt:seedTimestamp(-2)}]:accountUserId==='t2'?[{id:'teacher-bayan-post-1',body:'نتعلم الحروف بالصوت والحركة، ثم ننتقل إلى الكلمات والجمل خطوةً خطوة.',createdAt:seedTimestamp(-1)}]:[]};
 const [social,setSocial]=useStoredState<ProfileSocialData>(`ward-profile-social-v1-${role}-${accountUserId}`,socialSeed);
 const cloudProfile=Boolean(isAcademyAuthConfigured()&&/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(accountUserId));
 const [postDraft,setPostDraft]=useState(''),[introDraft,setIntroDraft]=useState(social.introVideoUrl),[videoTitle,setVideoTitle]=useState(''),[videoUrl,setVideoUrl]=useState(''),[socialError,setSocialError]=useState('');
 useEffect(()=>{if(!cloudProfile)return;let active=true;void loadAcademyProfileSocial(accountUserId).then(data=>{if(active){setSocial(data);setIntroDraft(data.introVideoUrl);setSocialError('')}}).catch(error=>{if(active)setSocialError(friendlyUiError(error,uiText('تعذر تحميل محتوى الملف السحابي.','Could not load cloud profile content.')))});return()=>{active=false}},[cloudProfile,accountUserId]);
 async function refreshCloudSocial(){const data=await loadAcademyProfileSocial(accountUserId);setSocial(data);setIntroDraft(data.introVideoUrl)}
 async function publishProfilePost(event:FormEvent){event.preventDefault();if(readOnly)return;const body=postDraft.trim();if(!body)return;try{if(cloudProfile){await createAcademyProfilePost(body);await refreshCloudSocial()}else setSocial(current=>({...current,posts:[{id:crypto.randomUUID(),body,createdAt:new Date().toISOString()},...current.posts]}));setPostDraft('');setSocialError('')}catch(error){setSocialError(friendlyUiError(error,uiText('تعذر نشر المشاركة.','Could not publish post.')))}}
 async function saveIntroVideo(event:FormEvent){event.preventDefault();if(readOnly)return;if(!youtubeEmbedUrl(introDraft)){setSocialError(uiText('أدخل رابط فيديو YouTube صالحًا.','Enter a valid YouTube video URL.'));return}try{if(cloudProfile){await saveAcademyProfileIntroVideo(introDraft.trim());await refreshCloudSocial()}else setSocial(current=>({...current,introVideoUrl:introDraft.trim(),introVideoIsPublished:true}));setSocialError('')}catch(error){setSocialError(friendlyUiError(error,uiText('تعذر حفظ الفيديو التعريفي.','Could not save introduction video.')))}}
 async function addProfileVideo(event:FormEvent){event.preventDefault();if(readOnly)return;if(!videoTitle.trim()||!youtubeEmbedUrl(videoUrl)){setSocialError(uiText('أدخل عنوانًا ورابط YouTube صالحًا للفيديو.','Enter a title and a valid YouTube video URL.'));return}try{if(cloudProfile){await addAcademyProfilePlaylistVideo(videoTitle.trim(),videoUrl.trim());await refreshCloudSocial()}else setSocial(current=>({...current,playlist:[...current.playlist,{id:crypto.randomUUID(),title:videoTitle.trim(),url:videoUrl.trim()}]}));setVideoTitle('');setVideoUrl('');setSocialError('')}catch(error){setSocialError(friendlyUiError(error,uiText('تعذر إضافة الفيديو.','Could not add video.')))}}
 async function removeProfileVideo(id:string){if(readOnly)return;try{if(cloudProfile){await deleteAcademyProfileVideo(id);await refreshCloudSocial()}else setSocial(current=>({...current,playlist:current.playlist.filter(item=>item.id!==id)}));setSocialError('')}catch(error){setSocialError(friendlyUiError(error,uiText('تعذر حذف الفيديو.','Could not remove video.')))}}
 const [editing,setEditing]=useState(false),[active,setActive]=useState('overview')
 const progress=stats?.studentProgress??0,attendanceRate=stats?.attendanceRate??0,studentCount=stats?.studentCount??0,averageRating=stats?.averageRating??null
 const facts=admin?[[uiText('الدور','Role'),uiText('مدير الأكاديمية','Academy administrator')],[uiText('المسؤولية','Responsibility'),uiText('إدارة الأكاديمية','Academy administration')]]:student?[[uiText('الدور','Role'),uiText('طالب في وِرد أكاديمي','Wird Academy student')],[uiText('إنجاز الحصص','Completed lessons'),<><NumericValue>{profileDigits(progress)}%</NumericValue> {uiText('من الحصص المكتملة','of completed lessons')}</>],[uiText('الحضور','Attendance'),<><NumericValue>{profileDigits(attendanceRate)}%</NumericValue> {uiText('من السجلات','of records')}</>]]:[[uiText('الدور','Role'),uiText('معلّم القرآن الكريم','Quran teacher')],[uiText('الطلاب المسندون','Assigned students'),`${profileDigits(studentCount)} ${uiText('طالبًا','students')}`],[uiText('متوسط التقييم','Average rating'),averageRating===null?uiText('لا توجد تقييمات','No ratings yet'):profileDigits(averageRating.toFixed(1))]];
 const tabs=['overview','academic','attendance','achievements','social'];
 return <div className={readOnly?'fb-profile is-read-only':'fb-profile'}><section className="fb-hero"><div className="fb-cover academic-profile-banner" role="img" aria-label={uiText('غلاف الملف الأكاديمي لوِرد أكاديمي','Wird Academy academic profile banner')}><span>{uiText('وِرد أكاديمي · الملف الأكاديمي','Wird Academy · Academic profile')}</span><b>{uiText('رحلة الحفظ والمراجعة والإتقان','Memorization, revision and mastery')}</b></div>
 <div className="fb-identity">{profileMediaError&&<small className="fb-action-feedback" role="alert">{profileMediaError}</small>}<div className="fb-avatar-wrap"><input ref={avatarInput} type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden aria-label={uiText('اختيار الصورة الشخصية','Choose profile photo')} onChange={saveAvatar}/><div className={student?'fb-avatar student-avatar':'fb-avatar teacher-avatar'}>{profilePhoto?<img src={profilePhoto} alt={uiText('صورة الملف الشخصي','Profile photo')}/>:<UserRound size={34}/>}<span className="fb-online"/></div><button type="button" className="fb-avatar-edit" hidden={readOnly} aria-label={uiText('تغيير الصورة الشخصية','Change profile photo')} title={uiText('تغيير الصورة الشخصية','Change profile photo')} onClick={()=>avatarInput.current?.click()}><Camera size={15}/></button></div><div className="fb-identity-main"><div className="fb-name-line"><h2>{name}</h2>{username&&<bdi className="profile-username" dir="ltr">@{username}</bdi>}</div><div className="fb-subtitle">{student?uiText('طالب في وِرد أكاديمي','Wird Academy student'):admin?uiText('مدير الأكاديمية','Academy administrator'):uiText('معلّم القرآن الكريم','Quran teacher')}</div><div className="fb-academic-meta">{student?uiText("السجل الأكاديمي · الحضور · الإنجازات","Academic record · Attendance · Achievements"):admin?uiText('إدارة الأكاديمية · متابعة التشغيل','Academy administration · Operations'):uiText("الطلاب المسندون · التقييمات · الحصص","Assigned students · Assessments · Classes")}</div></div>{!readOnly&&<div className="fb-profile-actions"><button className="fb-action-primary" onClick={()=>setEditing(v=>!v)}><UserRound size={16}/>{editing?uiText('إغلاق التعديل','Close editor'):uiText('تعديل الملف الشخصي','Edit profile')}</button><button className="fb-action-secondary" onClick={()=>setActive('overview')}><MoreHorizontal size={18}/></button></div>}</div>
 <nav className="fb-tabs" aria-label={uiText('أقسام الملف الأكاديمي','Academic profile sections')}>{tabs.map(t=><button key={t} className={active===t?'active':''} onClick={()=>setActive(t)}>{t==='overview'?uiText('نظرة عامة','Overview'):t==='academic'?uiText('السجل الأكاديمي','Academic record'):t==='attendance'?uiText('الحضور','Attendance'):t==='achievements'?uiText('الإنجازات','Achievements'):uiText('السوشيال','Social')}</button>)}</nav></section>
 {createPortal(<>{editing&&<><button type="button" className="profile-sheet-backdrop" aria-label={uiText('إغلاق تعديل الملف الشخصي','Close profile editor')} onClick={()=>setEditing(false)}/><section className="profile-edit-bottom-sheet" role="dialog" aria-modal="true" aria-label={uiText('تعديل الملف الشخصي','Edit profile')} onKeyDown={event=>{if(event.key==='Escape')setEditing(false)}}><div className="profile-sheet-grabber" aria-hidden="true"/><div className="profile-sheet-heading"><b>{uiText('تعديل الملف الشخصي','Edit profile')}</b><button type="button" onClick={()=>setEditing(false)} aria-label={uiText('إغلاق','Close')}><X size={20}/></button></div><form className="fb-edit-panel" onSubmit={e=>{e.preventDefault();setEditing(false)}}><div className="fb-panel-title"><span>{uiText('الاسم والنبذة محفوظان على هذا الجهاز؛ والصورة الشخصية محفوظة مع حسابك.','Your name and bio are saved on this device; your profile photo is stored with your account.')}</span></div><label>{uiText('الاسم الظاهر','Display name')}<input value={name} onChange={e=>setName(e.target.value)}/></label><label>{uiText('نبذة تعريفية','Bio')}<textarea value={bio} onChange={e=>setBio(e.target.value)}/></label><button className="fb-action-primary" type="submit"><Check size={15}/> {uiText('حفظ التعديلات','Save changes')}</button></form></section></>}</>,document.body)}
 <div className="fb-body"><aside className="fb-left-column"><section className="fb-card fb-intro"><h3>{uiText('نبذة','About')}</h3><p className="fb-bio">{bio}</p><div className="fb-role-pill">{student?<GraduationCap size={16}/>:<BookOpen size={16}/>} {student?uiText('طالب قرآن كريم','Quran student'):admin?uiText('إدارة الأكاديمية','Academy administration'):uiText('معلّم قرآن كريم','Quran teacher')}</div>{!admin&&<div className="fb-mini-stats"><div><b>{student?<NumericValue>{profileDigits(progress)}%</NumericValue>:profileDigits(studentCount)}</b><small>{student?uiText('إنجاز الحصص','Completed lessons'):uiText('طالب نشط','Active students')}</small></div><div><b>{student?<NumericValue>{profileDigits(attendanceRate)}%</NumericValue>:averageRating===null?'—':profileDigits(averageRating.toFixed(1))}</b><small>{student?uiText('نسبة الحضور','Attendance rate'):uiText('متوسط التقييم','Average rating')}</small></div></div>}</section>
 <section className="fb-card"><div className="fb-card-heading"><h3>{uiText('الملف الشخصي','Profile')}</h3><span>{uiText('نظرة عامة','Overview')}</span></div><div className="fb-facts">{facts.map((f,i)=><div className="fb-fact" key={String(f[0])}><span className="fb-fact-icon">{i===0?<UserRound size={16}/>:i===1?<BookOpen size={16}/>:i===2?<Users size={16}/>:i===3?<Star size={16}/>:i===4?<CheckCircle2 size={16}/>:<CalendarDays size={16}/>}</span><div><small>{f[0]==='الدور'?uiText('الدور','Role'):f[0]==='إنجاز الحصص'?uiText('إنجاز الحصص','Completed lessons'):f[0]==='الحضور'?uiText('الحضور','Attendance'):f[0]==='الطلاب المسندون'?uiText('الطلاب المسندون','Assigned students'):f[0]==='متوسط التقييم'?uiText('متوسط التقييم','Average rating'):f[0]}</small><b>{f[1]}</b></div></div>)}</div></section></aside><section className="fb-right-column">{active==='social'?<div className="fb-social-stack">
 <div className="fb-social-privacy-note" role="note"><b>{uiText('الخصوصية','Privacy')}</b><span>{uiText('المسودات والمنشورات والفيديوهات لا يراها إلا صاحب الملف وإدارة الأكاديمية. بعد اعتماد الإدارة، يظهر المحتوى لأعضاء الأكاديمية النشطين فقط.','Drafts, posts and videos are visible only to the profile owner and academy admins. After admin approval, content is visible only to active members of the same academy.')}</span></div>
 <section className="fb-card fb-social-section"><div className="fb-card-heading"><h3>{uiText('المنشورات','Posts')}</h3><span>{profileDigits(social.posts.length)} {uiText('منشورًا','posts')}</span></div><details className="form-disclosure fb-social-disclosure" hidden={readOnly}><summary>{uiText('منشور جديد','New post')}</summary><form className="fb-social-form" onSubmit={publishProfilePost}><label htmlFor="profile-social-post">{uiText('شارك إنجازًا أو فكرة','Share an achievement or thought')}</label><textarea id="profile-social-post" aria-label={uiText('نص المنشور','Post text')} maxLength={500} rows={3} value={postDraft} onChange={e=>setPostDraft(e.target.value)} placeholder={uiText('اكتب منشورًا جديدًا...','Write a new post...')}/><button className="fb-action-primary" type="submit" disabled={!postDraft.trim()}><Send size={15}/>{cloudProfile?uiText('إرسال للمراجعة','Submit for review'):uiText('نشر','Publish')}</button></form></details>{social.posts.length?social.posts.map(post=><article className="fb-social-post" key={post.id}><div className="fb-social-post-head"><b>{name}</b>{post.isPublished===false&&<span className="status pending">{uiText('قيد مراجعة الإدارة','Pending admin review')}</span>}<time dateTime={post.createdAt}>{academyDateLabel(post.createdAt,academyTimezone,language)}</time></div><p>{post.body}</p></article>):<div className="fb-social-empty"><MessageCircle size={22}/><b>{uiText('لا توجد منشورات بعد','No posts yet')}</b><span>{uiText('أضف أول مشاركة إلى ملفك.','Add the first post to your profile.')}</span></div>}</section>
 <section className="fb-card fb-social-section"><div className="fb-card-heading"><h3>{uiText('الفيديو التعريفي','Introduction video')}</h3><span>{uiText('تعريف بالملف','Profile introduction')}</span>{social.introVideoUrl&&social.introVideoIsPublished===false&&<span className="status pending">{uiText('قيد مراجعة الإدارة','Pending admin review')}</span>}</div>{social.introVideoUrl&&youtubeEmbedUrl(social.introVideoUrl)?<div className="fb-social-player"><iframe src={youtubeEmbedUrl(social.introVideoUrl)} title={uiText('الفيديو التعريفي','Introduction video')} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen/><a href={social.introVideoUrl} target="_blank" rel="noopener noreferrer">{uiText('فتح الفيديو على YouTube','Open video on YouTube')}</a></div>:<div className="fb-social-empty"><Video size={22}/><b>{uiText('أضف فيديو تعريفيًا','Add an introduction video')}</b><span>{uiText('شارك الطلاب نبذة مرئية قصيرة عن رحلتك أو أسلوبك في التعلم والتعليم.','Share a short introduction to your learning or teaching journey.')}</span></div>}<details className="form-disclosure fb-social-disclosure"><summary>{uiText(social.introVideoUrl?'تعديل الفيديو التعريفي':'إضافة فيديو تعريفي',social.introVideoUrl?'Edit introduction video':'Add introduction video')}</summary><form className="fb-social-form" onSubmit={saveIntroVideo}><label htmlFor="profile-intro-video-url">{uiText('رابط فيديو YouTube','YouTube video URL')}</label><input id="profile-intro-video-url" aria-label={uiText('رابط الفيديو التعريفي','Introduction video URL')} type="url" value={introDraft} onChange={e=>setIntroDraft(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." required/><button className="fb-action-primary" type="submit"><Video size={15}/>{uiText('حفظ الفيديو التعريفي','Save introduction video')}</button></form></details></section>
 <section className="fb-card fb-social-section"><div className="fb-card-heading"><h3>{uiText('قائمة الفيديوهات','Video playlist')}</h3><span>{profileDigits(social.playlist.length)} {uiText('فيديو','videos')}</span></div>{social.playlist.length?<div className="fb-social-playlist">{social.playlist.map(video=><article className="fb-social-video" key={video.id}><div className="fb-social-player"><iframe src={youtubeEmbedUrl(video.url)} title={video.title} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen/><a href={video.url} target="_blank" rel="noopener noreferrer">{uiText('فتح على YouTube','Open on YouTube')}</a></div><div className="fb-social-video-title"><b>{video.title}</b>{video.isPublished===false&&<span className="status pending">{uiText('قيد المراجعة','Pending review')}</span>}<button type="button" className="fb-social-remove" hidden={readOnly} aria-label={uiText('حذف الفيديو','Remove video')} onClick={()=>void removeProfileVideo(video.id)}><X size={15}/></button></div></article>)}</div>:<div className="fb-social-empty"><Play size={22}/><b>{uiText('قائمتك فارغة','Your playlist is empty')}</b><span>{uiText('أضف فيديوهات تعليمية أو تلاوات للرجوع إليها.','Add learning videos or recitations to revisit.')}</span></div>}<details className="form-disclosure fb-social-disclosure"><summary>{uiText('إضافة فيديو إلى القائمة','Add video to playlist')}</summary><form className="fb-social-form" onSubmit={addProfileVideo}><label htmlFor="profile-playlist-title">{uiText('عنوان الفيديو','Video title')}</label><input id="profile-playlist-title" aria-label={uiText('عنوان الفيديو','Video title')} value={videoTitle} onChange={e=>setVideoTitle(e.target.value)} placeholder={uiText('مثال: مراجعة سورة الملك','Example: Review Surah Al-Mulk')} required/><label htmlFor="profile-playlist-url">{uiText('رابط YouTube','YouTube URL')}</label><input id="profile-playlist-url" aria-label={uiText('رابط الفيديو في القائمة','Playlist video URL')} type="url" value={videoUrl} onChange={e=>setVideoUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." required/><button className="fb-action-primary" type="submit"><Plus size={15}/>{uiText('إضافة إلى القائمة','Add to playlist')}</button></form></details></section>
 {socialError&&<small className="fb-action-feedback" role="alert">{socialError}</small>}
 </div>:<Suspense fallback={<div className="empty" role="status"><WirdMushafMark size="loader"/><b>{tr('جارٍ تحميل السجل الأكاديمي','Loading academic record')}</b></div>}><ProfileAcademicPanel active={active} role={role} data={academicData||{}} academyTimezone={academyTimezone} language={language} bio={bio} t={tr}/></Suspense>}</section></div></div>
}
function StudentPage({user,sessions,academyTimezone,assessments,teacherReviews,setTeacherReviews,postponements,setPostponements,chatThreads,setChatThreads,wirdEntries,setWirdEntries,attendance,people,invoices,setInvoices,certificates}:{user:User;sessions:SessionRecord[];academyTimezone?:string;assessments:TeacherAssessment[];teacherReviews:TeacherReview[];setTeacherReviews:Dispatch<SetStateAction<TeacherReview[]>>;postponements:PostponementRequest[];setPostponements:Dispatch<SetStateAction<PostponementRequest[]>>;chatThreads:Record<string,string[]>;setChatThreads:Dispatch<SetStateAction<Record<string,string[]>>>;wirdEntries:WirdEntry[];setWirdEntries:Dispatch<SetStateAction<WirdEntry[]>>;attendance:AttendanceRecord[];people:AcademyPerson[];invoices:AcademyInvoice[];setInvoices:Dispatch<SetStateAction<AcademyInvoice[]>>;certificates:AcademyCertificate[]}) {
 useAcademyLanguage()

 const [searchParams,setSearchParams]=useSearchParams()
 const tab=searchParams.get('tab')||'home'
 const setTab=(next:string)=>setSearchParams(next==='home'?{}:{tab:next})
 const [message,setMessage]=useState('')
 const [profileName]=useState(user.name)
 const mySessions=sessions.filter(s=>personReferenceMatches(s.student,s.studentId,user.id,'طالب',people)||(s.students||[]).some((name,index)=>personReferenceMatches(name,s.studentIds?.[index],user.id,'طالب',people))).filter(s=>!isUnapprovedDemoSessionTitle(s.title)).sort((a,b)=>sessionStartEpoch(a)-sessionStartEpoch(b))
 const upcomingStudentSessions=getUpcomingSessions(mySessions)
 const chatTeachers=Array.from(new Map(mySessions.filter(session=>session.status!=='cancelled').map(session=>people.find(person=>person.role==='معلم'&&personReferenceMatches(session.teacher,session.teacherId,person.id,'معلم',people))).filter((person):person is AcademyPerson=>Boolean(person)).map(person=>[person.id,person])).values())
 const [selectedChatTeacherId,setSelectedChatTeacherId]=useState('')
 const chatTeacher=chatTeachers.find(person=>person.id===selectedChatTeacherId)||chatTeachers[0]
 const studentChatKey=`${user.id}:${chatTeacher?.id||'unassigned'}`
 const sent=chatThreads[studentChatKey]||[]
 useEffect(()=>{if(!chatTeachers.some(person=>person.id===selectedChatTeacherId))setSelectedChatTeacherId(chatTeachers[0]?.id||'')},[chatTeachers.map(person=>person.id).join('|'),selectedChatTeacherId])
 const nextSession=upcomingStudentSessions[0]
 const completedSessions=mySessions.filter(s=>s.status==='completed')
 const myAssessments=assessments.filter(a=>a.studentId===user.id&&!isUnapprovedDemoAssessment(a))
 const myWirdEntries=wirdEntries.filter(entry=>entry.studentId===user.id&&!isUnapprovedDemoWirdEntry(entry))
 const myAttendance=attendance.filter(a=>a.studentId===user.id)
 const attendanceRate=myAttendance.length?Math.round(myAttendance.filter(a=>a.status==='present'||a.status==='late').length/myAttendance.length*100):0
 const myPostponements=dedupePostponementRequests(postponements.filter(r=>personReferenceMatches(r.student,r.studentId,user.id,'طالب',people)))
 const achievements=[
  {id:'first-wird',title:uiText('أول ورد','First Wird'),detail:uiText('سجّلت وردك الأول','Recorded your first Wird'),earned:myWirdEntries.length>=1},
  {id:'wird-week',title:uiText('أسبوع من الورد','A week of Wird'),detail:uiText('سجّلت ٧ أوراد أو أكثر','Recorded at least 7 Wird entries'),earned:myWirdEntries.length>=7},
  {id:'attendance-keeper',title:uiText('مواظب على الحضور','Attendance keeper'),detail:uiText('حضرت ٥ حصص بنسبة ٩٠٪ أو أكثر','Attended at least 5 classes with 90% attendance'),earned:myAttendance.length>=5&&attendanceRate>=90},
  {id:'ten-classes',title:uiText('عشر حصص مكتملة','10 completed classes'),detail:uiText('أكملت ١٠ حصص','Completed 10 classes'),earned:completedSessions.length>=10}
 ]

 const [requestSessionId,setRequestSessionId]=useState(''),[proposedDate,setProposedDate]=useState(''),[proposedTime,setProposedTime]=useState(''),[requestReason,setRequestReason]=useState(''),[requestError,setRequestError]=useState(''),[requestSuccess,setRequestSuccess]=useState(''),[requestBusy,setRequestBusy]=useState(false)
 async function submitPostponement(event:FormEvent){
  event.preventDefault();setRequestError('');setRequestSuccess('');
  const session=mySessions.find(s=>s.id===requestSessionId)||upcomingStudentSessions.find(s=>s.status==='planned');
  if(!session||!proposedDate||!proposedTime||!requestReason.trim())return;
  if(academyDateTimeEpoch(proposedDate,proposedTime,session.academyTimezone)<=Date.now()){setRequestError(uiText('اختر موعدًا بديلًا في المستقبل.','Choose an alternative date and time in the future.'));return}
  if(myPostponements.some(r=>r.sessionId===session.id&&r.status==='pending')){setRequestError(uiText('يوجد بالفعل طلب تأجيل معلق لهذه الحصة.','A reschedule request is already pending for this class.'));return}
  if(hasScheduleConflict(sessions,{teacher:session.teacher,teacherId:session.teacherId,students:[user.name],studentIds:[user.id],date:proposedDate,time:proposedTime,duration:session.duration,academyTimezone:session.academyTimezone},session.id)){setRequestError(uiText('الموعد البديل يتعارض مع حصة أخرى لك أو للمعلم.','The proposed time conflicts with another class for you or the teacher.'));return}
  const draft={id:crypto.randomUUID(),sessionId:session.id,student:user.name,studentId:user.id,sessionTitle:session.title,originalDate:session.date,originalTime:session.time,proposedDate,proposedTime,reason:requestReason.trim(),status:'pending' as const,reviewNote:'',createdAt:new Date().toISOString()};
  setRequestBusy(true);
  try{
   if(!user.authUserId)throw new Error(uiText('إرسال طلب التأجيل يحتاج إلى حساب أكاديمية مسجل. طلب العرض التجريبي لا يصل إلى الإدارة.','A signed-in academy account is required. Demo requests are not sent to the administrator.'));
   const saved=await createAcademyPostponementRequest({sessionId:session.id,proposedDate,proposedTime,academyTimezone:session.academyTimezone||academyTimezone||'Africa/Cairo',reason:requestReason.trim()});
   setPostponements(rows=>dedupePostponementRequests([{...draft,id:saved.id,createdAt:saved.createdAt},...rows]));
   setRequestSuccess(uiText('تم إرسال طلب التأجيل للإدارة بنجاح.','Your postponement request was sent to the administrator.'));
   setRequestReason('');
  }catch(error){setRequestError(friendlyUiError(error,uiText('تعذر إرسال الطلب للإدارة. حاول مرة أخرى.','Could not send the request to the academy. Please try again.')))}
  finally{setRequestBusy(false)}
 }
 return <>
 {tab==='home'&&<section className="overview-compact student-overview">
 <header className="compact-heading"><div><span className="eyebrow">{uiText('مساحة الطالب','Student space')}</span><h1>{uiText('أهلًا','Welcome')} {user.name.split(' ')[0]}</h1><p>{uiText('ملخص رحلتك التعليمية.','Your learning journey.')}</p></div></header>
 <WirdRoleHero role="student"/>
 <section className="compact-card compact-focus"><div className="compact-card-head"><h2>{uiText('الحصة القادمة','Next class')}</h2><button className="plain-link" onClick={()=>setTab('calendar')}>{uiText('التقويم','Calendar')}</button></div>{nextSession?<div className="compact-focus-line"><b>{safeClassTitle(nextSession.title)}</b><span>{sessionDateLabel(nextSession.date)} · {formatTime(nextSession.time)}</span><SessionCountdown session={nextSession}/><div className="compact-session-actions"><Link className="compact-join" to={`/student/session/${nextSession.id}`}>{uiText('تفاصيل الحصة','Class details')}</Link><MeetingJoinControl session={nextSession} role="student"/></div></div>:<ScheduleWaitingState role="student" context="next-class"/>}{myAssessments[0]&&<p className="compact-feedback"><b>{uiText('آخر تقييم:','Latest assessment:')}</b> {assessmentResultLabel(myAssessments[0].score)} · {myAssessments[0].note}</p>}</section>
 <W key={user.id} entries={myWirdEntries} assessments={myAssessments} studentId={user.id} academyTimezone={academyTimezone}/>
 <div className="compact-stats"><article><small>{uiText('الحصص القادمة','Upcoming classes')}</small><b>{formatLocaleDigits(upcomingStudentSessions.length)}</b></article><article><small>{uiText('الحضور','Attendance')}</small><b><NumericValue>{formatLocaleDigits(attendanceRate)}٪</NumericValue></b></article><article><small>{uiText('الأوراد','Wird entries')}</small><b>{formatLocaleDigits(myWirdEntries.length)}</b></article></div>
 <div className="overview-dashboard-grid"><article className="overview-dashboard-card"><small>{uiText('الحصص المكتملة','Completed classes')}</small><b>{formatLocaleDigits(completedSessions.length)}</b><span>{uiText('من','of')} {formatLocaleDigits(mySessions.length)} {uiText('حصة مسجلة','registered classes')}</span></article><article className="overview-dashboard-card"><small>{uiText('التقييمات','Assessments')}</small><b>{formatLocaleDigits(myAssessments.length)}</b><span>{myAssessments[0]?uiText('آخر تقييم: ','Latest assessment: ')+assessmentResultLabel(myAssessments[0].score):uiText('لم يسجل تقييم بعد','No assessment recorded yet')}</span></article></div>
 <section className="compact-card achievement-section" aria-labelledby="student-achievements-title"><div className="compact-card-head"><h2 id="student-achievements-title">{uiText('إنجازاتك وشاراتك','Your achievements and badges')}</h2><span className="achievement-count">{formatLocaleDigits(achievements.filter(item=>item.earned).length)} / {formatLocaleDigits(achievements.length)}</span></div><div className="achievement-grid">{achievements.map(item=><article key={item.id} className={`achievement-card ${item.earned?'earned':'locked'}`} aria-label={item.title+' · '+(item.earned?uiText('مكتسب','Earned'):uiText('لم يكتسب بعد','Not earned yet'))}><span className="achievement-icon"><Award size={18}/></span><div><b>{item.title}</b><small>{item.detail}</small></div><span className="achievement-state">{item.earned?uiText('مكتسبة','Earned'):uiText('مستمرة','In progress')}</span></article>)}</div></section>
</section>}{tab==='profile'&&<AcademicProfile role="student" initialName={profileName} username={user.username} userId={user.id} accountUserId={user.authUserId||user.id} academyTimezone={academyTimezone||mySessions.find(session=>session.academyTimezone)?.academyTimezone} stats={{studentProgress:(()=>{const eligible=mySessions.filter(s=>s.status!=='cancelled'&&s.date<=dateKey(new Date()));return eligible.length?Math.round(completedSessions.length/eligible.length*100):0})(),attendanceRate}} academicData={{sessions:mySessions,attendance:myAttendance,assessments:myAssessments,certificates:certificates.filter(record=>personReferenceMatches(record.student,record.studentId,user.id,'طالب',people)),people}}/>}
 {tab==='calendar'&&<><PageTitle eyebrow={uiText('مواعيدك','Your schedule')} title={uiText('الكاليندر','Calendar')} desc={uiText('جدول الحصص المسجلة لك لدى الأكاديمية.','Your classes scheduled by the academy.')}/><CalendarView sessions={mySessions} role={user.role} academyTimezone={academyTimezone}/></>}
 {tab==='classes'&&<><PageTitle eyebrow={uiText('التعلم والمتابعة','Learning and progress')} title={uiText('حصصي','My classes')} desc={uiText('الحصص القادمة والسابقة المسجلة على حسابك.','Your upcoming and previous scheduled classes.')}/><Panel title={uiText('الحصص القادمة','Upcoming classes')}>{upcomingStudentSessions.map(s=><ClassRow key={s.id} day={sessionDateLabel(s.date)} title={safeClassTitle(s.title)} time={formatTime(s.time)+' · '+s.duration+' '+uiText('دقيقة','min')} status={sessionStatusLabel(s.status)} action={<Link className="session-control-btn" to={`/student/session/${s.id}`}>{uiText('تفاصيل الحصة','Class details')} <ArrowLeft size={14}/></Link>}/>)}{!upcomingStudentSessions.length&&<ScheduleWaitingState role="student" context="classes"/>}</Panel><Panel title={uiText('الحصص السابقة','Previous classes')}>{mySessions.filter(s=>s.status==='completed'||s.status==='cancelled').map(s=><ClassRow key={s.id} day={sessionDateLabel(s.date)} title={safeClassTitle(s.title)} time={formatTime(s.time)+' · '+s.duration+' '+uiText('دقيقة','min')} status={sessionStatusLabel(s.status)}/>)}{!mySessions.some(s=>s.status==='completed'||s.status==='cancelled')&&<WirdEmpty title={uiText('لا توجد حصص سابقة','No previous classes')} desc={uiText('ستظهر الحصص بعد إتمامها.','Completed classes will appear here.')}/>}</Panel><Panel title={uiText('تقييم المعلم','Teacher reviews')}>{completedSessions.length?completedSessions.map(session=><StudentTeacherReview key={session.id} session={session} user={user} review={teacherReviews.find(review=>review.sessionId===session.id&&(review.studentId===user.id||review.student===user.name))} onSubmitted={review=>setTeacherReviews(rows=>[review,...rows.filter(item=>item.id!==review.id)])}/>):<WirdEmpty title={uiText('لا توجد حصص مكتملة بعد','No completed classes yet')} desc={uiText('يمكنك تقييم معلمك بعد اكتمال الحصة.','You can review your teacher after a class is completed.')}/>}</Panel><Panel title={uiText('طلب تأجيل حصة','Request a class postponement')}>{upcomingStudentSessions.some(s=>s.status==='planned')?<details className="form-disclosure"><summary>{uiText('طلب تأجيل حصة','Request a class postponement')}</summary><form className="admin-form" onSubmit={submitPostponement}><label>{uiText('الحصة','Class')}<select required value={requestSessionId||upcomingStudentSessions.find(s=>s.status==='planned')?.id||''} onChange={e=>setRequestSessionId(e.target.value)}>{upcomingStudentSessions.filter(s=>s.status==='planned').map(s=><option key={s.id} value={s.id}>{safeClassTitle(s.title)} · {sessionDateLabel(s.date)}</option>)}</select></label><label>{uiText('التاريخ البديل','Proposed date')}<input type="date" required min={new Date().toISOString().slice(0,10)} value={proposedDate} onChange={e=>setProposedDate(e.target.value)}/></label><label>{uiText('الوقت البديل','Proposed time')}<input type="time" required value={proposedTime} onChange={e=>setProposedTime(e.target.value)}/></label><label>{uiText('سبب التأجيل','Reason for postponement')}<textarea required value={requestReason} onChange={e=>setRequestReason(e.target.value)} placeholder={uiText('اكتب سبب طلب التأجيل.','Explain why you are requesting a postponement.')}/></label>{requestError&&<small className="form-hint" role="alert">{requestError}</small>}{requestSuccess&&<small className="postponement-success" role="status">{requestSuccess}</small>}<Button type="submit" disabled={requestBusy}>{requestBusy?uiText('جارٍ الإرسال…','Sending…'):uiText('إرسال طلب التأجيل','Send postponement request')} <CalendarClock size={16}/></Button></form></details>:<ScheduleWaitingState role="student" context="postponement"/>}{myPostponements.length>0&&<div className="student-request-history"><b>{uiText('طلباتك السابقة','Your previous requests')}</b>{myPostponements.map(r=><div key={r.id}><span>{safeClassTitle(r.sessionTitle)} · {sessionDateLabel(r.proposedDate)} {r.proposedTime}</span><small className={r.status==='pending'?'pending-text':r.status==='approved'?'approved-text':'rejected-text'}>{r.status==='pending'?uiText('بانتظار الإدارة','Awaiting admin review'):r.status==='approved'?uiText('تمت الموافقة','Approved'):uiText('تم الرفض','Rejected')}</small>{r.reviewNote&&<p className="student-request-reply">{uiText('رد الإدارة: ','Administration reply: ')}{r.reviewNote}</p>}</div>)}</div>}</Panel></>}
 {tab==='journal'&&<><PageTitle eyebrow={uiText('رحلة الحفظ','Memorization journey')} title={uiText('سجل الورد','Wird journal')} desc={uiText('أضف وردك اليومي وتابع التسميع والملاحظات والواجبات.','Add your daily Wird and track recitations, notes, and homework.')}/><Journal entries={myWirdEntries} setEntries={setWirdEntries} studentName={user.name} academyTimezone={academyTimezone||sessions.find(session=>session.academyTimezone)?.academyTimezone}/></>}
 {tab==='evaluations'&&<><PageTitle eyebrow={uiText('متابعة مستواك','Track your progress')} title={uiText('التقييمات','Assessments')} desc={uiText('هنا تظهر تقييمات معلمك المسجلة بعد الحصص؛ لا يتيح حساب الطالب إنشاء أو تعديل تقييم أكاديمي.','Your teacher’s assessments appear here after classes. Student accounts cannot create or edit academic assessments.')}/><Panel title={uiText('تقييمات المعلم','Teacher assessments')}>{myAssessments.length?myAssessments.map(a=><div className="review-item" key={a.id}><span className="status done">{assessmentResultLabel(a.score)}</span><b>{safeClassTitle(a.sessionTitle)}</b><p>{a.note}</p><div className="assessment-scores"><span>{uiText('الحفظ','Memorization')} <ScoreValue value={a.memorization}/></span><span>{uiText('التجويد','Tajweed')} <ScoreValue value={a.tajweed}/></span><span>{uiText('الطلاقة','Fluency')} <ScoreValue value={a.fluency}/></span><span>{uiText('التركيز','Focus')} <ScoreValue value={a.focus}/></span></div>{a.homework&&<small>{uiText('الواجب القادم:','Next assignment:')} {visibleHomeworkTitle(a.homework)}</small>}<small><DateValue value={a.date}/> · {a.teacher}</small></div>):<WirdEmpty title={uiText('لا توجد تقييمات بعد','No assessments yet')} desc={uiText('سيظهر تقييم المعلم هنا بعد تسجيله.','Your teacher’s assessment will appear here once recorded.')}/>}</Panel></>}
 {tab==='payments'&&<StudentPayments studentId={user.id} people={people} invoices={invoices} setInvoices={setInvoices}/>}
 {tab==='certificates'&&<StudentCertificates studentId={user.id} people={people} certificates={certificates}/>}
 {tab==='chat'&&<section className="chat-workspace"><PageTitle eyebrow={uiText('التواصل','Communication')} title={uiText('الشات','Chat')} desc={uiText('تواصل مع معلمك بخصوص الحصص والورد.','Contact your teacher about classes and Wird.')}/>{chatTeachers.length>1&&<label className="chat-contact-picker">{uiText('المعلم','Teacher')}<select value={chatTeacher?.id||''} onChange={e=>setSelectedChatTeacherId(e.target.value)}>{chatTeachers.map(person=><option key={person.id} value={person.id}>{person.name}</option>)}</select></label>}<Chat messages={sent} setMessages={update=>setChatThreads(rows=>({...rows,[studentChatKey]:typeof update==='function'?update(rows[studentChatKey]||[]):update}))} message={message} setMessage={setMessage} contactName={chatTeacher?.name||'المعلم المسؤول'} senderName={user.name} senderRole="student" studentId={user.id} teacherId={chatTeacher?.id} authenticated={Boolean(user.authUserId)}/></section>}
 </>
}

function ClassRow({day,title,time,status,action}:{day:string;title:string;time:string;status:string;action?:ReactNode}){return <div className="class-row"><div className="class-date"><CalendarDays size={18}/><span>{day}</span></div><div className="class-info"><b>{title}</b><small><Clock3 size={13}/>{time}</small></div><span className={`status ${status==='مكتملة'?'done':''}`}>{status}</span>{action}</div>}
function SessionCountdown({session}:{session:SessionRecord}){
 const [now,setNow]=useState(()=>Date.now());
 useEffect(()=>{const timer=window.setInterval(()=>setNow(Date.now()),1000);return()=>window.clearInterval(timer)},[]);
 const remaining=Math.max(0,sessionStartEpoch(session)-now);
 const totalSeconds=Math.floor(remaining/1000);
 const days=Math.floor(totalSeconds/86400),hours=Math.floor(totalSeconds%86400/3600),minutes=Math.floor(totalSeconds%3600/60),seconds=totalSeconds%60;
 const duration=days>0?uiText(`متبقي ${formatLocaleDigits(days)} يوم و${formatLocaleDigits(hours)} ساعة`,`${days}d ${hours}h remaining`):hours>0?uiText(`متبقي ${formatLocaleDigits(hours)} س و${formatLocaleDigits(minutes)} د`,`${hours}h ${minutes}m remaining`):uiText(`متبقي ${formatLocaleDigits(minutes)} د و${formatLocaleDigits(seconds)} ث`,`${minutes}m ${seconds}s remaining`);
 return <span className="session-countdown" role="timer" aria-label={uiText('الوقت المتبقي للحصة','Time until class')}>{remaining===0?uiText('موعد الحصة الآن','Class time is now'):duration}</span>;
}
function TeacherAvailabilityEditor({enabled}:{enabled:boolean}){
 const [slots,setSlots]=useState<Array<{weekday:number;startsLocal:string;endsLocal:string}>>([]);
 const [timezone,setTimezone]=useState('Africa/Cairo');
 const [loading,setLoading]=useState(true),[saving,setSaving]=useState(false),[error,setError]=useState(''),[saved,setSaved]=useState(false);
 useEffect(()=>{
  if(!enabled){setLoading(false);return}
  let active=true;
  setLoading(true);setError('');
  void loadAcademyTeacherAvailability().then(result=>{if(active){setSlots(result.slots.map(({weekday,startsLocal,endsLocal})=>({weekday,startsLocal,endsLocal})));setTimezone(result.timezone);setError('')}}).catch(reason=>{if(active)setError(friendlyUiError(reason,uiText('تعذر تحميل أوقات التوافر. حاول مرة أخرى.','Could not load availability. Please try again.')))}).finally(()=>{if(active)setLoading(false)});
  return()=>{active=false};
 },[enabled]);
 const updateSlot=(index:number,patch:Partial<{weekday:number;startsLocal:string;endsLocal:string}>)=>{setSaved(false);setSlots(rows=>rows.map((row,i)=>i===index?{...row,...patch}:row))};
 const addSlot=(weekday:number)=>{setSaved(false);setSlots(rows=>[...rows,{weekday,startsLocal:'09:00',endsLocal:'17:00'}])};
 const removeSlot=(index:number)=>{setSaved(false);setSlots(rows=>rows.filter((_,i)=>i!==index))};
 async function save(e:FormEvent){e.preventDefault();setSaving(true);setError('');setSaved(false);try{const result=await saveAcademyTeacherAvailability(slots);setSlots(result.map(({weekday,startsLocal,endsLocal})=>({weekday,startsLocal,endsLocal})));setSaved(true)}catch(reason){setError(friendlyUiError(reason,uiText('تعذر حفظ الجدول. راجع الفترات وحاول مرة أخرى.','Could not save the schedule. Review the time windows and try again.')))}finally{setSaving(false)}}
 const englishDays=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
 if(!enabled)return <div className="teacher-availability-coming-soon"><b>{uiText('التوافر الأسبوعي','Weekly availability')}</b><span className="feature-coming-soon">{uiText('قريبًا مع تفعيل الحساب المتصل','Coming soon with a connected account')}</span></div>;
 return <section className="teacher-availability-page"><header className="teacher-availability-heading"><div><b>{uiText('توافر المعلم الأسبوعي','Weekly availability')}</b><p>{uiText('حدد الأيام والفترات التي يمكنك استقبال الحصص خلالها.','Set the days and time windows when you can teach.')}</p></div><small>{uiText('التوقيت المحلي','Local time')}: {timezone}</small></header><form className="teacher-availability-editor" onSubmit={save}>
  {loading?<p className="form-hint" role="status">{uiText('جارٍ تحميل الجدول…','Loading schedule…')}</p>:<div className="teacher-availability-days">{weekDays.map((day,weekday)=><section className="teacher-availability-day" key={weekday}><b>{uiText(day,englishDays[weekday])}</b>{slots.map((slot,index)=>slot.weekday===weekday?<div className="teacher-availability-window" key={weekday+'-'+index}><label>{uiText('من','From')}<input type="time" value={slot.startsLocal} onChange={event=>updateSlot(index,{startsLocal:event.target.value})}/></label><label>{uiText('إلى','To')}<input type="time" value={slot.endsLocal} onChange={event=>updateSlot(index,{endsLocal:event.target.value})}/></label><button type="button" className="availability-remove" onClick={()=>removeSlot(index)} aria-label={uiText('حذف الفترة','Remove time window')}><X size={15}/></button></div>:null)}<button type="button" className="availability-add" onClick={()=>addSlot(weekday)}>{uiText('إضافة فترة','Add time window')}</button></section>)}</div>}
  {error&&<p className="form-error" role="alert">{error}</p>}{saved&&<p className="availability-saved" role="status">{uiText('تم حفظ جدول التوافر. ستُرفض الحصص خارج الفترات المحددة.','Availability saved. Sessions outside these windows will be rejected.')}</p>}
  <small className="form-hint">{uiText('أضف فترة واحدة على الأقل لتفعيل التحقق من التوافر عند جدولة الحصص. لا يمكن حفظ جدول فارغ لأنه سيترك المواعيد بلا قيود. الفترات المتداخلة أو غير الصحيحة لن تُحفظ.','Add at least one window to enforce availability when scheduling. An empty schedule cannot be saved because it would leave bookings unrestricted. Overlapping or invalid windows cannot be saved.')}</small>
  <button className="btn btn-primary" type="submit" disabled={loading||saving||slots.length===0}>{saving?uiText('جارٍ الحفظ…','Saving…'):uiText('حفظ جدول التوافر','Save availability')}</button>
 </form></section>
}
function MeetingJoinControl({session,role,presentation='inline'}:{session:SessionRecord;role?:User['role'];presentation?:'inline'|'card'}){
 const [verification,setVerification]=useState<MeetingVerificationState>({verified:false,configured:null,provider:null,joinUrl:null,serverNow:null});
 const [,setTick]=useState(0),serverReceivedAt=useRef(0);
 useEffect(()=>{
  if(session.mode==='in_person'||!isAcademyAuthConfigured()||isAcademyDemoMode())return;
  let active=true;
  const verify=async()=>{try{const result=await verifyAcademySessionMeetingJoin(session.id);if(active){serverReceivedAt.current=performance.now();setVerification({verified:result.eligible,configured:result.configured,provider:result.provider,joinUrl:result.joinUrl,serverNow:result.serverNow})}}catch{if(active)setVerification({verified:false,configured:null,provider:null,joinUrl:null,serverNow:null})}};
  void verify();const timer=window.setInterval(()=>void verify(),30000);return()=>{active=false;window.clearInterval(timer)};
 },[session.id,session.mode,session.status,session.meetingProvider,session.startsAt,session.endsAt]);
 useEffect(()=>{if(!verification.serverNow)return;const timer=window.setInterval(()=>setTick(value=>value+1),1000);return()=>window.clearInterval(timer)},[verification.serverNow]);
 const serverNow=Date.parse(verification.serverNow||'')+Math.max(0,performance.now()-serverReceivedAt.current);
 const remaining=sessionStartEpoch(session)-900000-serverNow;
 const showCountdown=role!=='admin'&&verification.configured===true&&(session.status==='planned'||session.status==='active')&&Number.isFinite(serverNow)&&remaining>0;
 const allowed=role!=='admin'&&canJoinSession(session,verification);
 const label=session.mode==='in_person'?meetingStateLabel(session,verification,role==='admin'):role==='admin'?uiText('متابعة حالة الاجتماع فقط','Meeting status only'):meetingStateLabel(session,verification,false);
 const seconds=Math.max(0,Math.ceil(remaining/1000));
 const countdown=formatLocaleDigits([Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(value=>String(value).padStart(2,'0')).join(':'));
 const statusText=presentation==='card'?<b>{label}</b>:<span className="meeting-status-label">{label}</span>;
 const body=session.mode==='in_person'?statusText:role==='admin'?statusText:allowed?<><span className="meeting-provider-chip">{meetingProviderName(verification.provider||session.meetingProvider||undefined)}</span><a className="session-join-link" href={verification.joinUrl||undefined} target="_blank" rel="noopener noreferrer" aria-label={meetingJoinLabel()}>{meetingJoinLabel()} <Video size={14}/></a>{presentation==='card'&&<span className="meeting-status-label">{uiText('تم التحقق من إتاحة الاجتماع.','Meeting availability verified.')}</span>}</>:showCountdown?<><Clock3 size={18}/><b>{uiText('رابط الاجتماع لم يُفتح بعد','Meeting link is not available yet')}</b><span className="meeting-link-preview" aria-hidden="true">••••••••</span><span className="meeting-status-label">{uiText('يُتاح خلال','Opens in')} · <bdi dir="ltr">{countdown}</bdi></span></>:statusText;
 return presentation==='card'?<div className="meeting-hidden-state" aria-live="polite" data-server-verified={allowed?'true':'false'}>{body}</div>:body;
}
function CalendarView({sessions,role,academyTimezone:academyTimezoneProp}:{sessions:SessionRecord[];role?:User['role'];academyTimezone?:string}){
 const language=readLanguage();
 const locale=language==='en'?'en-US':'ar-EG';
 const tr=(ar:string,en:string)=>language==='en'?en:ar;
 const digits=(value:string|number)=>formatLocaleDigits(value,language);
 const localizedDays=language==='en'?['Sun','Mon','Tue','Wed','Thu','Fri','Sat']:weekDays;
 const formatCalendarDate=(value:Date,options:Intl.DateTimeFormatOptions)=>value.toLocaleDateString(locale,options);
 const formatCalendarSessionDate=(value:string)=>formatCalendarDate(new Date(value+'T12:00:00'),{day:'numeric',month:'short',year:'numeric'});
 const academyTimezone=academyTimezoneProp||sessions.find(s=>s.academyTimezone)?.academyTimezone;
 const today=academyTodayKey(academyTimezone);
 const [selectedDate,setSelectedDate]=useState(today||sessions[0]?.date||'');
 useEffect(()=>{if(!selectedDate){if(today)setSelectedDate(today);else if(sessions[0]?.date)setSelectedDate(sessions[0].date)}},[today,sessions,selectedDate])
 const [layout,setLayout]=useState<'calendar'|'list'>('calendar');
 const [view,setView]=useState<'day'|'week'|'month'>('month');
 const selectedDateValue=selectedDate||sessions[0]?.date||'';
 const selected=new Date((selectedDateValue||'2000-01-01')+'T12:00:00');
 const monthStart=new Date(selected.getFullYear(),selected.getMonth(),1),monthCount=new Date(selected.getFullYear(),selected.getMonth()+1,0).getDate(),monthFirst=monthStart.getDay();
 const monthDays=Array.from({length:monthFirst+monthCount},(_,i)=>i<monthFirst?null:i-monthFirst+1);
 const weekStart=new Date(selected);weekStart.setDate(selected.getDate()-selected.getDay());
 const weekDates=Array.from({length:7},(_,i)=>{const d=new Date(weekStart);d.setDate(weekStart.getDate()+i);return d});
 const visibleDates=view==='day'?[selected]:view==='week'?weekDates:Array.from({length:monthCount},(_,i)=>new Date(selected.getFullYear(),selected.getMonth(),i+1));
 const eventDates=new Set(sessions.map(s=>s.date));
 const selectedSessions=sessions.filter(s=>s.date===selectedDateValue).sort((a,b)=>sessionStartEpoch(a)-sessionStartEpoch(b));
 const upcomingSessions=getUpcomingSessions(sessions);
 const hasUpcomingSessions=upcomingSessions.length>0;
 const listSessions=upcomingSessions.filter(s=>s.date>=selectedDateValue);
 function shift(direction:number){const d=new Date(selected);if(view==='month'){const day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+direction);d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()))}else d.setDate(d.getDate()+direction*(view==='week'?7:1));setSelectedDate(dateKey(d))}
 function renderEvents(rows:SessionRecord[]){return rows.length?rows.map(s=><div className="calendar-event" key={s.id} data-session-id={s.id}><span className="event-time"><bdi dir="ltr">{digits(s.time)}</bdi></span><div className="calendar-event-info"><b>{safeClassTitle(s.title)}</b><small>{s.groupName||uiText('حصة فردية','Individual lesson')} · {s.teacher||uiText('المعلم غير محدد','Teacher not assigned')} · {s.duration!=null?digits(s.duration):uiText('المدة غير محددة','Duration not set')} {s.duration!=null?uiText('دقيقة','min'):''} · {sessionModeLabel(s.mode)==='أونلاين'?uiText('أونلاين','Online'):sessionModeLabel(s.mode)==='هجين'?uiText('هجين','Hybrid'):uiText('حضوري','In person')}</small><MeetingJoinControl session={s} role={role}/></div><span className={'status '+(s.status==='completed'?'done':s.status==='active'?'pending':'')}>{s.status==='completed'?uiText('مكتملة','Completed'):s.status==='active'?uiText('جارية','In progress'):s.status==='cancelled'?uiText('ملغاة','Cancelled'):uiText('مجدولة','Scheduled')}</span></div>):<WirdEmpty title={uiText('لا توجد حصص في هذا اليوم','No classes on this day')} desc={uiText('اختر يومًا آخر أو راجع جدول الحلقة.','Choose another day or check the group schedule.')}/>}
 if(!selectedDateValue)return <div className="calendar-layout">{!hasUpcomingSessions&&(role==='teacher'||role==='student')&&<ScheduleWaitingState role={role} context="calendar"/>}<p className="form-hint" role="status">{tr('توقيت الأكاديمية غير متاح؛ لن نستخدم توقيت جهازك لعرض التقويم.','Academy timezone is unavailable; the device timezone will not be used for the calendar.')}</p></div>;
 return <div className="calendar-layout">{layout==='calendar'&&(role==='teacher'||role==='student')&&!hasUpcomingSessions&&<ScheduleWaitingState role={role} context="calendar"/>}{!today&&<p className="form-hint" role="status">{tr('توقيت الأكاديمية غير متاح؛ يعرض التقويم تواريخ الحصص المسجلة فقط.','Academy timezone is unavailable; showing saved class dates only.')}</p>}
  <Panel title={formatCalendarDate(selected,{month:'long',year:'numeric'})} extra={<div className="calendar-controls"><button onClick={()=>shift(-1)} aria-label={uiText('السابق','Previous')}>‹</button><button className="calendar-today-btn" disabled={!today} onClick={()=>{if(today)setSelectedDate(today)}}>{uiText('اليوم','Today')}</button><button onClick={()=>shift(1)} aria-label={uiText('التالي','Next')}>›</button></div>}>
   <div className="calendar-toolbar"><div className="calendar-view-tabs"><button className={layout==='calendar'?'active':''} onClick={()=>setLayout('calendar')}>{uiText('تقويم','Calendar')}</button><button className={layout==='list'?'active':''} onClick={()=>setLayout('list')}>{uiText('قائمة','List')}</button></div>{layout==='calendar'&&<div className="calendar-view-tabs">{(['day','week','month'] as const).map(v=><button key={v} className={view===v?'active':''} onClick={()=>setView(v)}>{v==='day'?uiText('يومي','Day'):v==='week'?uiText('أسبوعي','Week'):uiText('شهري','Month')}</button>)}</div>}</div>
   {layout==='calendar'&&view==='month'&&<div className="calendar-grid">{localizedDays.map(d=><b key={d}>{d}</b>)}{monthDays.map((day,index)=>day===null?<span key={'blank-'+index}/>:<button key={dateKey(new Date(selected.getFullYear(),selected.getMonth(),day))} className={(selected.getDate()===day?'picked ':'')+(eventDates.has(dateKey(new Date(selected.getFullYear(),selected.getMonth(),day)))?'has-event':'')} onClick={()=>setSelectedDate(dateKey(new Date(selected.getFullYear(),selected.getMonth(),day)))}>{formatLocaleDigits(day,language)}{eventDates.has(dateKey(new Date(selected.getFullYear(),selected.getMonth(),day)))&&<i aria-hidden="true"/>}</button>)}</div>}
   {layout==='calendar'&&view==='week'&&<div className="calendar-week-strip">{weekDates.map(d=><button key={dateKey(d)} className={dateKey(d)===selectedDate?'picked':''} onClick={()=>setSelectedDate(dateKey(d))}><small>{formatCalendarDate(d,{weekday:'short'})}</small><b>{digits(d.getDate())}</b><i aria-hidden="true">{eventDates.has(dateKey(d))?'•':''}</i></button>)}</div>}
   {layout==='calendar'&&view==='day'&&<div className="calendar-day-heading"><b>{formatCalendarDate(selected,{weekday:'long',day:'numeric',month:'long'})}</b><span>{digits(selectedSessions.length)} {uiText('حصة','classes')}</span></div>}
  </Panel>
  {layout==='list'?<Panel title={uiText('الحصص القادمة','Upcoming classes')}>{listSessions.length?listSessions.map(s=><div className="calendar-list-row" key={s.id}><b>{formatCalendarSessionDate(s.date)}</b>{renderEvents([s])}</div>):!hasUpcomingSessions&&(role==='teacher'||role==='student')?<ScheduleWaitingState role={role} context="calendar"/>:<WirdEmpty title={uiText('لا توجد حصص قادمة','No upcoming classes')} desc={uiText('لا توجد حصص بعد التاريخ المحدد.','There are no classes after the selected date.')}/>}</Panel>:view==='month'?<Panel title={uiText('مواعيد ','Schedule for ')+formatCalendarDate(selected,{day:'numeric',month:'long'})}>{renderEvents(selectedSessions)}</Panel>:<Panel title={view==='day'?tr('مواعيد اليوم',"Today's schedule"):tr('مواعيد الأسبوع',"This week's schedule")}>{visibleDates.map(d=>{const key=dateKey(d),rows=sessions.filter(s=>s.date===key).sort((a,b)=>a.time.localeCompare(b.time));return <div className="calendar-date-group" key={key}><h4>{formatCalendarDate(d,{weekday:'long',day:'numeric',month:'long'})}</h4>{rows.length?renderEvents(rows):<small className="form-hint">{uiText('لا توجد حصص','No classes')}</small>}</div>})}</Panel>}
 </div>
}
const visibleHomeworkTitle=(title:string)=>title.replace(/^\s*DEMO\s*•\s*/i,'');
function isUnapprovedDemoAssessment(assessment:TeacherAssessment){const content=[assessment.note,assessment.homework].filter(Boolean).join(' ');return /\bDEMO\b/i.test(content)&&/(فقط|غير معتمد|ليس تقييمًا فعليًا|not an actual assessment|not approved)/i.test(content)}
function isUnapprovedDemoWirdEntry(entry:WirdEntry){const content=[entry.n,entry.h].filter(Boolean).join(' ');return /\bDEMO\b/i.test(content)&&/(فقط|غير معتمد|ليس تقييمًا حقيقيًا|ليس تقييمًا فعليًا|not an actual assessment|not approved|training record)/i.test(content)}
function assessmentResultLabel(value:string){const aliases:Record<string,{ar:string;en:string}>={revision:{ar:'مراجعة',en:'Revision'},submitted:{ar:'تم الإرسال',en:'Submitted'},pending:{ar:'بانتظار تقييم المعلم',en:'Awaiting teacher review'}};const labels:Record<string,{ar:string;en:string}>={'ممتاز':{ar:'ممتاز',en:'Excellent'},'جيد جدًا':{ar:'جيد جدًا',en:'Very good'},'جيد':{ar:'جيد',en:'Good'},'يحتاج متابعة':{ar:'يحتاج متابعة',en:'Needs follow-up'},'Excellent':{ar:'ممتاز',en:'Excellent'},'Very good':{ar:'جيد جدًا',en:'Very good'},'Good':{ar:'جيد',en:'Good'},'Needs follow-up':{ar:'يحتاج متابعة',en:'Needs follow-up'}};const entry=labels[value]||aliases[value.toLowerCase()];return entry?(readLanguage()==='en'?entry.en:entry.ar):value}
function Journal({entries,setEntries,studentName,academyTimezone}:{entries:WirdEntry[];setEntries:Dispatch<SetStateAction<WirdEntry[]>>;studentName:string;academyTimezone?:string}){
 const [surah,setSurah]=useState('سورة الفاتحة'),[range,setRange]=useState('الآيات ١–٥'),[note,setNote]=useState('');
 const today=academyTodayKey(academyTimezone);
 function add(e:FormEvent){e.preventDefault();if(!today)return;const normalizedRange=normalizeVerseRange(range,readLanguage());setEntries(rows=>[{id:crypto.randomUUID(),student:studentName,d:today,s:surah,r:normalizedRange,v:'بانتظار تقييم المعلم',n:note,h:''},...rows]);setRange(normalizedRange);setNote('')}
 return <><details className="form-disclosure"><summary>{uiText('إضافة ورد جديد','Add new Wird')}</summary><form className="panel admin-form" onSubmit={add}><h3><BookMarked size={18}/> {uiText('إضافة ورد جديد','Add new Wird')}</h3>{!today&&<small className="form-hint" role="status">{uiText('توقيت الأكاديمية غير متاح؛ لا يمكن تسجيل تاريخ الورد بأمان الآن.','Academy timezone is unavailable; a journal date cannot be recorded safely right now.')}</small>}<label>{uiText('السورة','Surah')}<input required value={surah} onChange={e=>setSurah(e.target.value)}/></label><label>{uiText('الآيات أو الجزء','Verses or Juz')}<input required className="verse-range-input" dir="rtl" inputMode="text" value={range} onChange={e=>setRange(normalizeVerseRange(e.target.value,readLanguage()))} onBlur={()=>setRange(normalizeVerseRange(range))}/></label><label>{uiText('ملاحظات الطالب','Student notes')}<textarea value={note} onChange={e=>setNote(e.target.value)} placeholder={uiText('كيف كان التسميع؟ ما المواضع التي تحتاج مراجعة؟','How did the recitation go? Which passages need more review?')}/></label><Button type="submit" disabled={!today}>{uiText('إضافة إلى السجل','Add to journal')} <Plus size={16}/></Button></form></details><div className="journal-list">{entries.length?entries.map((x,i)=><article className="journal-card" key={x.id||i}><div className="journal-card-top"><span className="journal-date">{uiText('ورد مسجل','Wird entry')}</span><span className="status done">{assessmentResultLabel(x.v)}</span></div><h3>{x.s} <small><bdi className="verse-range" dir="ltr">{normalizeVerseRange(x.r,readLanguage())}</bdi></small></h3><p>{x.n}</p><div className="homework"><ClipboardList size={16}/><span><b>{uiText('الواجب:','Homework:')}</b> {normalizeJournalText(x.h,readLanguage())||uiText('يحدده المعلم بعد المراجعة','To be assigned by the teacher after review')}</span></div></article>):<WirdEmpty title={uiText('سجل الورد فارغ','Wird journal is empty')} desc={uiText('أضف وردك اليومي لتظهر متابعتك هنا.','Add your daily Wird to see your progress here.')}/>}</div></>}
function StudentTeacherReview({session,user,review,onSubmitted}:{session:SessionRecord;user:User;review?:TeacherReview;onSubmitted:(review:TeacherReview)=>void}){
 const [open,setOpen]=useState(false),[rating,setRating]=useState('5'),[comment,setComment]=useState(''),[saving,setSaving]=useState(false),[error,setError]=useState('')
 async function submit(event:FormEvent){
  event.preventDefault();if(!session.teacherId||saving)return
  setSaving(true);setError('')
  try{
   const result=await submitAcademyTeacherReview({sessionId:session.id,studentId:user.id,teacherId:session.teacherId,rating:Number(rating),comment})
   onSubmitted({id:result.id,student:user.name,studentId:user.id,teacher:session.teacher,teacherId:session.teacherId,sessionId:session.id,sessionTitle:session.title,rating:Number(rating),comment:comment.trim(),date:result.createdAt,isVisible:false})
   setOpen(false);setComment('')
  }catch(cause){setError(friendlyUiError(cause,uiText('تعذر إرسال التقييم. تأكد من اكتمال الحصة ثم حاول مرة أخرى.','Could not submit the review. Confirm the class is complete and try again.')))}
  finally{setSaving(false)}
 }
 if(review)return <div className="student-review-status"><b>{uiText('تقييم المعلم','Teacher review')} · {session.teacher}</b><span className={review.isVisible?'status done':'status pending'}>{review.isVisible?uiText('معتمد ومرئي','Approved and visible'):uiText('بانتظار اعتماد الإدارة','Awaiting admin approval')}</span>{review.isVisible&&<span className="stars">{'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)}</span>}</div>
 if(!user.authUserId)return <small className="form-hint">{uiText('إرسال تقييم المعلم متاح بعد تسجيل الدخول بحساب أكاديمية فعلي.','Teacher reviews are available after signing in with an authenticated academy account.')}</small>
 if(!session.teacherId)return <small className="form-hint">{uiText('لا يمكن إرسال تقييم دون معلم مسند للحصة.','A review requires the teacher assigned to this class.')}</small>
 const sheet=<details className="lesson-bottom-sheet" open={open}><summary onClick={event=>{event.preventDefault();setOpen(value=>!value)}}><Star size={16}/>{uiText('قيّم معلمك','Rate your teacher')}<span>{session.teacher}</span></summary><div className="lesson-sheet-body"><form className="admin-form" onSubmit={submit}><label>{uiText('التقييم','Rating')}<select value={rating} onChange={event=>setRating(event.target.value)}><option value="5">{uiText('٥ نجوم — ممتاز','5 stars — Excellent')}</option><option value="4">{uiText('٤ نجوم — جيد جدًا','4 stars — Very good')}</option><option value="3">{uiText('٣ نجوم — جيد','3 stars — Good')}</option><option value="2">{uiText('نجمتان — يحتاج تحسين','2 stars — Needs improvement')}</option><option value="1">{uiText('نجمة واحدة','1 star')}</option></select></label><label>{uiText('تعليق (اختياري)','Comment (optional)')}<textarea value={comment} maxLength={500} onChange={event=>setComment(event.target.value)} placeholder={uiText('شارك رأيك في الحصة والمعلم.','Share your feedback about the class and teacher.')}/></label>{error&&<small className="form-hint" role="alert">{error}</small>}<button className="quick-save-btn" type="submit" disabled={saving}>{saving?uiText('جارٍ الإرسال…','Submitting…'):uiText('إرسال للمراجعة','Submit for review')}</button><small className="form-hint">{uiText('سيظهر التقييم للآخرين بعد اعتماد إدارة الأكاديمية.','Your review becomes visible to others only after academy admin approval.')}</small></form></div></details>
 return <div className="student-review-status"><b>{uiText('تقييم المعلم','Teacher review')} · {session.teacher}</b><button type="button" className="quick-save-btn" onClick={()=>setOpen(true)}><Star size={14}/> {uiText('قيّم معلمك','Rate your teacher')}</button>{open&&createPortal(sheet,document.body)}</div>
}

function Chat({messages,setMessages,message,setMessage,contactName='الشيخ أحمد عبد الرحمن',senderName,senderRole,studentId,teacherId,authenticated}:{messages:string[];setMessages:Dispatch<SetStateAction<string[]>>;message:string;setMessage:(v:string)=>void;contactName?:string;senderName:string;senderRole:'student'|'teacher';studentId?:string;teacherId?:string;authenticated:boolean}){
 const [syncError,setSyncError]=useState('')
 const [syncReady,setSyncReady]=useState(!authenticated)
 const [sending,setSending]=useState(false)
 const sendingRef=useRef(false)
 const messageIdsRef=useRef(new Set<string>())
 const setMessagesRef=useRef(setMessages)
 useEffect(()=>{setMessagesRef.current=setMessages},[setMessages])
 useEffect(()=>{
  if(authenticated){messageIdsRef.current.clear();setMessagesRef.current([]);setSyncReady(false);setSyncError('')}
  if(!authenticated||!studentId||!teacherId){setSyncReady(!authenticated);return}
  let active=true,loading=false,realtimeReady=false,timer:number|undefined
  let unsubscribe:(()=>void)|undefined
  messageIdsRef.current.clear()
  const refresh=async()=>{if(loading||document.visibilityState==='hidden')return;loading=true;try{const rows=await loadAcademyChatMessages(studentId,teacherId);if(active){messageIdsRef.current=new Set(rows.map(row=>row.id));setMessagesRef.current(rows.map(row=>encodeChatMessage(row.isOwn?senderRole:senderRole==='student'?'teacher':'student',row.isOwn?senderName:contactName,row.body,row.readAt,row.id)));setSyncError('');setSyncReady(true)}}catch(cause){if(active){setSyncError(friendlyUiError(cause,uiText('تعذر مزامنة المحادثة.','Could not sync this conversation.')));setSyncReady(false)}}finally{loading=false}}
  const startFallback=()=>{if(timer===undefined)timer=window.setInterval(()=>{if(!realtimeReady)void refresh()},10000)}
  const onRealtimeStatus=(status:string)=>{if(!active)return;if(status==='SUBSCRIBED'){realtimeReady=true;if(timer!==undefined){window.clearInterval(timer);timer=undefined}setSyncReady(true)}else if(status==='CHANNEL_ERROR'||status==='TIMED_OUT'||status==='CLOSED'){realtimeReady=false;startFallback();void refresh()}}
  void refresh()
  startFallback()
  void subscribeAcademyChatMessages(studentId,teacherId,()=>{if(active)void refresh()},onRealtimeStatus).then(stop=>{if(!active)stop();else unsubscribe=stop}).catch(()=>{if(active)startFallback()})
  const onFocus=()=>{void refresh()}
  window.addEventListener('focus',onFocus)
  return()=>{active=false;if(timer!==undefined)window.clearInterval(timer);unsubscribe?.();window.removeEventListener('focus',onFocus)}
 },[authenticated,studentId,teacherId,senderRole,senderName,contactName])
 async function submit(event:FormEvent){event.preventDefault();const clean=message.trim();if(!clean||sendingRef.current)return
  sendingRef.current=true;setSending(true)
  try{
   if(authenticated){
    if(!studentId||!teacherId)throw new Error(uiText('لا توجد علاقة طالب ومعلم مسندة لهذه المحادثة.','This conversation has no assigned student-teacher relationship.'))
    const sent=await sendAcademyChatMessage({studentId,teacherId,body:clean})
    if(!messageIdsRef.current.has(sent.id)){messageIdsRef.current.add(sent.id);setMessages(rows=>[...rows,encodeChatMessage(senderRole,senderName,sent.body,sent.readAt,sent.id)])}
    setSyncError('');setSyncReady(true);setMessage('')
   }else{
    setMessages(rows=>[...rows,encodeChatMessage(senderRole,senderName,clean)]);setMessage('')
   }
  }catch(cause){setSyncError(friendlyUiError(cause,uiText('تعذر إرسال الرسالة.','Could not send the message.')))}
  finally{sendingRef.current=false;setSending(false)}
 }
 const unavailable=authenticated&&(!studentId||!teacherId)
 const contactAvatar=defaultAvatars[contactName]
 return <div className="chat-panel"><div className="chat-head"><div className="user-avatar cartoon-avatar chat-contact-avatar" role="img" aria-label={uiText('الصورة الرمزية للطرف الآخر','Conversation contact avatar')}>{contactAvatar?<img src={contactAvatar} alt=""/>:<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="#e7d9bd"/><path d="M10 44c1-10 6-15 14-15s13 5 14 15" fill="#28736b"/><circle cx="24" cy="20" r="10" fill="#f1c9a5"/><path d="M13 18c1-9 6-13 12-13 7 0 11 5 11 13-3-3-6-5-11-5-4 0-8 2-12 5" fill="#33443e"/><circle cx="20" cy="21" r="1" fill="#253a34"/><circle cx="28" cy="21" r="1" fill="#253a34"/><path d="M21 26q3 2 6 0" fill="none" stroke="#9c6252" strokeWidth="1.5" strokeLinecap="round"/></svg>}</div><div><b>{contactName}</b><small>{senderRole==='student'?uiText('المعلم المسؤول','Assigned teacher'):uiText('الطالب','Student')}</small><small className="chat-sync-state">{syncError?uiText('تعذر الاتصال','Connection unavailable'):authenticated?(syncReady?uiText('المحادثة متزامنة','Conversation synced'):uiText('جارٍ التحقق من الاتصال','Checking connection')):uiText('محادثة محفوظة على هذا الجهاز','Conversation saved on this device')}</small></div></div>
  {syncError&&<div className="error-box chat-sync-error" role="alert">{syncError}</div>}
  {unavailable&&<div className="error-box" role="status">{uiText('لا توجد علاقة طالب ومعلم مسندة لهذه المحادثة.','This conversation has no assigned student-teacher relationship.')}</div>}
  <div className="chat-messages" aria-label={uiText('رسائل المحادثة','Chat messages')}>{messages.length?messages.map(raw=>{const item=decodeChatMessage(raw);return <div className={'bubble '+(item.role===senderRole?'mine':'')} key={item.id||raw} data-sender-role={item.role} data-read-state={item.read?'read':'unread'}><small className="bubble-sender">{item.sender}</small><span>{item.text}</span>{item.role===senderRole&&item.read&&<small className="bubble-read-status" role="status">{uiText('تمت القراءة','Read')}</small>}</div>}):<WirdEmpty title={uiText('لا توجد رسائل بعد','No messages yet')} desc={uiText('ابدأ المحادثة برسالة جديدة.','Start the conversation with a new message.')}/>}</div>
  <form className="chat-compose" onSubmit={submit}><input value={message} onChange={e=>setMessage(e.target.value)} placeholder={uiText('اكتب رسالتك هنا...','Write your message...')} aria-label={uiText('اكتب رسالة','Write a message')} maxLength={5000} disabled={sending}/><button type="submit" aria-label={uiText('إرسال الرسالة','Send message')} disabled={!message.trim()||unavailable||sending}>{sending?uiText('جارٍ الإرسال…','Sending…'):<Send size={18}/>}</button></form>
 </div>
}


function TeacherQuickActions({actor,people,sessions,setSessions,setAssessments,attendance,setAttendance,wirdEntries,setWirdEntries,serverBacked=false}:{actor:User;people:AcademyPerson[];sessions:SessionRecord[];setSessions:Dispatch<SetStateAction<SessionRecord[]>>;setAssessments:Dispatch<SetStateAction<TeacherAssessment[]>>;attendance:AttendanceRecord[];setAttendance:Dispatch<SetStateAction<AttendanceRecord[]>>;wirdEntries:WirdEntry[];setWirdEntries:Dispatch<SetStateAction<WirdEntry[]>>;serverBacked?:boolean}){
 const available=sessions.filter(s=>personReferenceMatches(s.teacher,s.teacherId,actor.id,'معلم',people)&&s.status!=='cancelled').sort((a,b)=>((a.status==='completed'?1:0)-(b.status==='completed'?1:0))||(a.date+a.time).localeCompare(b.date+b.time));
 const [sessionId,setSessionId]=useState(available[0]?.id||'');
 const [clockNow,setClockNow]=useState(Date.now());
 useEffect(()=>{const timer=window.setInterval(()=>setClockNow(Date.now()),1000);return()=>window.clearInterval(timer)},[]);
 const session=available.find(s=>s.id===sessionId)||available[0];
 const participants=session?sessionStudentPeople(session,people):[];
 const sessionStartMs=session?sessionStartEpoch(session):0;
 const sessionClockMs=session&&Number.isFinite(sessionStartMs)?Math.max(0,session.status==='active'?clockNow-sessionStartMs:sessionStartMs-clockNow):0;
 const sessionClockLabel=session?`${String(Math.floor(sessionClockMs/3600000)).padStart(2,'0')}:${String(Math.floor(sessionClockMs%3600000/60000)).padStart(2,'0')}:${String(Math.floor(sessionClockMs%60000/1000)).padStart(2,'0')}`:'--:--:--';
 const [attendeeId,setAttendeeId]=useState(()=>participants[0]?.id||'');
 const [activeSheet,setActiveSheet]=useState<'attendance'|'recitation'|null>(null);
 const attendee=participants.find(person=>person.id===attendeeId);
 const targetKey=session&&attendee?`${session.id}|${attendee.id}`:'';
 const targetKeyRef=useRef(targetKey);
 targetKeyRef.current=targetKey;
 type PendingAttendance={operationId:string;targetKey:string;record:AttendanceRecord};
 type PendingRecitation={operationId:string;targetKey:string;assessment:TeacherAssessment;entry:WirdEntry};
 const [attendancePending,setAttendancePending]=useState<PendingAttendance|null>(null);
 const [recitationPending,setRecitationPending]=useState<PendingRecitation|null>(null);
 const [attendanceSaving,setAttendanceSaving]=useState(false),[recitationSaving,setRecitationSaving]=useState(false);
 const [attendanceFeedback,setAttendanceFeedback]=useState<{status:'pending'|'failed'|'applied';message:string}|null>(null);
 const [recitationFeedback,setRecitationFeedback]=useState<{status:'pending'|'failed'|'applied';message:string}|null>(null);
 useEffect(()=>{if(session&&!participants.some(person=>person.id===attendeeId))setAttendeeId(participants[0]?.id||'')},[session?.id,participants.map(person=>person.id).join('|'),attendeeId]);
 const [attendanceStatus,setAttendanceStatus]=useState<AttendanceRecord['status']|''>('');
 const [type,setType]=useState('تسميع حفظ'),[result,setResult]=useState(''),[surah,setSurah]=useState(''),[range,setRange]=useState(''),[note,setNote]=useState(''),[homework,setHomework]=useState(''),[memorization,setMemorization]=useState(''),[tajweed,setTajweed]=useState(''),[fluency,setFluency]=useState(''),[focus,setFocus]=useState('');
 useEffect(()=>{setActiveSheet(null);setAttendancePending(null);setRecitationPending(null);setAttendanceFeedback(null);setRecitationFeedback(null);setType('تسميع حفظ');setResult('');setSurah('');setRange('');setNote('');setHomework('');setMemorization('');setTajweed('');setFluency('');setFocus('')},[session?.id,attendeeId]);
 const savedAttendance=session&&attendee?attendance.find(a=>a.sessionId===session.id&&personReferenceMatches(a.student,a.studentId,attendee.id,'طالب',people)):undefined;
 const hasRecitation=Boolean(session&&attendee&&wirdEntries.some(entry=>entry.sessionId===session.id&&personReferenceMatches(entry.student,entry.studentId,attendee.id,'طالب',people)&&!isUnapprovedDemoWirdEntry(entry)));
 const attendanceAllowsRecitation=savedAttendance?.status==='present'||savedAttendance?.status==='late';
 const canSaveRecitation=Boolean(session&&attendee&&session.status!=='cancelled'&&attendanceAllowsRecitation&&result.trim()&&surah.trim()&&range.trim()&&note.trim()&&[memorization,tajweed,fluency,focus].every(value=>/^[1-5]$/.test(value)));
 useEffect(()=>{setAttendanceStatus(savedAttendance?.status||'')},[session?.id,attendeeId,savedAttendance?.status]);
 const canSimulateLifecycle=Boolean(session&&actor.role==='teacher'&&personReferenceMatches(session.teacher,session.teacherId,actor.id,'معلم',people)&&isLocalDemoUser(actor)&&!serverBacked);
 function updateSession(status:SessionRecord['status']){if(!session||!canSimulateLifecycle||(status==='active'&&!canStartSession(session))||(status==='completed'&&!canFinishSession(session)))return;setSessions(rows=>rows.map(item=>item.id===session.id?{...item,status}:item))}
 async function checkAttendanceReceipt(pending=attendancePending){
  if(!pending||pending.targetKey!==targetKeyRef.current||attendanceSaving)return;
  setAttendanceSaving(true);
  try{
   const receipt=await waitForAcademyOperation(pending.operationId);
   if(targetKeyRef.current!==pending.targetKey)return;
   if(receipt.status==='applied'){
    setAttendance(rows=>[...rows.filter(a=>!(a.sessionId===pending.record.sessionId&&personReferenceMatches(a.student,a.studentId,pending.record.studentId||'', 'طالب',people))),pending.record]);
    setAttendancePending(null);setAttendanceFeedback({status:'applied',message:receipt.message});
   }else if(receipt.status==='pending'){
    setAttendanceFeedback({status:'pending',message:receipt.message});
   }else{
    setAttendancePending(null);setAttendanceFeedback({status:'failed',message:receipt.message});
   }
  }catch{
   if(targetKeyRef.current===pending.targetKey)setAttendanceFeedback({status:'pending',message:uiText('تعذّر التحقق الآن. العملية لم تُعتبر محفوظة؛ تحقق مرة أخرى بنفس الطلب.','Could not verify now. The operation is not considered saved; check again using the same request.')});
  }finally{setAttendanceSaving(false)}
 }
 async function saveAttendance(){
  if(!session||!attendee||!canMarkAttendance(session)||!attendanceStatus||attendanceSaving)return;
  if(attendancePending){await checkAttendanceReceipt(attendancePending);return}
  const id=crypto.randomUUID(),target=targetKey,syncSessionId=session.syncSessionIds?.[attendee.id]||session.id;
  const operationId=enqueueAcademyOperation('attendance.mark',id,{sessionId:syncSessionId,studentId:attendee.id,status:attendanceStatus});
  if(!operationId){setAttendanceFeedback({status:'failed',message:uiText('سجّل الدخول بحساب أكاديمي حقيقي قبل حفظ الحضور. لم يتم تسجيل الحضور.','Sign in with a real academy account before saving attendance. Attendance was not recorded.')});return}
  const pending:PendingAttendance={operationId,targetKey:target,record:{id,sessionId:session.id,student:attendee.name,studentId:attendee.id,status:attendanceStatus,markedAt:new Date().toISOString()}};
  setAttendancePending(pending);setAttendanceFeedback({status:'pending',message:uiText('جارٍ انتظار تأكيد الخادم. لن يظهر الحضور كمحفوظ قبل التأكيد.','Waiting for server confirmation. Attendance will not appear saved before confirmation.')});
  await checkAttendanceReceipt(pending);
 }
 async function checkRecitationReceipt(pending=recitationPending){
  if(!pending||pending.targetKey!==targetKeyRef.current||recitationSaving)return;
  setRecitationSaving(true);
  try{
   const receipt=await waitForAcademyOperation(pending.operationId);
   if(targetKeyRef.current!==pending.targetKey)return;
   if(receipt.status==='applied'){
    setAssessments(rows=>[pending.assessment,...rows.filter(row=>row.id!==pending.assessment.id)]);
    setWirdEntries(rows=>[pending.entry,...rows.filter(row=>row.id!==pending.entry.id)]);
    setRecitationPending(null);setRecitationFeedback({status:'applied',message:receipt.message});
   }else if(receipt.status==='pending'){
    setRecitationFeedback({status:'pending',message:receipt.message});
   }else{
    setRecitationPending(null);setRecitationFeedback({status:'failed',message:receipt.message});
   }
  }catch{
   if(targetKeyRef.current===pending.targetKey)setRecitationFeedback({status:'pending',message:uiText('تعذّر التحقق الآن. النتيجة لم تُعتبر محفوظة؛ تحقق مرة أخرى بنفس الطلب.','Could not verify now. The result is not considered saved; check again using the same request.')});
  }finally{setRecitationSaving(false)}
 }
 async function saveRecitation(){
  if(!session||!attendee||!canSaveRecitation||recitationSaving)return;
  if(recitationPending){await checkRecitationReceipt(recitationPending);return}
  const id=crypto.randomUUID(),target=targetKey,syncSessionId=session.syncSessionIds?.[attendee.id]||session.id;
  const scores={memorizationScore:Number(memorization),tajweedScore:Number(tajweed),fluencyScore:Number(fluency),focusScore:Number(focus)};
  const overallScore=Math.round((scores.memorizationScore+scores.tajweedScore+scores.fluencyScore+scores.focusScore)/4);
  const recordType=type==='مراجعة'?'revision':type==='تصحيح تلاوة'?'recitation':'memorization';
  const operationId=enqueueAcademyOperation('recitation.submit',id,{sessionId:syncSessionId,studentId:attendee.id,recordType,riwayahCode:'hafs',surahName:surah.trim().replace(/^سورة\s*/,''),verseRange:range.trim(),notes:note.trim(),homework:homework.trim(),assessment:{overallScore,...scores,strengths:note.trim(),improvementNotes:note.trim(),homework:homework.trim()}});
  if(!operationId){setRecitationFeedback({status:'failed',message:uiText('سجّل الدخول بحساب أكاديمي حقيقي قبل حفظ نتيجة التسميع. لم يتم تسجيل النتيجة.','Sign in with a real academy account before saving recitation. No result was recorded.')});return}
  const assessment:TeacherAssessment={id,student:attendee.name,studentId:attendee.id,teacher:session.teacher,teacherId:actor.id,sessionId:session.id,sessionTitle:session.title,score:result,memorization:scores.memorizationScore,tajweed:scores.tajweedScore,fluency:scores.fluencyScore,focus:scores.focusScore,note:note.trim(),homework:homework.trim(),date:new Date().toISOString().slice(0,10)};
  const entry:WirdEntry={id:'wird-'+id,student:attendee.name,studentId:attendee.id,sessionId:session.id,d:assessment.date,s:surah.trim(),r:range.trim(),v:result,n:note.trim(),h:homework.trim()};
  const pending:PendingRecitation={operationId,targetKey:target,assessment,entry};
  setRecitationPending(pending);setRecitationFeedback({status:'pending',message:uiText('جارٍ انتظار تأكيد الخادم. لن تظهر النتيجة كمحفوظة قبل التأكيد.','Waiting for server confirmation. The result will not appear saved before confirmation.')});
  await checkRecitationReceipt(pending);
 }
 const attendanceSheet=<details className="lesson-bottom-sheet" open={activeSheet==='attendance'}><summary onClick={event=>{event.preventDefault();setActiveSheet(activeSheet==='attendance'?null:'attendance')}}><ClipboardCheck size={16}/>{uiText('تسجيل حضور الطالب','Record student attendance')}<span>{attendee?.name||'—'}</span></summary><div className="lesson-sheet-body"><label>{uiText('حالة الحضور','Attendance status')}<select value={attendanceStatus} disabled={Boolean(attendancePending)} onChange={e=>setAttendanceStatus(e.target.value as AttendanceRecord['status']| '')}><option value="">{uiText('اختر حالة الحضور يدويًا','Select attendance status manually')}</option><option value="present">{uiText('حاضر','Present')}</option><option value="absent">{uiText('غائب','Absent')}</option><option value="late">{uiText('متأخر','Late')}</option><option value="excused">{uiText('معتذر','Excused')}</option></select></label><button className="quick-save-btn" disabled={!attendanceStatus||!canMarkAttendance(session)||attendanceSaving} onClick={()=>void saveAttendance()}><Save size={14}/> {attendanceSaving?uiText('جارٍ التحقق...','Checking...'):attendancePending?uiText('تحقق مرة أخرى','Check again'):uiText('حفظ الحضور','Save attendance')}</button>{attendanceFeedback&&<small className={attendanceFeedback.status==='applied'?'quick-success':'form-hint'} role={attendanceFeedback.status==='failed'?'alert':'status'}>{attendanceFeedback.message}</small>}{savedAttendance&&<small className="quick-success">{uiText('الحالة المسجلة حاليًا: ','Current recorded status: ')}{savedAttendance.status==='present'?uiText('حاضر','Present'):savedAttendance.status==='absent'?uiText('غائب','Absent'):savedAttendance.status==='late'?uiText('متأخر','Late'):uiText('معتذر','Excused')}</small>}</div></details>;
 const recitationSheet=<details className="lesson-bottom-sheet" open={activeSheet==='recitation'}><summary onClick={event=>{event.preventDefault();setActiveSheet(activeSheet==='recitation'?null:'recitation')}}><BookOpen size={16}/>{uiText('تسجيل نتيجة التسميع','Record recitation result')}<span>{attendee?.name||'—'}</span></summary><div className="lesson-sheet-body"><div className="quick-recitation"><b>{uiText('التسميع السريع','Quick recitation')}</b><div className="quick-fields"><label>{uiText('نوع الورد','Wird type')}<select value={type} disabled={Boolean(recitationPending)} onChange={e=>setType(e.target.value)}><option>{uiText('تسميع حفظ','Memorization')}</option><option>{uiText('مراجعة','Revision')}</option><option>{uiText('تصحيح تلاوة','Recitation correction')}</option></select></label><label>{uiText('النتيجة','Result')}<select value={result} required disabled={Boolean(recitationPending)} onChange={e=>setResult(e.target.value)}><option value="">{uiText('اختر النتيجة','Choose a result')}</option><option>{uiText('ممتاز','Excellent')}</option><option>{uiText('جيد جدًا','Very good')}</option><option>{uiText('جيد','Good')}</option><option>{uiText('يحتاج متابعة','Needs follow-up')}</option></select></label></div><div className="quick-fields"><label>{uiText('السورة','Surah')}<input value={surah} required disabled={Boolean(recitationPending)} onChange={e=>setSurah(e.target.value)}/></label><label>{uiText('الآيات','Verses')}<input value={range} required disabled={Boolean(recitationPending)} onChange={e=>setRange(e.target.value)}/></label></div><div className="quick-fields recitation-score-fields">{[['الحفظ','Memorization',memorization,setMemorization],['التجويد','Tajweed',tajweed,setTajweed],['الطلاقة','Fluency',fluency,setFluency],['التركيز','Focus',focus,setFocus]].map(([ar,en,value,setter])=><label key={String(en)}>{uiText(String(ar),String(en))}<select value={String(value)} required disabled={Boolean(recitationPending)} onChange={event=>(setter as (value:string)=>void)(event.target.value)}><option value="">{uiText('اختر الدرجة','Choose score')}</option>{[1,2,3,4,5].map(score=><option key={score} value={score}>{score}/5</option>)}</select></label>)}</div><label className="recitation-note-field">{uiText('ملاحظة المعلم (مطلوبة)','Teacher note (required)')}<input value={note} required disabled={Boolean(recitationPending)} onChange={e=>setNote(e.target.value)} placeholder={uiText('اكتب ملاحظة مختصرة عن التسميع','Add a short note about recitation')}/></label><input value={homework} disabled={Boolean(recitationPending)} onChange={e=>setHomework(e.target.value)} placeholder={uiText('الواجب القادم (اختياري)','Next homework (optional)')}/><button className="quick-save-btn" disabled={!canSaveRecitation||recitationSaving} onClick={()=>void saveRecitation()}><Save size={14}/> {recitationSaving?uiText('جارٍ التحقق...','Checking...'):recitationPending?uiText('تحقق مرة أخرى','Check again'):uiText('حفظ نتيجة التسميع','Save recitation result')}</button>{!attendanceAllowsRecitation&&<small className="form-hint" role="status">{uiText('سجّل الحضور أولًا قبل التقييم.','Record attendance before scoring.')}</small>}<small className="form-hint" role="status">{uiText('قيّم الحفظ والتجويد والطلاقة والتركيز من ١ إلى ٥؛ لن تُسجّل النتيجة إلا بعد تأكيد الخادم.','Score memorization, Tajweed, fluency and focus from 1 to 5; the result is saved only after server confirmation.')}</small>{recitationFeedback&&<small className="form-hint" role="status">{recitationFeedback.message}</small>}{hasRecitation&&<small className="quick-success">{uiText('تم تسجيل تسميع هذا الطالب في الحصة بالفعل.','This student already has a recitation record for this class.')}</small>}</div></div></details>;
 return <div className="teacher-quick-actions">
  {session?<><div className="quick-session-status"><span className={session.status==='active'?'live-dot':'idle-dot'}/><b>{session.status==='active'?uiText('الحصة جارية الآن','Class in progress'):session.status==='completed'?uiText('الحصة مكتملة','Class completed'):uiText('الحصة لم تبدأ بعد','Class not started yet')}</b><small>{session.groupName||uiText('حصة فردية','Individual class')} · {participants.length} {uiText('طالب','students')} · {safeClassTitle(session.title)} · {sessionDateLabel(session.date)} · {formatTime(session.time)}</small><small className="quick-session-timer" aria-live="off">{session.status==='active'?uiText('الوقت المنقضي','Elapsed time'):session.status==='completed'?uiText('مدة الحصة','Class duration'):uiText('الوقت حتى البداية','Time to start')} · <bdi dir="ltr">{session.status==='completed'?`${String(Math.floor(Math.max(0,Number.isFinite(session.duration)?session.duration:0)/60)).padStart(2,'0')}:${String(Math.max(0,Number.isFinite(session.duration)?session.duration:0)%60).padStart(2,'0')}:00`:sessionClockLabel}</bdi></small></div>
   <label className="quick-session-select">{uiText('الحصة','Class')}<select value={session.id} onChange={e=>setSessionId(e.target.value)}>{available.map(s=><option key={s.id} value={s.id}>{s.student} — {safeClassTitle(s.title)} · {sessionDateLabel(s.date)}</option>)}</select></label>
   {participants.length>1&&<label className="quick-session-select">{uiText('الطالب','Student')}<select value={attendeeId} onChange={e=>setAttendeeId(e.target.value)}>{participants.map(person=><option key={person.id} value={person.id}>{person.name}</option>)}</select></label>}
   <MeetingJoinControl session={session}/>
   {session.status==='planned'&&(canSimulateLifecycle?<button className="quick-start-btn" disabled={!canStartSession(session)} onClick={()=>updateSession('active')}><Play size={15}/> {uiText('بدء الحصة','Start class')}</button>:<span className="feature-coming-soon quick-lifecycle-coming-soon" role="status">{uiText('بدء الحصة قريبًا','Start class coming soon')}</span>)}
   {session.status==='active'&&(canSimulateLifecycle?<button className="quick-start-btn" disabled={!canFinishSession(session)} onClick={()=>updateSession('completed')}><Check size={15}/> {uiText('إنهاء الحصة','End class')}</button>:<span className="feature-coming-soon quick-lifecycle-coming-soon" role="status">{uiText('إنهاء الحصة قريبًا','Finish class coming soon')}</span>)}
   {activeSheet==='attendance'?createPortal(attendanceSheet,document.body):attendanceSheet}
   {activeSheet==='recitation'?createPortal(recitationSheet,document.body):recitationSheet}
   <small className="form-hint">{uiText('لا يُعد الحضور أو التسميع محفوظًا قبل تأكيد الخادم. استخدم «تحقق مرة أخرى» عند الانتظار.','Attendance and recitation are saved only after server confirmation. Use “Check again” while pending.')}</small>
  </>:<WirdEmpty title={uiText('لا توجد حصص مسندة','No assigned classes')} desc={uiText('أنشئ حصة من لوحة الإدارة لتظهر هنا.','Create a class from the admin dashboard to see it here.')}/>}
 </div>
}
function TeacherPage({user,sessions,academyTimezone,assessments,teacherReviews,setAssessments,postponements,chatThreads,setChatThreads,wirdEntries,setWirdEntries,attendance,people}:{user:User;sessions:SessionRecord[];academyTimezone?:string;assessments:TeacherAssessment[];teacherReviews:TeacherReview[];setAssessments:Dispatch<SetStateAction<TeacherAssessment[]>>;postponements:PostponementRequest[];chatThreads:Record<string,string[]>;setChatThreads:Dispatch<SetStateAction<Record<string,string[]>>>;wirdEntries:WirdEntry[];setWirdEntries:Dispatch<SetStateAction<WirdEntry[]>>;attendance:AttendanceRecord[];people:AcademyPerson[]}) {
 useAcademyLanguage()

 const [searchParams,setSearchParams]=useSearchParams()
 const tab=searchParams.get('tab')||'home'
 const setTab=(next:string)=>setSearchParams(next==='home'?{}:{tab:next})
 const [message,setMessage]=useState('')
 const [viewedStudent,setViewedStudent]=useState<AcademyPerson|null>(null)
 const [assessmentSheetOpen,setAssessmentSheetOpen]=useState(false)
 const [teacherLinkCopied,setTeacherLinkCopied]=useState(false)
 const mySessions=sessions.filter(s=>personReferenceMatches(s.teacher,s.teacherId,user.id,'معلم',people)).filter(s=>!isUnapprovedDemoSessionTitle(s.title)).sort((a,b)=>sessionStartEpoch(a)-sessionStartEpoch(b))
 const teacherTimezone=academyTimezone||mySessions.find(session=>session.academyTimezone)?.academyTimezone
 const teacherToday=(()=>{try{return teacherTimezone?academyDateKey(new Date(),teacherTimezone):''}catch{return ''}})()
 const todayTeacherSessions=mySessions.filter(session=>Boolean(teacherToday)&&session.date===teacherToday&&session.status!=='cancelled')
 const nextTeacherSession=getUpcomingSessions(mySessions)[0]
 const evalSessions=mySessions.filter(s=>s.status==='completed');
 const [evalSessionId,setEvalSessionId]=useState(()=>evalSessions[0]?.id||'');
 const evalSession=evalSessions.find(s=>s.id===evalSessionId)||evalSessions[0];
 const evalParticipants=evalSession?sessionStudentPeople(evalSession,people):[];
 const [evalStudentId,setEvalStudentId]=useState(()=>evalParticipants[0]?.id||'');
 const [evalScore,setEvalScore]=useState('ممتاز'),[evalNote,setEvalNote]=useState(''),[evalHomework,setEvalHomework]=useState(''),[memorization,setMemorization]=useState('5'),[tajweed,setTajweed]=useState('5'),[fluency,setFluency]=useState('4'),[focus,setFocus]=useState('5');
 useEffect(()=>{if(!evalSessions.some(s=>s.id===evalSessionId))setEvalSessionId(evalSessions[0]?.id||'')},[evalSessions.map(s=>s.id).join('|'),evalSessionId]);
 useEffect(()=>{if(!evalParticipants.some(person=>person.id===evalStudentId))setEvalStudentId(evalParticipants[0]?.id||'')},[evalSession?.id,evalParticipants.map(person=>person.id).join('|'),evalStudentId])
 const myAssessments=assessments.filter(a=>personReferenceMatches(a.teacher,a.teacherId,user.id,'معلم',people)&&!isUnapprovedDemoAssessment(a))
 const missingAssessmentCount=evalSessions.reduce((count,session)=>count+sessionStudentPeople(session,people).filter(student=>attendance.some(record=>record.sessionId===session.id&&personReferenceMatches(record.student,record.studentId,student.id,'طالب',people)&&(record.status==='present'||record.status==='late'))&&!assessments.some(assessment=>assessment.sessionId===session.id&&!isUnapprovedDemoAssessment(assessment)&&personReferenceMatches(assessment.student,assessment.studentId,student.id,'طالب',people))).length,0)
 const myReviews=teacherReviews.filter(r=>r.isVisible!==false&&personReferenceMatches(r.teacher,r.teacherId,user.id,'معلم',people))
 const chatSessions=mySessions.filter(session=>session.status!=='cancelled')
 const myStudents=Array.from(new Map(chatSessions.flatMap(session=>sessionStudentPeople(session,people)).map(person=>[person.id,person])).values())
 const myPendingWirdEntries=wirdEntries.filter(entry=>myStudents.some(student=>personReferenceMatches(entry.student,entry.studentId,student.id,'طالب',people))&&entry.v==='بانتظار تقييم المعلم'&&!isUnapprovedDemoWirdEntry(entry))
 const [selectedChatStudentId,setSelectedChatStudentId]=useState('s1')
 const activeChatStudent=myStudents.find(p=>p.id===selectedChatStudentId)||myStudents[0]
 const teacherChatKey=activeChatStudent?`${activeChatStudent.id}:${user.id}`:''
 const messages=activeChatStudent?chatThreads[teacherChatKey]||[]:[]
 const myPostponements=dedupePostponementRequests(postponements.filter(r=>sessions.some(s=>s.id===r.sessionId&&personReferenceMatches(s.teacher,s.teacherId,user.id,'معلم',people))))
 function saveAssessment(e:FormEvent){e.preventDefault();const selectedStudent=evalParticipants.find(person=>person.id===evalStudentId);if(!evalSession||!personReferenceMatches(evalSession.teacher,evalSession.teacherId,user.id,'معلم',people)||evalSession.status!=='completed'||!selectedStudent||!attendance.some(a=>a.sessionId===evalSession.id&&personReferenceMatches(a.student,a.studentId,selectedStudent.id,'طالب',people)&&(a.status==='present'||a.status==='late'))||![memorization,tajweed,fluency,focus].every(value=>Number(value)>=1&&Number(value)<=5)||!evalNote.trim())return;setAssessments(rows=>[{id:crypto.randomUUID(),student:selectedStudent.name,studentId:selectedStudent.id,teacher:user.name,teacherId:user.id,sessionId:evalSession.id,sessionTitle:evalSession.title,score:evalScore,memorization:Number(memorization),tajweed:Number(tajweed),fluency:Number(fluency),focus:Number(focus),note:evalNote.trim(),homework:evalHomework.trim(),date:dateKey(new Date())},...rows]);setEvalNote('');setEvalHomework('');setAssessmentSheetOpen(false)}
 return <>{viewedStudent?<section className="teacher-member-profile"><button type="button" className="plain-link teacher-member-profile-back" onClick={()=>setViewedStudent(null)}>{uiText('العودة إلى قائمة طلابي','Back to my students')}</button><AcademicProfile role="student" initialName={viewedStudent.name} username={viewedStudent.username} userId={viewedStudent.id} accountUserId={viewedStudent.authUserId||viewedStudent.id} academyTimezone={academyTimezone} stats={{studentProgress:(()=>{const rows=mySessions.filter(session=>sessionStudentPeople(session,people).some(person=>person.id===viewedStudent.id));const eligible=rows.filter(session=>session.status!=='cancelled'&&session.date<=dateKey(new Date()));return eligible.length?Math.round(rows.filter(session=>session.status==='completed').length/eligible.length*100):0})(),attendanceRate:(()=>{const rows=attendance.filter(record=>personReferenceMatches(record.student,record.studentId,viewedStudent.id,'طالب',people));return rows.length?Math.round(rows.filter(record=>record.status==='present'||record.status==='late').length/rows.length*100):0})()}} academicData={{sessions:mySessions.filter(session=>sessionStudentPeople(session,people).some(person=>person.id===viewedStudent.id)),attendance:attendance.filter(record=>personReferenceMatches(record.student,record.studentId,viewedStudent.id,'طالب',people)),assessments:assessments.filter(record=>personReferenceMatches(record.student,record.studentId,viewedStudent.id,'طالب',people)&&!isUnapprovedDemoAssessment(record)),people}} readOnly/></section>:<>
 {tab==='home'&&<section className="overview-compact teacher-overview">
 <header className="compact-heading"><div><span className="eyebrow">{uiText('مساحة المعلم','Teacher space')}</span><h1>{uiText('أهلًا','Welcome')} {user.name.replace(/^الشيخ\s*/,'').split(' ')[0]}</h1><p>{uiText('ملخص الحصص ومتابعة الطلاب.','A summary of classes and student progress.')}</p></div></header>
 <WirdRoleHero role="teacher"/>
 <section className="compact-card compact-focus teacher-today-card"><div className="compact-card-head"><h2>{uiText('حصص اليوم','Today’s classes')}</h2><button className="plain-link" onClick={()=>setTab('calendar')}>{uiText('الجدول الكامل','Full schedule')}</button></div>{!teacherToday&&<small className="form-hint" role="status">{uiText('توقيت الأكاديمية غير متاح؛ لن نستخدم توقيت جهازك لتحديد حصص اليوم.','Academy timezone is unavailable; device time will not be used to determine today’s classes.')}</small>}{todayTeacherSessions.length?todayTeacherSessions.map(session=><article className="teacher-today-session" key={session.id}><div className="teacher-today-session-copy"><b>{safeClassTitle(session.title)}</b><span style={{fontSize:12,color:'#4f665b'}}>{safeSessionText(session.students?.join('، ')||session.student,'—')} · {safeSessionTime(session.time,session.duration,uiText('الوقت غير محدد','Time not set'),uiText('المدة غير محددة','Duration not set'),uiText('دقيقة','min'))}</span><small style={{fontSize:12,color:'#4f665b'}}>{sessionStatusLabel(session.status)}</small></div><div className="teacher-today-session-actions"><Link className="session-control-btn" style={{fontSize:12}} to={`/teacher/session/${session.id}`}>{uiText('فتح الحصة','Open class')}</Link><MeetingJoinControl session={session} role="teacher"/></div></article>):nextTeacherSession?<div className="compact-focus-line"><b>{uiText('الحصة التالية','Next class')}: {safeClassTitle(nextTeacherSession.title)}</b><span>{safeSessionDay(nextTeacherSession.date,uiText('التاريخ غير محدد','Date not set'))} · {safeSessionTime(nextTeacherSession.time,nextTeacherSession.duration,uiText('الوقت غير محدد','Time not set'),uiText('المدة غير محددة','Duration not set'),uiText('دقيقة','min'))}</span><SessionCountdown session={nextTeacherSession}/><MeetingJoinControl session={nextTeacherSession} role="teacher"/></div>:<ScheduleWaitingState role="teacher" context="next-class"/>}</section>
 {missingAssessmentCount>0&&<button type="button" className="teacher-assessment-alert" onClick={()=>setTab('student-evaluations')}><span>{uiText('تقييمات ناقصة','Assessments to complete')}</span><b>{uiText(`هناك ${formatLocaleDigits(missingAssessmentCount)} تقييمات حضور لم تُسجل بعد.`,`${missingAssessmentCount} attended class assessments are still missing.`)}</b><small>{uiText('افتح التقييمات لإكمالها','Open assessments to complete them')}</small></button>}
 <button type="button" className="teacher-availability-link" onClick={()=>setTab('availability')}>{uiText('إدارة التوافر الأسبوعي','Manage weekly availability')}</button>
 <button type="button" className="plain-link teacher-stable-link" style={{color:"#176c6f"}} onClick={()=>{if(!navigator.clipboard?.writeText){setTeacherLinkCopied(false);return}void navigator.clipboard.writeText(window.location.origin+'/teacher?tab=calendar').then(()=>setTeacherLinkCopied(true)).catch(()=>setTeacherLinkCopied(false))}}><ClipboardList size={15}/> {teacherLinkCopied?uiText('تم نسخ رابط مساحة المعلم','Teacher workspace link copied'):uiText('نسخ الرابط الثابت لمساحة المعلم','Copy stable teacher workspace link')} <small>{uiText('رابط داخلي يتطلب تسجيل الدخول','Private link; sign-in required')}</small></button><div className="compact-stats"><article><small>{uiText('الطلاب','Students')}</small><b>{formatLocaleDigits(myStudents.length)}</b></article><article><small>{uiText('الحصص القادمة','Upcoming classes')}</small><b>{formatLocaleDigits(getUpcomingSessions(mySessions).length)}</b></article><article><small>{uiText('التأجيلات','Postponements')}</small>{(()=>{const count=myPostponements.filter(r=>r.status==='pending').length;return <b className="pending-count" dir="rtl" lang="ar" aria-label={formatPendingCount(count)}>{count===0?<><svg className="pending-zero-visual" viewBox="0 0 24 32" aria-hidden="true" focusable="false"><ellipse cx="12" cy="16" rx="7.5" ry="12" fill="none" stroke="currentColor" strokeWidth="2.6"/></svg><span className="pending-zero-text">{readLanguage()==='en'?'0':'٠'}</span></>:formatPendingCount(count)}</b>})()}</article></div>
 <div className="overview-dashboard-grid"><article className="overview-dashboard-card"><small>{uiText('طلابك المرتبطون بحصص','Students assigned to your classes')}</small><b>{formatLocaleDigits(myStudents.length)}</b><span>{uiText('حسابات طلاب نشطة في جدولك','Active student accounts on your schedule')}</span></article><article className="overview-dashboard-card"><small>{uiText('الحصص المكتملة','Completed classes')}</small><b>{formatLocaleDigits(mySessions.filter(s=>s.status==='completed').length)}</b><span>{uiText('من','of')} {formatLocaleDigits(mySessions.length)} {uiText('حصة','classes')}</span></article><article className="overview-dashboard-card"><small>{uiText('التقييمات المسجلة','Recorded assessments')}</small><b>{formatLocaleDigits(myAssessments.length)}</b><span>{uiText('آخر تقييم:','Latest assessment:')} {myAssessments[0]?assessmentResultLabel(myAssessments[0].score):uiText('لا يوجد','None')}</span></article><article className="overview-dashboard-card"><small>{uiText('طلبات التأجيل المعلقة','Pending postponement requests')}</small><b>{formatLocaleDigits(myPostponements.filter(r=>r.status==='pending').length)}</b><span>{uiText('تحتاج مراجعة','Awaiting review')}</span></article></div>

</section>}{tab==='profile'&&<AcademicProfile role="teacher" initialName={user.name} username={user.username} userId={user.id} accountUserId={user.authUserId||user.id} academyTimezone={academyTimezone||mySessions.find(session=>session.academyTimezone)?.academyTimezone} stats={{studentCount:myStudents.length,averageRating:myReviews.length?myReviews.reduce((sum,r)=>sum+r.rating,0)/myReviews.length:null}} academicData={{sessions:mySessions,teacherReviews:myReviews,people}}/>}
 {tab==='availability'&&<><PageTitle eyebrow={uiText('تنظيم مواعيدك','Manage your schedule')} title={uiText('التوافر الأسبوعي','Weekly availability')} desc={uiText('الفترات المحفوظة هي المرجع عند جدولة حصصك، وتمنع التعارض خارج أوقاتك المتاحة.','Saved availability is used when scheduling classes and prevents bookings outside your available hours.')}/><button type="button" className="plain-link" onClick={()=>setTab('calendar')}>← {uiText('العودة للجدول','Back to schedule')}</button><TeacherAvailabilityEditor enabled={Boolean(user.authUserId)&&isAcademyAuthConfigured()}/></>}
 {tab==='calendar'&&<><PageTitle eyebrow={uiText('إدارة الحصص','Class management')} title={uiText('الحصص والجلسات','Classes and sessions')} desc={uiText('ابدأ الحصة وسجّل الحضور والتسميع من صفحة الحصة.','Start a class and record attendance from the class page.')}/><button type="button" className="teacher-availability-link" onClick={()=>setTab('availability')}>{uiText('إدارة التوافر الأسبوعي','Manage weekly availability')}</button><CalendarView sessions={mySessions} role={user.role} academyTimezone={academyTimezone}/><Panel title={uiText('حصصي المسندة','My assigned classes')}>{mySessions.map(s=><ClassRow key={s.id} day={safeSessionDay(s.date,uiText('التاريخ غير محدد','Date not set'))} title={[safeSessionText(s.student,''),safeClassTitle(s.title)].filter(Boolean).join(' — ')||uiText('حصة بدون عنوان','Untitled class')} time={safeSessionTime(s.time,s.duration,uiText('الوقت غير محدد','Time not set'),uiText('المدة غير محددة','Duration not set'),uiText('دقيقة','min'))} status={sessionStatusLabel(s.status)} action={<Link className="session-control-btn" to={`/teacher/session/${s.id}`}>{uiText('فتح الحصة','Open class')} <ArrowLeft size={14}/></Link>}/>)}</Panel></>}
 {tab==='students'&&<><PageTitle eyebrow={uiText('قائمة الطلاب','Student list')} title={uiText('طلابي','My students')} desc={uiText('الطلاب المسندون إليك من إدارة الأكاديمية.','Students assigned to you by the academy administration.')}/><Panel title={uiText('الطلاب النشطون','Active students')+` (${myStudents.length})`}>{myStudents.map(p=>{const rows=assessments.filter(a=>personReferenceMatches(a.student,a.studentId,p.id,'طالب',people)&&personReferenceMatches(a.teacher,a.teacherId,user.id,'معلم',people)&&!isUnapprovedDemoAssessment(a));const score=rows.length?Math.round(rows.reduce((sum,a)=>sum+(a.memorization+a.tajweed+a.fluency+a.focus)/4,0)/rows.length/5*100)+'%':'—';return <StudentRow key={p.id} name={p.name} level={uiText('طالب مسجل','Registered student')} progress={score} onProfile={()=>setViewedStudent(p)} onView={()=>{setEvalStudentId(p.id);setViewedStudent(null);setAssessmentSheetOpen(true);setTab('student-evaluations')}}/>})}{!myStudents.length&&<WirdEmpty title={uiText('لا يوجد طلاب مسندون','No students assigned')} desc={uiText('ستظهر هنا أسماء الطلاب المرتبطين بحصصك.','Students linked to your classes will appear here.')}/>}</Panel></>}
 {tab==='student-evaluations'&&<><PageTitle eyebrow={uiText('متابعة الأداء','Performance tracking')} title={uiText('تقييم الطلاب','Student assessments')} desc={uiText('التقييم والواجب.','Assessment and homework.')}/><div className={assessmentSheetOpen?"admin-two":"assessment-history-layout"}>{assessmentSheetOpen?<details className="form-disclosure" open data-os223-presentation="sheet" onToggle={event=>{if(!event.currentTarget.open)setAssessmentSheetOpen(false)}}><summary>{uiText('تقييم طالب بعد الحصة','Post-class student assessment')}</summary><form className="admin-form assessment-sheet-form" data-os223-force-sheet="true" onSubmit={saveAssessment}><label>{uiText('الحصة المكتملة','Completed class')}<select required value={evalSession?.id||''} onChange={e=>setEvalSessionId(e.target.value)} disabled={!evalSessions.length}>{evalSessions.map(s=><option key={s.id} value={s.id}>{safeClassTitle(s.title)} · {sessionDateLabel(s.date)}</option>)}</select></label><label>{uiText('الطالب','Student')}<select required value={evalStudentId} onChange={e=>setEvalStudentId(e.target.value)} disabled={!evalParticipants.length}>{evalParticipants.map(person=><option key={person.id} value={person.id}>{person.name}</option>)}</select></label>{evalSession&&!attendance.some(a=>a.sessionId===evalSession.id&&personReferenceMatches(a.student,a.studentId,evalStudentId,'طالب',people)&&(a.status==='present'||a.status==='late'))&&<small className="form-hint">{uiText('لا يمكن تقييم الطالب قبل تسجيل حضوره في الحصة المكتملة.','A student can only be assessed after attendance is recorded for a completed class.')}</small>}{!evalSessions.length&&<small className="form-hint">{uiText('لا توجد حصص مكتملة متاحة للتقييم حتى الآن.','There are no completed classes available for assessment yet.')}</small>}<label>{uiText('التقدير العام','Overall rating')}<select value={evalScore} onChange={e=>setEvalScore(e.target.value)}><option>{uiText('ممتاز','Excellent')}</option><option>{uiText('جيد جدًا','Very good')}</option><option>{uiText('جيد','Good')}</option><option>{uiText('يحتاج متابعة','Needs follow-up')}</option></select></label><div className="assessment-grid">{[['الحفظ',memorization,setMemorization],['التجويد',tajweed,setTajweed],['الطلاقة',fluency,setFluency],['التركيز',focus,setFocus]].map(([label,value,setter])=><label key={String(label)}>{String(label)}<select value={String(value)} onChange={e=>(setter as (v:string)=>void)(e.target.value)}>{[5,4,3,2,1].map(n=><option key={n} value={n}><ScoreValue value={n}/></option>)}</select></label>)}</div><label>{uiText('ملاحظات المعلم','Teacher notes')}<textarea required value={evalNote} onChange={e=>setEvalNote(e.target.value)} placeholder={uiText('الحفظ، التجويد، التركيز، نقاط التحسن...','Memorization, Tajweed, focus, areas to improve...')}/></label><label>{uiText('الواجب القادم','Next assignment')}<textarea value={evalHomework} onChange={e=>setEvalHomework(e.target.value)} placeholder={uiText('المطلوب مراجعته قبل الحصة القادمة.','What should be reviewed before the next class.')}/></label><Button type="submit">{uiText('حفظ التقييم','Save assessment')} <Check size={16}/></Button></form></details>:<Button type="button" onClick={()=>setAssessmentSheetOpen(true)}>{uiText('تقييم طالب','Assess student')}</Button>}<Panel title={uiText('سجل تقييمات الطلاب','Student assessment history')+` (${myAssessments.length})`}>{myAssessments.map(a=><div className="review-item" key={a.id}><span className="status done">{assessmentResultLabel(a.score)}</span><b>{a.student}</b><p>{a.note}</p><div className="assessment-scores"><span>{uiText('الحفظ','Memorization')} <ScoreValue value={a.memorization}/></span><span>{uiText('التجويد','Tajweed')} <ScoreValue value={a.tajweed}/></span><span>{uiText('الطلاقة','Fluency')} <ScoreValue value={a.fluency}/></span><span>{uiText('التركيز','Focus')} <ScoreValue value={a.focus}/></span></div>{a.homework&&<small>{uiText('الواجب:','Homework:')} {normalizeJournalText(a.homework,readLanguage())}</small>}<small><DateValue value={a.date}/></small></div>)}</Panel></div><Panel title={uiText('طلبات مراجعة الورد','Wird review requests')+` (${myPendingWirdEntries.length})`}>{myPendingWirdEntries.map(entry=><div className="review-item" key={entry.id}><span className="status pending">{uiText('بانتظار المراجعة','Awaiting review')}</span><b>{entry.student} · {entry.s}</b><p>{entry.r} — {entry.n||uiText('لا توجد ملاحظات','No notes')}</p>{entry.h&&<small>الواجب المقترح: {visibleHomeworkTitle(entry.h)}</small>}<div className="request-actions"><Button onClick={()=>setWirdEntries(rows=>rows.map(item=>myStudents.some(student=>personReferenceMatches(item.student,item.studentId,student.id,'طالب',people))&&item.id===entry.id&&item.v==='بانتظار تقييم المعلم'?{...item,v:'تم اعتماد الورد'}:item))}><Check size={15}/> {uiText('اعتماد الورد','Approve Wird')}</Button><Button kind="outline" onClick={()=>setWirdEntries(rows=>rows.map(item=>myStudents.some(student=>personReferenceMatches(item.student,item.studentId,student.id,'طالب',people))&&item.id===entry.id&&item.v==='بانتظار تقييم المعلم'?{...item,v:'مطلوب تعديل'}:item))}>{uiText('طلب تعديل','Request a change')}</Button></div></div>)}{!myPendingWirdEntries.length&&<WirdEmpty title={uiText('لا توجد أوراد معلقة','No Wird entries awaiting review')} desc={uiText('ستظهر هنا أوراد الطلاب الجديدة للمراجعة.','New student Wird entries awaiting review will appear here.')}/>}</Panel></>}
 {tab==='postponements'&&<><PageTitle eyebrow={uiText('طلبات التأجيل','Reschedule requests')} title={uiText('طلبات تأجيل الحصص','Class reschedule requests')} desc={uiText('تابع طلبات التأجيل المرتبطة بحصصك وحالة مراجعتها من الإدارة.','Track reschedule requests for your classes and their review status by the academy admin.')}/><Panel title={uiText('طلبات التأجيل','Reschedule requests')+` (${myPostponements.length})`}>{myPostponements.length?myPostponements.map(request=><article className="request-card" key={request.id}><div className="request-main"><span className={`status ${request.status==='pending'?'pending':request.status==='approved'?'done':''}`}>{request.status==='pending'?uiText('بانتظار الإدارة','Awaiting admin review'):request.status==='approved'?uiText('تمت الموافقة','Approved'):uiText('مرفوض','Rejected')}</span><h3>{request.student}</h3><p>{safeClassTitle(request.sessionTitle)}</p><small>{uiText('الموعد الحالي:','Current time:')} {sessionDateLabel(request.originalDate)} · {formatTime(request.originalTime)}</small><small>{uiText('الموعد المقترح:','Proposed time:')} {sessionDateLabel(request.proposedDate)} · {formatTime(request.proposedTime)}</small><small>{uiText('السبب:','Reason:')} {request.reason}</small>{request.reviewNote&&<small>{request.reviewNote}</small>}</div></article>):<WirdEmpty title={uiText('لا توجد طلبات تأجيل','No reschedule requests')} desc={uiText('ستظهر هنا طلبات التأجيل المرتبطة بحصصك عندما يرسلها الطلاب.','Requests from students assigned to your classes will appear here.')}/>}</Panel></>}
 {tab==='reviews'&&<><PageTitle eyebrow={uiText('آراء الطلاب','Student feedback')} title={uiText('تقييم المعلم','Teacher rating')} desc={uiText('آراء الطلاب بعد إتمام الحصص.','Student feedback after completed classes.')}/><div className="rating-summary"><b>{myReviews.length?(myReviews.reduce((sum,r)=>sum+r.rating,0)/myReviews.length).toFixed(1):'—'}</b><span className="stars">★★★★★</span><small>{uiText('متوسط التقييم','Average rating')} · {myReviews.length} {uiText('تقييمًا','reviews')}</small></div><Panel title={uiText('أحدث التقييمات','Latest assessments')}>{myReviews.length?myReviews.map(r=><div className="review-item" key={r.id}><span className="stars">{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</span><b>{r.student}</b><p>{r.comment||'بدون تعليق'}</p><small>{safeClassTitle(r.sessionTitle)} · <DateValue value={r.date}/></small></div>):<WirdEmpty title={uiText('لا توجد تقييمات بعد','No assessments yet')} desc={uiText('ستظهر آراء الطلاب هنا بعد تقييمهم للحصص المكتملة.','Student feedback will appear here after they review completed classes.')}/>}</Panel></>}
 {tab==='chat'&&<section className="chat-workspace"><PageTitle eyebrow={uiText('التواصل','Communication')} title={uiText('الشات','Chat')} desc={uiText('رسائل الطلاب ومتابعة استفساراتهم.','Student messages and follow-up questions.')}/>{activeChatStudent?<><label className="chat-contact-picker">{uiText('المحادثة مع','Conversation with')}<select value={activeChatStudent.id} onChange={e=>setSelectedChatStudentId(e.target.value)}>{myStudents.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><Chat messages={messages} setMessages={update=>setChatThreads(rows=>({...rows,[teacherChatKey]:typeof update==='function'?update(rows[teacherChatKey]||[]):update}))} message={message} setMessage={setMessage} contactName={activeChatStudent.name} senderName={user.name} senderRole="teacher" studentId={activeChatStudent.id} teacherId={user.id} authenticated={Boolean(user.authUserId)}/></>:<WirdEmpty title={uiText('لا يوجد طلاب للمراسلة','No students to message')} desc={uiText('ستظهر محادثات الطلاب المرتبطين بحصصك.','Conversations with students assigned to your classes will appear here.')}/>}</section>}
 </>}</>
}
function StudentRow({name,level,progress,onProfile,onView}:{name:string;level:string;progress:string;onProfile:()=>void;onView:()=>void}){return <article className="student-profile-card student-profile-card--interactive" style={{position:'relative',isolation:'isolate',cursor:'pointer'}}><button type="button" className="student-profile-card-hit" onClick={onProfile} aria-label={uiText('فتح الملف الشخصي للطالب '+name,'Open '+name+' profile')} style={{position:'absolute',inset:0,zIndex:1,width:'100%',height:'100%',margin:0,padding:0,border:0,borderRadius:'inherit',background:'transparent',cursor:'pointer'}}/><div className="student-profile-summary" aria-hidden="true" style={{position:'relative',zIndex:0,pointerEvents:'none'}}><span className="user-avatar">{name.slice(0,1)}</span><span className="student-profile-main"><b>{name}</b><small>{level}</small></span><span className="student-profile-open">{uiText('فتح الملف الشخصي','Open profile')}</span><span className="student-profile-average"><span>{uiText('متوسط التقييم المسجل','Recorded average rating')}</span><b>{progress}</b></span></div><div className="student-profile-details" style={{position:'relative',zIndex:2}}><button type="button" className="teacher-student-assess-action" onClick={onView}><ClipboardCheck size={15}/>{uiText('إضافة تقييم','Add assessment')}</button></div></article>}
function AdminPage({user,sessions,academyTimezone,setSessions,groups,setGroups,postponements,setPostponements,people,setPeople,attendance,wirdEntries,assessments,teacherReviews,setTeacherReviews,chatThreads,invoices,setInvoices,certificates,setCertificates}:{user:User;sessions:SessionRecord[];academyTimezone?:string;setSessions:Dispatch<SetStateAction<SessionRecord[]>>;groups:AcademyGroup[];setGroups:Dispatch<SetStateAction<AcademyGroup[]>>;postponements:PostponementRequest[];setPostponements:Dispatch<SetStateAction<PostponementRequest[]>>;people:AcademyPerson[];setPeople:Dispatch<SetStateAction<AcademyPerson[]>>;attendance:AttendanceRecord[];wirdEntries:WirdEntry[];assessments:TeacherAssessment[];teacherReviews:TeacherReview[];setTeacherReviews:Dispatch<SetStateAction<TeacherReview[]>>;chatThreads:Record<string,string[]>;invoices:AcademyInvoice[];setInvoices:Dispatch<SetStateAction<AcademyInvoice[]>>;certificates:AcademyCertificate[];setCertificates:Dispatch<SetStateAction<AcademyCertificate[]>>}) {
 const {language}=useAcademyLanguage()
 const navigate=useNavigate()
 const adminTimezone=academyTimezone||sessions.find(session=>session.academyTimezone)?.academyTimezone
 const adminToday=academyTodayKey(adminTimezone)

 const [,setAdminProfilePhoto]=useState(()=>defaultAvatarFor(user.email));
 const [searchParams,setSearchParams]=useSearchParams()
 const [selectedPerson,setSelectedPerson]=useState<AcademyPerson|null>(null);const [operationsOpen,setOperationsOpen]=useState(false)
 const [profileModeration,setProfileModeration]=useState<Array<{id:string;type:'post'|'video';ownerUserId:string;content:string;title?:string;createdAt:string}>>([]);
 const [moderationError,setModerationError]=useState('');
 const [moderationBusy,setModerationBusy]=useState('');
 useEffect(()=>{let active=true;void loadAccountMedia('avatar').then(url=>{if(active)setAdminProfilePhoto(url||defaultAvatarFor(user.email))}).catch(()=>{});const onProfileMedia=(event:Event)=>{const detail=(event as CustomEvent<{userId:string;kind:'avatar'|'cover';url:string}>).detail;if(detail?.userId===(user.authUserId||user.id)&&detail.kind==='avatar')setAdminProfilePhoto(detail.url)};window.addEventListener('ward-profile-media-updated',onProfileMedia);return()=>{active=false;window.removeEventListener('ward-profile-media-updated',onProfileMedia)}},[user.authUserId,user.id,user.email]);
 useEffect(()=>{if(!isAcademyAuthConfigured()||!user.authUserId)return;let active=true;void loadAcademyProfileModeration().then(items=>{if(active){setProfileModeration(items);setModerationError('')}}).catch(error=>{if(active)setModerationError(friendlyUiError(error,uiText('تعذر تحميل قائمة مراجعة الملف الشخصي.','Could not load profile moderation queue.')))});return()=>{active=false}},[user.authUserId]);
 async function moderateProfileItem(item:{id:string;type:'post'|'video'},publish:boolean){setModerationBusy(item.id);setModerationError('');try{await reviewAcademyProfileContent(item.id,item.type,publish);setProfileModeration(rows=>rows.filter(row=>row.id!==item.id||row.type!==item.type))}catch(error){setModerationError(friendlyUiError(error,uiText('تعذر حفظ قرار المراجعة.','Could not save moderation decision.')))}finally{setModerationBusy('')}}
 async function moderateTeacherReview(review:TeacherReview,visible:boolean){setModerationBusy(review.id);setModerationError('');try{if(isAcademyAuthConfigured()&&user.authUserId)await reviewAcademyTeacherReview(review.id,visible);setTeacherReviews(rows=>rows.map(row=>row.id===review.id?{...row,isVisible:visible}:row))}catch(error){setModerationError(friendlyUiError(error,uiText('تعذر حفظ قرار التقييم.','Could not save review decision.')))}finally{setModerationBusy('')}}
 const tab=searchParams.get('tab')||'home'
 const setTab=(next:string)=>setSearchParams(next==='home'?{}:{tab:next})
 const upcomingAdminSessions=getUpcomingSessions(sessions);
 const nextAdminSession=upcomingAdminSessions[0];
 const uniquePostponements=dedupePostponementRequests(postponements);
 const [postponementLoadError,setPostponementLoadError]=useState('');
 const [postponementRefreshing,setPostponementRefreshing]=useState(false);
 const refreshPostponements=useCallback(async()=>{
  if(!user.authUserId||!isAcademyAuthConfigured())return;
  setPostponementRefreshing(true);
  try{
   const rows=await loadAcademyPostponements(sessions,people,academyTimezone||sessions.find(session=>session.academyTimezone)?.academyTimezone||'Africa/Cairo');
   setPostponements(rows);
   setPostponementLoadError('');
  }catch(error){
   setPostponementLoadError(friendlyUiError(error,uiText('تعذر تحميل طلبات التأجيل من قاعدة البيانات. اضغط تحديث للمحاولة مجددًا.','Could not load postponement requests from the database. Refresh to try again.')));
  }finally{setPostponementRefreshing(false)}
 },[user.authUserId,sessions,people,academyTimezone,setPostponements]);
 useEffect(()=>{
  if(!user.authUserId||!isAcademyAuthConfigured())return;
  let active=true;
  const refresh=async()=>{if(document.visibilityState==='visible'&&active)await refreshPostponements()};
  const onVisibility=()=>{if(document.visibilityState==='visible')void refresh()};
  void refresh();
  const timer=window.setInterval(()=>void refresh(),10000);
  window.addEventListener('focus',onVisibility);
  document.addEventListener('visibilitychange',onVisibility);
  return()=>{active=false;window.clearInterval(timer);window.removeEventListener('focus',onVisibility);document.removeEventListener('visibilitychange',onVisibility)};
 },[refreshPostponements,user.authUserId]);
 const [name,setName]=useState(''),[email,setEmail]=useState(''),[phone,setPhone]=useState(''),[role,setRole]=useState('طالب'),[personError,setPersonError]=useState(''),[personSuccess,setPersonSuccess]=useState(''),[copiedEmail,setCopiedEmail]=useState(''),[adminSearch,setAdminSearch]=useState(''),[usernameDrafts,setUsernameDrafts]=useState<Record<string,string>>({}),[usernameBusy,setUsernameBusy]=useState(''),[usernameError,setUsernameError]=useState(''),[usernameSuccess,setUsernameSuccess]=useState('')
 const [sessionTitle,setSessionTitle]=useState(''),[sessionStudentId,setSessionStudentId]=useState(''),[sessionTeacherId,setSessionTeacherId]=useState(''),[sessionDate,setSessionDate]=useState(adminToday),[sessionTime,setSessionTime]=useState('19:00'),[sessionDuration,setSessionDuration]=useState('60'),[sessionMode,setSessionMode]=useState<'online'|'in_person'|'hybrid'>('online'),[meetingProvider,setMeetingProvider]=useState<'zoom'|'meet'>('zoom'),[meetingUrl,setMeetingUrl]=useState(''),[selectedGroupId,setSelectedGroupId]=useState(isAcademyAuthConfigured()?'':'group-noor'),[sessionError,setSessionError]=useState('');
 const [postponementError,setPostponementError]=useState('');
 useEffect(()=>{if(adminToday)setSessionDate(adminToday)},[adminToday]);
 const [groupName,setGroupName]=useState(''),[groupCapacity,setGroupCapacity]=useState('10'),[groupTeacherId,setGroupTeacherId]=useState(''),[groupStudentIds,setGroupStudentIds]=useState<string[]>([]),[groupMode,setGroupMode]=useState<'online'|'in_person'|'hybrid'>('online'),[groupDays,setGroupDays]=useState<string[]>(['الأحد','الثلاثاء']),[groupTime,setGroupTime]=useState('19:00'),[groupDuration,setGroupDuration]=useState('60'),[groupProvider,setGroupProvider]=useState<'zoom'|'meet'>('zoom'),[groupZoom,setGroupZoom]=useState(''),[groupError,setGroupError]=useState('')

 useEffect(()=>{
   const firstStudent=people.find(person=>person.role==='طالب')?.id||'';
   const firstTeacher=people.find(person=>person.role==='معلم')?.id||'';
   if(!people.some(person=>person.id===sessionStudentId&&person.role==='طالب'))setSessionStudentId(firstStudent);
   if(!people.some(person=>person.id===sessionTeacherId&&person.role==='معلم'))setSessionTeacherId(firstTeacher);
   if(!people.some(person=>person.id===groupTeacherId&&person.role==='معلم'))setGroupTeacherId(firstTeacher);
   const validGroupStudents=groupStudentIds.filter(id=>people.some(person=>person.id===id&&person.role==='طالب'));
   if(validGroupStudents.length!==groupStudentIds.length)setGroupStudentIds(validGroupStudents.length?validGroupStudents:people.filter(person=>person.role==='طالب').slice(0,2).map(person=>person.id));
   if(!groups.some(group=>group.id===selectedGroupId)&&selectedGroupId)setSelectedGroupId('');
  },[people,groups,sessionStudentId,sessionTeacherId,groupTeacherId,groupStudentIds,selectedGroupId]);
 const chats=people.filter(p=>p.role==='طالب').map(p=>{const assignedSessions=sessions.filter(session=>session.status!=='cancelled'&&(session.studentIds?.includes(p.id)||session.studentId===p.id)).sort((a,b)=>b.date.localeCompare(a.date)||b.time.localeCompare(a.time));const threadKeys=[...new Set(assignedSessions.map(session=>session.teacherId?`${p.id}:${session.teacherId}`:'' ).filter(Boolean))];const threadKey=threadKeys.find(key=>Array.isArray(chatThreads[key])&&chatThreads[key].length>0)||threadKeys[0]||'';const messages=threadKey&&Array.isArray(chatThreads[threadKey])?chatThreads[threadKey]:[];return {id:p.id,name:p.name,threadKey,last:messages.length?decodeChatMessage(messages[messages.length-1]).text:uiText('لا توجد رسائل بعد','No messages yet'),count:0}})
 const searchNeedle=adminSearch.trim().toLocaleLowerCase()
 const adminSearchResults=searchNeedle?[
  ...people.filter(p=>[p.name,p.username||'',p.email,p.phone||'',p.role].join(' ').toLocaleLowerCase().includes(searchNeedle)).map(p=>({id:'person-'+p.id,title:p.name,detail:p.email,kind:uiText('مستخدم','User'),tab:'people'})),
  ...groups.filter(g=>[g.name,g.teacher,...g.students].join(' ').toLocaleLowerCase().includes(searchNeedle)).map(g=>({id:'group-'+g.id,title:g.name,detail:g.teacher,kind:uiText('حلقة','Group'),tab:'groups'})),
  ...sessions.filter(s=>[s.title,s.teacher,s.student,s.groupName||'',s.date].join(' ').toLocaleLowerCase().includes(searchNeedle)).map(s=>({id:'session-'+s.id,title:safeClassTitle(s.title),detail:s.student+' · '+s.date,kind:uiText('حصة','Class'),tab:'sessions'})),
  ...invoices.filter(i=>[i.student,String(i.amount),i.status,i.reference||''].join(' ').toLocaleLowerCase().includes(searchNeedle)).map(i=>({id:'invoice-'+i.id,title:i.student,detail:String(i.amount)+' '+(i.currency||''),kind:uiText('فاتورة','Invoice'),tab:'payments'})),
  ...uniquePostponements.filter(p=>[p.student,p.sessionTitle,p.status].join(' ').toLocaleLowerCase().includes(searchNeedle)).map(p=>({id:'postponement-'+p.id,title:p.student,detail:safeClassTitle(p.sessionTitle),kind:uiText('طلب تأجيل','Postponement'),tab:'postponements'})),
  ...assessments.filter(a=>[a.student,a.teacher,a.sessionTitle,a.note].join(' ').toLocaleLowerCase().includes(searchNeedle)).map(a=>({id:'assessment-'+a.id,title:a.student,detail:safeClassTitle(a.sessionTitle),kind:uiText('تقييم','Assessment'),tab:'records'})),
  ...teacherReviews.filter(r=>[r.student,r.teacher,r.sessionTitle,r.comment].join(' ').toLocaleLowerCase().includes(searchNeedle)).map(r=>({id:'review-'+r.id,title:r.student,detail:safeClassTitle(r.sessionTitle),kind:uiText('تقييم معلم','Teacher review'),tab:'people'}))
 ].slice(0,12):[]
 const [selectedChat,setSelectedChat]=useState(chats[0]?.id||'')
 useEffect(()=>{if(!chats.some(chat=>chat.id===selectedChat))setSelectedChat(chats[0]?.id||'')},[chats,selectedChat])
 const selectedChatPerson=chats.find(chat=>chat.id===selectedChat)
 const selectedChatMessages=selectedChatPerson?.threadKey&&Array.isArray(chatThreads[selectedChatPerson.threadKey])?chatThreads[selectedChatPerson.threadKey].filter(message=>typeof message==='string'):[]
 const selectedPersonSessions=selectedPerson?(selectedPerson.role==='طالب'?sessions.filter(session=>sessionStudentPeople(session,people).some(person=>person.id===selectedPerson.id)):sessions.filter(session=>personReferenceMatches(session.teacher,session.teacherId,selectedPerson.id,'معلم',people))):[];
 const selectedPersonAttendance=selectedPerson?.role==='طالب'?attendance.filter(record=>personReferenceMatches(record.student,record.studentId,selectedPerson.id,'طالب',people)):[];
 const selectedPersonEligibleSessions=selectedPersonSessions.filter(session=>session.status!=='cancelled'&&session.date<=dateKey(new Date()));
 const selectedPersonReviews=selectedPerson?.role==='معلم'?teacherReviews.filter(review=>review.teacher===selectedPerson.name&&review.isVisible!==false):[];
 const selectedPersonStudents=selectedPerson?.role==='معلم'?new Set(selectedPersonSessions.flatMap(session=>sessionStudentPeople(session,people).map(person=>person.id))).size:0;
 const selectedPersonStats=selectedPerson?.role==='طالب'?{studentProgress:selectedPersonEligibleSessions.length?Math.round(selectedPersonSessions.filter(session=>session.status==='completed').length/selectedPersonEligibleSessions.length*100):0,attendanceRate:selectedPersonAttendance.length?Math.round(selectedPersonAttendance.filter(record=>record.status==='present'||record.status==='late').length/selectedPersonAttendance.length*100):0}:{studentCount:selectedPersonStudents,averageRating:selectedPersonReviews.length?selectedPersonReviews.reduce((sum,review)=>sum+Number(review.rating||0),0)/selectedPersonReviews.length:null};
 async function addPerson(e:FormEvent){
   e.preventDefault();setPersonError('');setPersonSuccess('');
   const cleanName=name.trim(),cleanEmail=email.trim().toLowerCase(),normalizedPhone=phone.replace(/\D/g,'');
   if(!cleanName||!cleanEmail){setPersonError(uiText('اكتب الاسم والبريد الإلكتروني.','Enter the name and email address.'));return}
   if(!/^01[0125][0-9]{8}$/.test(normalizedPhone)){setPersonError(uiText('رقم الهاتف لازم يكون رقمًا مصريًا صحيحًا من 11 رقمًا.','Enter a valid 11-digit Egyptian phone number.'));return}
   if(people.some(p=>p.email.toLowerCase()===cleanEmail)||(!isAcademyAuthConfigured()&&demoUsers.some(u=>u.email.toLowerCase()===cleanEmail))){setPersonError(uiText('البريد الإلكتروني مستخدم بالفعل. استخدم بريدًا مختلفًا.','This email address is already in use. Enter a different email.'));return}
   if(people.some(p=>p.phone&&p.phone.replace(/\D/g,'')===normalizedPhone)){setPersonError(uiText('رقم الهاتف مستخدم بالفعل في حساب آخر.','This phone number is already used by another account.'));return}
   if(isAcademyAuthConfigured()){
    try{
     const created=await createAcademyMember({name:cleanName,email:cleanEmail,phone:normalizedPhone,role:role==='طالب'?'student':'teacher'});
     setPeople(rows=>[...rows,{id:created.personId,authUserId:created.authUserId,username:'user_'+created.authUserId.replace(/-/g,'').slice(0,12),name:cleanName,email:cleanEmail,phone:normalizedPhone,role:role as AcademyPerson['role'],active:true}]);
     setName('');setEmail('');setPhone('');
     setPersonSuccess(uiText('تم إنشاء الحساب وإرسال دعوة تفعيل إلى البريد الإلكتروني.','The account was created and an activation invitation was emailed.'));
    }catch{setPersonError(uiText('تعذر إنشاء الحساب حاليًا. راجع البيانات وحاول مرة أخرى.','Could not create the account right now. Check the details and try again.'))}
    return
   }
   setPeople(rows=>[...rows,{id:crypto.randomUUID(),name:cleanName,email:cleanEmail,phone:normalizedPhone,role:role as AcademyPerson['role']}]);
   setName('');setEmail('');setPhone('');setPersonSuccess(uiText('تمت إضافة الحساب إلى القائمة المحلية.','The account was added to the local list.'));
  }
async function savePersonUsername(person:AcademyPerson){const raw=(usernameDrafts[person.id]??person.username??'').trim().replace(/^@/,'').toLowerCase();setUsernameError('');setUsernameSuccess('');if(!/^[a-z0-9_]{3,30}$/.test(raw)){setUsernameError(uiText('المعرّف من 3 إلى 30 حرفًا: حروف إنجليزية صغيرة أو أرقام أو _.','Username must be 3-30 characters: lowercase letters, numbers, or _.'));return}if(people.some(other=>other.id!==person.id&&other.username?.toLowerCase()===raw)){setUsernameError(uiText('المعرّف مستخدم بالفعل. اختر معرّفًا آخر.','That username is already in use. Choose another.'));return}setUsernameBusy(person.id);try{if(isAcademyAuthConfigured()){if(!person.authUserId)throw new Error(uiText('تعذر تحديد حساب المستخدم المستهدف. حدّث قائمة المستخدمين وحاول مجددًا.','Could not resolve the target account. Refresh the user list and retry.'));await updateAcademyUsername(person.authUserId,raw)}setPeople(rows=>rows.map(item=>item.id===person.id?{...item,username:raw}:item));setUsernameDrafts(rows=>({...rows,[person.id]:raw}));setUsernameSuccess(uiText('تم حفظ المعرّف الفريد.','Unique username saved.'));window.dispatchEvent(new Event('ward-username-updated'))}catch(error){setUsernameError(friendlyUiError(error,uiText('تعذر حفظ المعرّف.','Could not save username.')))}finally{setUsernameBusy('')}}
function addGroup(e:FormEvent){
   e.preventDefault();
   const teacher=people.find(person=>person.id===groupTeacherId&&person.role==='معلم');
   const students=groupStudentIds.map(id=>people.find(person=>person.id===id&&person.role==='طالب')).filter((person):person is AcademyPerson=>Boolean(person));
   if(!groupName.trim()||!groupDays.length||!students.length||!teacher){setGroupError(uiText('أكمل اسم الحلقة واختر المحفّظ والطلاب.','Enter a group name and select a teacher and students.'));return}
   if(!Number.isInteger(Number(groupCapacity))||Number(groupCapacity)<1||Number(groupCapacity)>100||students.length>Number(groupCapacity)){setGroupError(uiText('عدد الطلاب المختارين يتجاوز سعة الحلقة المحددة.','The selected student count exceeds the group capacity.'));return}
   if(groups.some(group=>group.name.trim().toLocaleLowerCase()===groupName.trim().toLocaleLowerCase())){setGroupError(uiText('اسم الحلقة مستخدم بالفعل؛ اختر اسمًا مختلفًا.','This group name is already in use. Choose another name.'));return}
   if(groupMode!=='in_person'&&!isValidMeetingUrl(groupZoom,groupProvider)){setGroupError(groupProvider==='meet'?uiText('أدخل رابط Google Meet صالحًا من meet.google.com.','Enter a valid Google Meet URL from meet.google.com.'):uiText('أدخل رابط Zoom صالحًا من نطاق Zoom الرسمي.','Enter a valid Zoom URL from the official Zoom domain.'));return}
   const group:AcademyGroup={id:crypto.randomUUID(),name:groupName.trim(),teacher:teacher.name,teacherId:teacher.id,students:students.map(person=>person.name),studentIds:students.map(person=>person.id),capacity:Number(groupCapacity),mode:groupMode,days:groupDays,time:groupTime,duration:Number(groupDuration),meetingUrl:groupZoom.trim(),meetingProvider:groupProvider,status:'active'};
   const generated:SessionRecord[]=[];
   const timezone=academyTimezone||sessions.find(s=>s.academyTimezone)?.academyTimezone;const academyToday=academyTodayKey(timezone);const [academyYear,academyMonth,academyDay]=academyToday.split('-').map(Number);
   for(let offset=0;offset<28;offset++){
    const d=new Date(Date.UTC(academyYear,academyMonth-1,academyDay+offset,12));const date=d.toISOString().slice(0,10),day=weekDays[d.getUTCDay()];
    if(!group.days.includes(day)||academyDateTimeEpoch(date,group.time,timezone)<=Date.now())continue;
    const candidate={teacher:group.teacher,teacherId:group.teacherId,students:group.students,studentIds:group.studentIds,date,time:group.time,duration:group.duration,academyTimezone:timezone};
    if(hasScheduleConflict(sessions,candidate)){setGroupError(uiText('تعارض في جدول المعلم أو أحد الطلاب يوم ','A scheduling conflict affects the teacher or a student on ')+(readLanguage()==='en'?({الأحد:'Sunday',الإثنين:'Monday',الثلاثاء:'Tuesday',الأربعاء:'Wednesday',الخميس:'Thursday',الجمعة:'Friday',السبت:'Saturday'} as Record<string,string>)[day]||day:day)+uiText('؛ لم يتم إنشاء الحلقة أو أي حصة منها.','; the group and its sessions were not created.'));return}
    generated.push({id:crypto.randomUUID(),title:'جلسة '+group.name,student:group.students[0],studentId:group.studentIds?.[0],students:group.students,studentIds:group.studentIds,teacher:group.teacher,teacherId:group.teacherId,groupId:group.id,groupName:group.name,date,time:group.time,duration:group.duration,academyTimezone:academyTimezone||sessions.find(s=>s.academyTimezone)?.academyTimezone,mode:group.mode,meetingUrl:group.meetingUrl,meetingProvider:group.meetingProvider||groupProvider,status:'planned'});
   }
   if(!generated.length){setGroupError(uiText('لا توجد مواعيد مستقبلية مطابقة لأيام الحلقة خلال فترة الجدولة.','No future dates match the group days within the scheduling period.'));return}
   setGroups(rows=>[...rows,group]);setSessions(rows=>[...rows,...generated]);setGroupName('');setGroupZoom('');setGroupProvider('zoom');setGroupError('');
  }
  function updateGroupMeetingProvider(groupId:string,provider:'zoom'|'meet'){const group=groups.find(g=>g.id===groupId);const meetingUrl=group&&isValidMeetingUrl(group.meetingUrl,provider)?group.meetingUrl:'';setGroups(rows=>rows.map(g=>g.id===groupId?{...g,meetingProvider:provider,meetingUrl}:g));setSessions(rows=>rows.map(s=>s.groupId===groupId&&s.status!=='completed'&&s.status!=='cancelled'?{...s,meetingProvider:provider,meetingUrl}:s))}
  function updateGroupMeetingLink(groupId:string,value:string){const group=groups.find(g=>g.id===groupId);const url=value.trim();if(url&&!isValidMeetingUrl(url,group?.meetingProvider))return;setGroups(rows=>rows.map(g=>g.id===groupId?{...g,meetingUrl:url}:g));setSessions(rows=>rows.map(s=>s.groupId===groupId&&s.status!=='completed'&&s.status!=='cancelled'?{...s,meetingUrl:url}:s))}
  async function addSession(e:FormEvent){
   e.preventDefault();
   if(!adminTimezone){setSessionError(uiText('الوقت غير متاح.','Unavailable.'));return}
   const group=groups.find(item=>item.id===selectedGroupId);
   const student=people.find(person=>person.id===sessionStudentId&&person.role==='طالب');
   const teacher=people.find(person=>person.id===sessionTeacherId&&person.role==='معلم');
   if(!sessionTitle.trim()||!sessionDate||!sessionTime||!student||!teacher){setSessionError(uiText('راجع عنوان الحصة والطالب والمعلم والموعد.','Check the class title, student, teacher, and schedule.'));return}
   if(sessionMode!=='in_person'&&!isValidMeetingUrl(meetingUrl,meetingProvider)){setSessionError(meetingProvider==='meet'?uiText('الحصة الأونلاين أو الهجينة تحتاج رابط Google Meet صالحًا.','Online and hybrid classes require a valid Google Meet URL.'):uiText('الحصة الأونلاين أو الهجينة تحتاج رابط Zoom صالحًا.','Online and hybrid classes require a valid Zoom URL.'));return}
   if(group&&group.status!=='active'){setSessionError(uiText('لا يمكن جدولة حصة داخل حلقة موقوفة.','A class cannot be scheduled in a paused group.'));return}
   if(group&&((group.teacherId&&group.teacherId!==teacher.id)||(!group.teacherId&&group.teacher!==teacher.name))){setSessionError(uiText('المعلم المختار لا يطابق معلم الحلقة.','The selected teacher does not match the group teacher.'));return}
   const weekday=weekDays[new Date(sessionDate+'T12:00:00').getDay()];
   if(group&&!group.days.includes(weekday)){setSessionError(uiText('التاريخ المختار لا يطابق أيام الحلقة: ','The selected date does not match the group days: ')+group.days.join('، '));return}
   if(new Date(`${sessionDate}T${sessionTime}:00`).getTime()<=Date.now()){setSessionError(uiText('لا يمكن إنشاء حصة في موعد سابق أو بدأ بالفعل.','A class cannot be created in the past or after it has started.'));return}
   const students=group?.students?.length?group.students:[student.name];
   const studentIds=group?.studentIds?.length?group.studentIds:[student.id];
   if(hasScheduleConflict(sessions,{teacher:teacher.name,teacherId:teacher.id,students,studentIds,date:sessionDate,time:sessionTime,duration:Number(sessionDuration),academyTimezone:academyTimezone||sessions.find(s=>s.academyTimezone)?.academyTimezone})){setSessionError(uiText('يوجد تعارض زمني مع حصة أخرى للمعلم أو أحد الطلاب المختارين.','The schedule conflicts with another class for the teacher or a selected student.'));return}
   const sessionId=crypto.randomUUID();const syncSessionIds=Object.fromEntries(studentIds.map((studentId,index)=>[studentId,index===0?sessionId:crypto.randomUUID()]));const sessionTimezone=academyTimezone||sessions.find(s=>s.academyTimezone)?.academyTimezone;const startsAt=sessionTimezone?academyLocalDateTimeToUtc(sessionDate+'T'+sessionTime,sessionTimezone):new Date(sessionDate+'T'+sessionTime+':00').toISOString();const endsAt=new Date(new Date(startsAt).getTime()+Number(sessionDuration)*60000).toISOString();if(!await restoreAcademySession()||studentIds.some(studentId=>!enqueueAcademyOperation('session.schedule',syncSessionIds[studentId],{studentId,teacherId:teacher.id,title:sessionTitle.trim(),startsAt,endsAt,mode:sessionMode,meetingUrl:meetingUrl.trim(),meetingProvider})))return setSessionError(uiText('سجّل الدخول.','Sign in.'))
   setSessions(rows=>[...rows,{id:sessionId,syncSessionIds,title:sessionTitle.trim(),student:students[0],studentId:studentIds[0],students,studentIds,teacher:teacher.name,teacherId:teacher.id,groupId:group?.id,groupName:group?.name,date:sessionDate,time:sessionTime,startsAt,endsAt,duration:Number(sessionDuration),academyTimezone:sessionTimezone,mode:sessionMode,meetingUrl:meetingUrl.trim(),meetingProvider,status:'planned'}]);
   setSessionTitle('');setMeetingUrl('');setMeetingProvider('zoom');setSessionError('');
  }
  function selectGroup(id:string){setSelectedGroupId(id);const g=groups.find(x=>x.id===id);if(!g)return;setSessionTeacherId(g.teacherId||people.find(person=>person.name===g.teacher&&person.role==='معلم')?.id||'');setSessionStudentId(g.studentIds?.[0]||people.find(person=>person.name===g.students[0]&&person.role==='طالب')?.id||'');setSessionTime(g.time);setSessionDuration(String(g.duration));setSessionMode(g.mode);setMeetingProvider(g.meetingProvider||'zoom');setMeetingUrl(g.meetingUrl)}
 async function decidePostponement(request:PostponementRequest,decision:'approved'|'rejected'){
  const session=sessions.find(s=>s.id===request.sessionId);
  if(decision==='approved'){
   if(!session||session.status!=='planned'){setPostponementError(uiText('لا يمكن اعتماد طلب لحصة غير مجدولة أو غير موجودة.','This request cannot be approved because the class is missing or no longer scheduled.'));return}
   if(academyDateTimeEpoch(request.proposedDate,request.proposedTime,session.academyTimezone)<=Date.now()){setPostponementError(uiText('الموعد البديل يجب أن يكون في المستقبل.','The proposed time must be in the future.'));return}
   const students=session.students?.length?session.students:[session.student];
   if(hasScheduleConflict(sessions,{teacher:session.teacher,teacherId:session.teacherId,students,studentIds:session.studentIds,date:request.proposedDate,time:request.proposedTime,duration:session.duration,academyTimezone:session.academyTimezone},session.id)){setPostponementError(uiText('الموعد البديل يتعارض مع حصة أخرى للمعلم أو أحد الطلاب.','The proposed time conflicts with another class for the teacher or a student.'));return}
  }
  const note=decision==='approved'?'تم اعتماد الموعد البديل':'تم رفض طلب التأجيل';
  try{if(user.authUserId)await decideAcademyPostponementRequest({id:request.id,decision,note})}
  catch(error){setPostponementError(friendlyUiError(error,uiText('تعذر حفظ قرار التأجيل. لم يتم تغيير حالة الطلب.','Could not save the postponement decision. The request status was not changed.')));return}
  if(decision==='approved'&&session){const startsAt=academyLocalDateTimeToUtc(`${request.proposedDate}T${request.proposedTime}`,session.academyTimezone||'Africa/Cairo');const storedDuration=Date.parse(session.endsAt||'')-Date.parse(session.startsAt||'');const durationMs=Number.isFinite(storedDuration)&&storedDuration>0?storedDuration:Math.max(1,Number(session.duration)||1)*60000;const endsAt=new Date(Date.parse(startsAt)+durationMs).toISOString();setSessions(rows=>rows.map(s=>s.id===request.sessionId?{...s,date:request.proposedDate,time:request.proposedTime,startsAt,endsAt}:s));}
  setPostponementError('');setPostponements(rows=>rows.map(r=>r.id===request.id?{...r,status:decision,reviewNote:note}:r));
  await refreshPostponements();
 }
 const visibleAdminAttendance=attendance.filter(record=>!isUnapprovedDemoSessionTitle(sessions.find(session=>session.id===record.sessionId)?.title));
 const visibleAdminAssessments=assessments.filter(assessment=>!isUnapprovedDemoAssessment(assessment)&&!isUnapprovedDemoSessionTitle(assessment.sessionTitle));
 const visibleAdminWirdEntries=wirdEntries.filter(entry=>!isUnapprovedDemoWirdEntry(entry));
 const visibleAdminTeacherReviews=teacherReviews.filter(review=>!isUnapprovedDemoSessionTitle(review.sessionTitle));
 return <>{selectedPerson?<section className="admin-member-profile"><button type="button" className="plain-link admin-member-profile-back" onClick={()=>setSelectedPerson(null)}>{uiText('العودة إلى الحسابات الحالية','Back to current accounts')}</button><AcademicProfile role={selectedPerson.role==='طالب'?'student':'teacher'} initialName={selectedPerson.name} username={selectedPerson.username} userId={selectedPerson.id} accountUserId={selectedPerson.authUserId||selectedPerson.id} academyTimezone={academyTimezone||sessions.find(session=>session.academyTimezone)?.academyTimezone} stats={selectedPersonStats} academicData={selectedPerson.role==='طالب'?{sessions:selectedPersonSessions,attendance:selectedPersonAttendance,assessments:assessments.filter(record=>personReferenceMatches(record.student,record.studentId,selectedPerson.id,'طالب',people)),certificates:certificates.filter(record=>personReferenceMatches(record.student,record.studentId,selectedPerson.id,'طالب',people)),people}:{sessions:selectedPersonSessions,teacherReviews:selectedPersonReviews,people}} readOnly/></section>:<>
 {tab==='profile'&&<AcademicProfile role="admin" initialName={displayAccountName(user)} username={user.username} userId={user.id} accountUserId={user.authUserId||user.id} academyTimezone={academyTimezone||sessions.find(session=>session.academyTimezone)?.academyTimezone}/>}
 {tab==='home'&&<section className="overview-compact admin-overview">
 <section className="compact-card compact-focus admin-next-session"><div className="compact-card-head"><h2>{uiText('أقرب حصة','Next class')}</h2><button className="plain-link" onClick={()=>setTab('calendar')}>{uiText('التقويم','Calendar')}</button></div>{nextAdminSession?<div className="compact-focus-line" key={nextAdminSession.id}><b>{safeClassTitle(nextAdminSession.title)}</b><span>{safeSessionText(nextAdminSession.student,'—')} · {safeSessionDay(nextAdminSession.date,uiText('التاريخ غير محدد','Date not set'))} · {safeSessionTime(nextAdminSession.time,nextAdminSession.duration,uiText('الوقت غير محدد','Time not set'),uiText('المدة غير محددة','Duration not set'),uiText('دقيقة','min'))}</span></div>:<small>{uiText('لا توجد حصة جارية أو قادمة.','No current or upcoming class.')}</small>}</section>
 <header className="compact-heading"><div><span className="eyebrow">{uiText('إدارة الأكاديمية','Academy administration')}</span><h1>{uiText('نظرة عامة','Overview')}</h1><p>{uiText('ملخص سريع للأكاديمية.','A quick academy summary.')}</p></div></header>
 <WirdRoleHero role="admin"/>
 <Button onClick={()=>setTab('people')}><Plus size={17}/>{uiText('إضافة طالب أو معلم','Add a student or teacher')}</Button>
 <section className="admin-global-search" aria-label={uiText('البحث العام في الأكاديمية','Academy global search')}>
  <label htmlFor="admin-global-search-input"><Search size={18}/>{uiText('بحث عام','Global search')}</label>
  <input id="admin-global-search-input" type="search" value={adminSearch} onChange={e=>setAdminSearch(e.target.value)} placeholder={uiText('ابحث عن طالب أو معلم أو حلقة أو حصة أو فاتورة…','Search students, teachers, groups, classes or invoices…')} autoComplete="off"/>
  {adminSearch.trim()&&<div className="admin-global-search-results" role="list" aria-live="polite">{adminSearchResults.length?adminSearchResults.map(result=><button type="button" role="listitem" key={result.id} onClick={()=>{setTab(result.tab);setAdminSearch('')}}><span><b>{result.title}</b><small>{result.detail}</small></span><em>{result.kind}</em></button>):<p>{uiText('لا توجد نتائج مطابقة.','No matching results.')}</p>}</div>}
 </section>
 <div className="compact-stats"><article><small>{uiText('المستخدمون','Users')}</small><b dir="rtl" lang="ar">{formatLocaleDigits(people.length)}</b></article><article><small>{uiText('الحصص القادمة','Upcoming classes')}</small><b>{formatLocaleDigits(upcomingAdminSessions.length)}</b></article><article><small>{uiText('التأجيلات المعلقة','Pending postponements')}</small><b className="pending-count" dir="rtl" lang="ar">{formatPendingCount(uniquePostponements.filter(r=>r.status==='pending').length)}</b></article></div>
 <section className="compact-card compact-focus"><div className="compact-card-head"><h2>{uiText('يحتاج متابعة','Needs attention')}</h2><button className="plain-link" onClick={()=>setTab('postponements')}>{uiText('التأجيلات','Postponements')}</button></div>{uniquePostponements.filter(r=>r.status==='pending').slice(0,2).map(r=><div className="compact-row" key={r.id}><b>{r.student}</b><small style={{fontSize:12,color:'#4f665b'}}>{safeClassTitle(r.sessionTitle)} · {sessionDateLabel(r.proposedDate)}</small></div>)}{!uniquePostponements.some(r=>r.status==='pending')&&<small>{uiText('لا توجد طلبات معلقة.','No pending requests.')}</small>}</section>
</section>}
{tab==='home'&&<button type="button" className="btn outline" aria-expanded={operationsOpen} onClick={()=>setOperationsOpen(value=>!value)}>{operationsOpen?uiText('إخفاء مركز التشغيل','Hide operations center'):uiText('مركز التشغيل','Operations center')}</button>}
{tab==='home'&&operationsOpen&&<AdminOperationsCenter people={people} sessions={sessions} postponements={uniquePostponements} reviews={teacherReviews} invoices={invoices} academyTimezone={academyTimezone||sessions.find(session=>session.academyTimezone)?.academyTimezone} onTab={tab=>tab==='learning'?navigate('/admin/learning'):setTab(tab)} onPersonCreated={person=>setPeople(rows=>rows.some(row=>row.email.toLowerCase()===person.email.toLowerCase())?rows:[...rows,person])} onInvoicesUpdated={rows=>setInvoices(rows)}/>}
{tab==='people'&&<><PageTitle eyebrow={uiText('إدارة الحسابات','Account management')} title={uiText('المستخدمون','Users')} desc={uiText('أنشئ حسابات المعلمين والطلاب؛ لا يوجد تسجيل ذاتي.','Create teacher and student accounts. Self-registration is disabled.')}/><div className="admin-two"><details className="form-disclosure"><summary>{uiText('إضافة طالب أو معلم','Add a student or teacher')}</summary><form className="panel admin-form" onSubmit={addPerson}><h3><UserPlus size={18}/> {uiText('إضافة معلم أو طالب','Add a teacher or student')}</h3><label>{uiText('الاسم','Name')}<input required value={name} onChange={e=>setName(e.target.value)} placeholder={uiText('الاسم بالكامل','Full name')}/></label><label>{uiText('البريد الإلكتروني','Email address')}<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/></label><label>{uiText('رقم الهاتف المصري','Egyptian phone number')}<input required type="tel" inputMode="numeric" pattern="01[0125][0-9]{8}" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="01012345678"/></label><label>{uiText('نوع الحساب','Account type')}<select value={role} onChange={e=>setRole(e.target.value)}><option>{uiText('طالب','Student')}</option><option>{uiText('معلم','Teacher')}</option></select></label>{personError&&<p className="form-error" role="alert">{personError}</p>}{personSuccess&&<p className="form-success" role="status">{personSuccess}</p>}<Button type="submit">{uiText('إنشاء الحساب','Create account')} <Plus size={16}/></Button><small className="form-hint">{isAcademyAuthConfigured()?uiText('سيتم إنشاء عضوية أكاديمية حقيقية وإرسال دعوة تفعيل بالبريد.','A real academy membership will be created and an activation invitation will be sent by email.'):uiText('رقم الهاتف مطلوب. إنشاء الحساب هنا محاكاة محلية ولا ينشئ مستخدمًا حقيقيًا على الخادم.','A phone number is required. Account creation here is a local simulation and does not create a real server user.')}</small></form></details><Panel title={uiText('الحسابات الحالية','Current accounts')+` (${people.length})`}>{people.length?people.map(p=><article className="person-profile-card person-profile-card--interactive" key={p.email} style={{position:'relative',isolation:'isolate',cursor:'pointer'}}><button type="button" className="person-profile-card-hit" onClick={()=>setSelectedPerson(p)} aria-label={uiText('فتح الملف الشخصي لـ '+p.name,'Open '+p.name+' profile')} style={{position:'absolute',inset:0,zIndex:1,width:'100%',height:'100%',margin:0,padding:0,border:0,borderRadius:'inherit',background:'transparent',cursor:'pointer'}}/><div className="person-profile-summary" aria-hidden="true" style={{position:'relative',zIndex:0,pointerEvents:'none'}}><span className="user-avatar">{personInitial(p.name)}</span><span className="person-profile-main"><b>{p.name}</b><small>{academyRoleLabel(p.role)}</small></span><span className="role-tag">{p.active===false?uiText('معطّل','Disabled'):academyRoleLabel(p.role)}</span><span className="person-profile-open">{uiText('فتح الملف الشخصي','Open profile')}</span></div><details className="person-profile-actions-disclosure" style={{position:'relative',zIndex:2}}><summary className="person-profile-summary">{uiText('إجراءات الحساب','Account actions')}</summary><div className="person-profile-details"><small className="person-email" dir="ltr" title={p.email}>{p.email}</small><small>{p.phone||uiText('بدون رقم هاتف','No phone number')}</small><div className="person-username-editor"><label>{uiText('المعرّف','Username')}<bdi dir="ltr">@{p.username||'—'}</bdi></label><div><span aria-hidden="true">@</span><input aria-label={uiText('معرّف '+p.name,'Username for '+p.name)} dir="ltr" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={usernameDrafts[p.id]??p.username??''} onChange={e=>setUsernameDrafts(rows=>({...rows,[p.id]:e.target.value}))} placeholder="mohamed"/><button type="button" className="plain-link" disabled={usernameBusy===p.id} onClick={()=>void savePersonUsername(p)}>{usernameBusy===p.id?uiText('جارٍ الحفظ…','Saving…'):uiText('حفظ المعرّف','Save username')}</button></div></div>{(usernameError||usernameSuccess)&&<small className={usernameError?'form-error':'form-success'} role="status">{usernameError||usernameSuccess}</small>}<div className="person-actions"><button type="button" className="plain-link" onClick={()=>setPeople(rows=>rows.map(item=>item.id===p.id?{...item,active:item.active===false}:item))}>{p.active===false?uiText('تفعيل الحساب','Enable account'):uiText('تعطيل الحساب','Disable account')}</button><button type="button" className="more-btn" title={copiedEmail===p.email?uiText('تم النسخ','Copied'):uiText('نسخ البريد الإلكتروني','Copy email address')} aria-label={'نسخ بريد '+p.name} onClick={()=>{void navigator.clipboard?.writeText(p.email).then(()=>setCopiedEmail(p.email)).catch(()=>setCopiedEmail(''))}}><ClipboardList size={17}/></button></div></div></details></article>):<WirdEmpty title={uiText('لا يوجد مستخدمون بعد','No users yet')} desc={uiText('أضف أول طالب أو معلم لتبدأ إدارة حسابات الأكاديمية.','Add the first student or teacher to start managing academy accounts.')}/>}</Panel></div></>}
 {tab==='groups'&&<><PageTitle eyebrow={uiText('تنظيم الحلقات','Group management')} title={uiText('الحلقات والجداول','Groups and schedules')} desc={uiText('أنشئ الحلقة وحدد المحفّظ والطلاب ونوعها وأيامها ورابط الاجتماع عند الحاجة. تُستخدم بيانات الحلقة عند إنشاء الحصص.','Create a group and choose its teacher, students, type, days, and meeting link when needed. Group details are used when scheduling classes.')}/><div className="admin-two"><details className="form-disclosure" data-os223-presentation="sheet"><summary>{uiText('إنشاء حلقة','Create group')}</summary><form className="panel admin-form" data-os223-force-sheet="true" onSubmit={addGroup}><h3><Users size={18}/> {uiText('إنشاء حلقة جديدة','Create a new group')}</h3><label>{uiText('اسم الحلقة','Group name')}<input required value={groupName} onChange={e=>setGroupName(e.target.value)} placeholder={uiText('مثال: حلقة النور','Example: Al-Noor group')}/></label><label>{uiText('السعة القصوى للطلاب','Maximum student capacity')}<input type="number" min="1" max="100" required value={groupCapacity} onChange={e=>setGroupCapacity(e.target.value)}/></label><label>{uiText('المحفّظ','Quran teacher')}<select value={groupTeacherId} onChange={e=>setGroupTeacherId(e.target.value)}>{people.filter(p=>p.role==='معلم').map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label>{uiText('الطلاب','Students')}<select multiple value={groupStudentIds} onChange={e=>setGroupStudentIds(Array.from(e.target.selectedOptions).map(o=>o.value))}>{people.filter(p=>p.role==='طالب').map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><small className="form-hint">{uiText('على الكمبيوتر استخدم Ctrl أو Cmd لاختيار أكثر من طالب.','On desktop, use Ctrl or Cmd to select multiple students.')}</small><label>{uiText('نوع الحلقة','Group type')}<select value={groupMode} onChange={e=>setGroupMode(e.target.value as AcademyGroup['mode'])}><option value="online">{uiText('أونلاين','Online')}</option><option value="in_person">{uiText('حضوري','In person')}</option><option value="hybrid">{uiText('هجين','Hybrid')}</option></select></label><div className="group-days-field"><b>{uiText('أيام الحلقة','Group days')}</b><div>{weekDays.map(day=><label key={day}><input type="checkbox" checked={groupDays.includes(day)} onChange={e=>setGroupDays(rows=>e.target.checked?[...rows,day]:rows.filter(x=>x!==day))}/>{readLanguage()==='en'?weekDayLabel(day):day}</label>)}</div></div><div className="quick-fields"><label>{uiText('الوقت','Time')}<input type="time" value={groupTime} onChange={e=>setGroupTime(e.target.value)}/></label><label>{uiText('المدة بالدقائق','Duration in minutes')}<input type="number" min="15" max="180" step="5" value={groupDuration} onChange={e=>setGroupDuration(e.target.value)}/></label></div>{groupMode!=='in_person'&&<><label>{uiText('منصة الاجتماع','Meeting provider')}<select value={groupProvider} onChange={e=>{setGroupProvider(e.target.value as 'zoom'|'meet');setGroupZoom('')}}><option value="zoom">Zoom</option><option value="meet">Google Meet</option></select></label><label>{groupProvider==='meet'?uiText('رابط Google Meet للحلقة','Group Google Meet link'):uiText('رابط Zoom للحلقة','Group Zoom link')}<input type="url" value={groupZoom} onChange={e=>setGroupZoom(e.target.value)} placeholder={groupProvider==='meet'?'https://meet.google.com/xxx-yyyy-zzz':'https://zoom.us/j/...'}/></label></>}{groupError&&<p className="form-error">{groupError}</p>}<Button type="submit">{uiText('إنشاء الحلقة','Create group')} <Plus size={16}/></Button></form></details><Panel title={uiText('الحلقات','Groups')+` (${groups.length})`}>{groups.length?groups.map(g=><article className="group-card" key={g.id}><div className="group-card-head"><b>{g.name}</b><span className={'status '+(g.status==='active'?'done':'')}>{g.status==='active'?uiText('نشطة','Active'):uiText('موقوفة','Paused')}</span></div><p>{g.teacher}</p><small>{g.students.length}/{g.capacity||g.students.length} {uiText('طالب','students')}</small><small>{g.students.join('، ')}</small><small>{g.days.map(day=>readLanguage()==='en'?weekDayLabel(day):day).join(readLanguage()==='en'?', ':'، ')} · {formatTime(g.time)} · {g.duration} {uiText('دقيقة','min')} · {sessionModeLabel(g.mode)}</small>{g.mode!=='in_person'&&<><label>{uiText('منصة الاجتماع','Meeting provider')}<select value={g.meetingProvider||'zoom'} onChange={e=>updateGroupMeetingProvider(g.id,e.target.value as 'zoom'|'meet')}><option value="zoom">Zoom</option><option value="meet">Google Meet</option></select></label><label>{uiText('تحديث رابط الاجتماع','Update meeting link')}<input key={g.meetingProvider||'zoom'} type="url" defaultValue={g.meetingUrl} placeholder={g.meetingProvider==='meet'?'https://meet.google.com/xxx-yyyy-zzz':'https://zoom.us/j/...'} onBlur={e=>updateGroupMeetingLink(g.id,e.currentTarget.value)}/></label>{isValidMeetingUrl(g.meetingUrl,g.meetingProvider)&&<a className="session-join-link" href={g.meetingUrl} target="_blank" rel="noopener noreferrer">{meetingProviderName(g.meetingProvider)} <Video size={14}/></a>}</>}<button className="plain-link" onClick={()=>setGroups(rows=>rows.map(x=>x.id===g.id?{...x,status:x.status==='active'?'paused':'active'}:x))}>{g.status==='active'?uiText('إيقاف الحلقة','Pause group'):uiText('تفعيل الحلقة','Activate group')}</button></article>):<WirdEmpty title={uiText('لا توجد حلقات بعد','No groups yet')} desc={uiText('أنشئ أول حلقة وحدد المحفّظ والطلاب والجدول لتظهر هنا.','Create the first group and assign its teacher, students, and schedule to see it here.')}/>}</Panel></div></>}
 {tab==='calendar'&&<><PageTitle eyebrow={uiText('جدول الأكاديمية','Academy schedule')} title={uiText('الكاليندر العام','Academy calendar')} desc={uiText('عرض كل حصص الأكاديمية حسب اليوم والأسبوع والشهر.','View all academy classes by day, week, or month.')}/><CalendarView sessions={sessions} role={user.role} academyTimezone={academyTimezone}/></>}
 {tab==='sessions'&&<><PageTitle eyebrow={uiText('جدولة التعليم','Class scheduling')} title={uiText('إنشاء وإدارة الحصص','Create and manage classes')} desc={uiText('الأدمن ينشئ الحصة ويربطها بالطالب والمعلم.','Admins create classes and assign students and teachers.')}/><div className="admin-two"><details className="form-disclosure" data-os223-presentation="sheet"><summary>{uiText('إنشاء حصة','Create class')}</summary><form className="panel admin-form" data-os223-force-sheet="true" onSubmit={addSession}><h3><Plus size={18}/> {uiText('إنشاء حصة جديدة','Create a new class')}</h3><label>{uiText('الحلقة','Group')}<select value={selectedGroupId} onChange={e=>selectGroup(e.target.value)}><option value="">{uiText('حصة فردية بدون حلقة','One-to-one class without a group')}</option>{groups.map(g=><option key={g.id} value={g.id}>{g.name} · {g.status==='active'?'نشطة':'موقوفة'}</option>)}</select></label><label>{uiText('عنوان الحصة','Class title')}<input required value={sessionTitle} onChange={e=>setSessionTitle(e.target.value)} placeholder={uiText('مثال: حفظ سورة البقرة','Example: Memorize Surah Al-Baqarah')}/></label><label>{uiText('الطالب','Student')}<select value={sessionStudentId} onChange={e=>setSessionStudentId(e.target.value)}>{people.filter(p=>p.role==='طالب').map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label>{uiText('المعلم','Teacher')}<select value={sessionTeacherId} onChange={e=>setSessionTeacherId(e.target.value)}>{people.filter(p=>p.role==='معلم').map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>{!adminToday&&<small className="form-hint" role="status">{uiText('توقيت الأكاديمية غير متاح؛ لن نستخدم توقيت جهازك لتحديد تاريخ الحصة.','Academy timezone is unavailable; device time will not be used to set the class date.')}</small>}<label>{uiText('التاريخ','Date')}<input required type="date" min={adminToday||undefined} value={sessionDate} onChange={e=>setSessionDate(e.target.value)}/></label><label>{uiText('الوقت','Time')}<input required type="time" value={sessionTime} onChange={e=>setSessionTime(e.target.value)}/></label><label>{uiText('المدة بالدقائق','Duration in minutes')}<input type="number" min="15" max="180" step="5" value={sessionDuration} onChange={e=>setSessionDuration(e.target.value)}/></label><label>{uiText('نوع الحصة','Class type')}<select value={sessionMode} onChange={e=>setSessionMode(e.target.value as 'online'|'in_person')}><option value="online">{uiText('أونلاين','Online')}</option><option value="in_person">{uiText('حضوري','In person')}</option><option value="hybrid">{uiText('هجين','Hybrid')}</option></select></label>{sessionMode!=='in_person'&&<><label>{uiText('منصة الاجتماع','Meeting provider')}<select value={meetingProvider} onChange={e=>{setMeetingProvider(e.target.value as 'zoom'|'meet');setMeetingUrl('')}}><option value="zoom">Zoom</option><option value="meet">Google Meet</option></select></label><label>{meetingProvider==='meet'?uiText('رابط Google Meet','Google Meet URL'):uiText('رابط Zoom','Zoom URL')}<input type="url" required value={meetingUrl} onChange={e=>setMeetingUrl(e.target.value)} placeholder={meetingProvider==='meet'?'https://meet.google.com/xxx-yyyy-zzz':'https://zoom.us/j/...'}/></label></>}{sessionError&&<p className="form-error">{sessionError}</p>}<Button type="submit" disabled={!adminToday}>{uiText('إنشاء الحصة','Create class')} <CalendarDays size={16}/></Button><small className="form-hint">{uiText('تظهر الحصة في تقويم الطلاب والمحفّظ. اختر يومًا من أيام الحلقة.','Classes appear on the group and teacher calendars. Choose a group day.')}</small></form></details><Panel title={uiText('الحصص المجدولة','Scheduled classes')+` (${sessions.length})`}>{sessions.map(s=><div className="session-admin-row" key={s.id}><div><b>{safeClassTitle(s.title)}</b><small>{s.groupName||uiText('حصة فردية','Individual lesson')} · {s.students?.join('، ')||s.student} · {s.teacher} · {sessionDateLabel(s.date)} · {formatTime(s.time)} · {s.duration} {uiText('دقيقة','minutes')} · {sessionModeLabel(s.mode)}</small>{s.mode!=='in_person'&&<small className="form-hint">{meetingProviderName(s.meetingProvider)} · {uiText('الرابط متاح فقط بعد تحقق الخادم.','Link is available only after server verification.')}</small>}</div><span className={`status ${s.status==='completed'?'done':s.status==='active'?'pending':''}`}>{sessionStatusLabel(s.status)}</span><Link className="plain-link" to={`/admin/session/${s.id}`}>{uiText('التفاصيل','Details')}</Link><button className="plain-link" onClick={()=>setSessions(rows=>rows.map(x=>x.id===s.id?{...x,status:'cancelled'}:x))} disabled={s.status==='completed'||s.status==='cancelled'}>{uiText('إلغاء','Cancel')}</button></div>)}</Panel></div></>}
 {tab==='postponements'&&<><PageTitle eyebrow={uiText('إدارة الطلبات','Request management')} title={uiText('الموافقة على التأجيل','Postponement approvals')} desc={uiText('راجع سبب الطلب وقرر الموافقة أو الرفض. القرار من صلاحيات الأدمن.','Review the reason and approve or reject the request. This decision is restricted to admins.')}/><Panel title={uiText('طلبات التأجيل','Postponement requests')}><div className="panel-head"><small role="status">{uiText('تحديث تلقائي كل 10 ثوانٍ','Auto-refresh every 10 seconds')}</small><button type="button" className="plain-link" onClick={()=>void refreshPostponements()} disabled={postponementRefreshing}><RefreshCw size={14}/> {postponementRefreshing?uiText('جارٍ التحديث…','Refreshing…'):uiText('تحديث الطلبات','Refresh requests')}</button></div>{postponementLoadError&&<small className="form-hint" role="alert">{postponementLoadError}</small>}{postponementError&&<small className="form-hint" role="alert">{postponementError}</small>}<div className="request-list">{uniquePostponements.map(r=><div className="request-card" key={r.id}><div className="request-main"><span className={`status ${r.status==='pending'?'pending':r.status==='approved'?'done':''}`}>{r.status==='pending'?(language==='en'?'New request':'طلب جديد'):r.status==='approved'?uiText('تمت الموافقة','Approved'):uiText('مرفوض','Rejected')}</span><h3>{r.student}</h3><p>{r.sessionTitle}</p><small>{(language==='en'?'Current time:':'الموعد الحالي:')} {sessionDateLabel(r.originalDate)} · {r.originalTime}</small><small>{(language==='en'?'Proposed time:':'الموعد المقترح:')} {sessionDateLabel(r.proposedDate)} · {r.proposedTime}</small><small>{(language==='en'?'Reason:':'السبب:')} {r.reason}</small>{r.reviewNote&&<small>{r.reviewNote}</small>}</div>{r.status==='pending'&&<div className="request-actions"><Button kind="primary" onClick={()=>decidePostponement(r,'approved')}><Check size={15}/> {uiText('موافقة وتحديث الموعد','Approve and update schedule')}</Button><Button kind="outline" onClick={()=>decidePostponement(r,'rejected')}><X size={15}/> {uiText('رفض','Reject')}</Button></div>}</div>)}{!uniquePostponements.length&&<WirdEmpty title={uiText('لا توجد طلبات','No requests')} desc={uiText('ستظهر هنا طلبات التأجيل التي يرسلها الطلاب.','Student postponement requests will appear here.')}/>}</div></Panel></>}
 {tab==='records'&&<><PageTitle eyebrow={uiText('متابعة التشغيل','Operations monitoring')} title={uiText('سجلات الأكاديمية','Academy records')} desc={uiText('مراجعة الحضور والتسميع والورد وتقييمات المعلمين من السجلات المشتركة.','Review attendance, recitation, Wird, and teacher assessments from shared records.')}/><div className="admin-two"><Panel title={uiText('الحضور','Attendance')+` (${visibleAdminAttendance.length})`}>{visibleAdminAttendance.length?visibleAdminAttendance.map(record=><div className="session-admin-row" key={record.id}><div><b>{record.student}</b><small>{safeClassTitle(sessions.find(s=>s.id===record.sessionId)?.title||uiText('حصة غير متاحة','Class unavailable'))} · {academyDateTimeLabel(record.markedAt,academyTimezone||sessions.find(session=>session.academyTimezone)?.academyTimezone,readLanguage())}</small></div><span className="status">{record.status==='present'?uiText('حاضر','Present'):record.status==='absent'?uiText('غائب','Absent'):record.status==='late'?uiText('متأخر','Late'):uiText('معتذر','Excused')}</span></div>):<WirdEmpty title={uiText('لا توجد سجلات حضور','No attendance records')} desc={uiText('ستظهر هنا الحالات التي يسجلها المعلم يدويًا.','Statuses recorded manually by teachers will appear here.')}/>}</Panel><Panel title={uiText('نتائج التسميع والتقييم','Recitation and assessment results')+` (${visibleAdminAssessments.length})`}>{visibleAdminAssessments.length?visibleAdminAssessments.map(a=><div className="review-item" key={a.id}><b>{a.student} · {safeClassTitle(a.sessionTitle)}</b><span className="status done">{assessmentResultLabel(a.score)}</span><p>{a.note||uiText('لا توجد ملاحظات إضافية','No additional notes')}</p><small>{uiText('المعلم:','Teacher:')} {a.teacher} · <DateValue value={a.date}/></small></div>):<WirdEmpty title={uiText('لا توجد تقييمات','No assessments')} desc={uiText('ستظهر نتائج التسميع والتقييم بعد تسجيلها.','Recitation and assessment results will appear here once recorded.')}/>}</Panel><Panel title={uiText('سجل الورد','Wird journal')+` (${visibleAdminWirdEntries.length})`}>{visibleAdminWirdEntries.length?visibleAdminWirdEntries.map(entry=><div className="review-item" key={entry.id}><b>{entry.student} · {entry.s} · {entry.r}</b><span className="status">{assessmentResultLabel(entry.v)}</span><p>{entry.n||uiText('لا توجد ملاحظات','No notes')}</p><small><DateValue value={entry.d}/> · {uiText('الواجب:','Homework:')} {visibleHomeworkTitle(entry.h||'—')}</small></div>):<WirdEmpty title={uiText('سجل الورد فارغ','Wird journal is empty')} desc={uiText('ستظهر إدخالات الطلاب هنا.','Student entries will appear here.')}/>}</Panel><Panel title={uiText('تقييمات المعلمين','Teacher reviews')+` (${visibleAdminTeacherReviews.length})`}>{visibleAdminTeacherReviews.length?visibleAdminTeacherReviews.map(review=><div className="review-item" key={review.id}><b>{review.teacher} · {review.student}</b><span className="stars">{'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)}</span><span className={`status ${review.isVisible===false?'pending':'done'}`}>{review.isVisible===false?uiText('بانتظار اعتماد الإدارة','Awaiting admin approval'):uiText('معتمد ومرئي','Approved and visible')}</span><p>{review.comment||uiText('بدون تعليق','No comment')}</p><small>{safeClassTitle(review.sessionTitle)} · <DateValue value={review.date}/></small>{review.isVisible===false&&<div className="request-actions"><Button onClick={()=>void moderateTeacherReview(review,true)} disabled={moderationBusy===review.id}><Check size={15}/> {uiText('اعتماد','Approve')}</Button><Button kind="outline" onClick={()=>void moderateTeacherReview(review,false)} disabled={moderationBusy===review.id}><X size={15}/> {uiText('رفض وإخفاء','Reject and hide')}</Button></div>}</div>):<WirdEmpty title={uiText('لا توجد تقييمات معلمين','No teacher assessments')} desc={uiText('ستظهر آراء الطلاب بعد تقييم الحصص المكتملة.','Student reviews will appear here after completed classes are rated.')}/>}</Panel><Panel title={uiText('مراجعة محتوى الملفات الشخصية','Profile content moderation')+` (${profileModeration.length})`}>{moderationError&&<small className="form-hint" role="alert">{moderationError}</small>}{profileModeration.length?profileModeration.map(item=><article className="review-item" key={item.type+'-'+item.id}><span className="status pending">{uiText('بانتظار المراجعة','Awaiting review')}</span><b>{item.type==='post'?uiText('منشور','Post'):uiText('فيديو','Video')}{item.title?' · '+item.title:''}</b><p>{item.content}</p><small>{uiText('الحساب:','Account:')} {item.ownerUserId} · <DateValue value={item.createdAt.slice(0,10)}/></small><div className="request-actions"><Button onClick={()=>void moderateProfileItem(item,true)} disabled={moderationBusy===item.id}><Check size={15}/> {uiText('اعتماد ونشر','Approve and publish')}</Button><Button kind="outline" onClick={()=>void moderateProfileItem(item,false)} disabled={moderationBusy===item.id}><X size={15}/> {uiText('رفض وإخفاء','Reject and hide')}</Button></div></article>):<WirdEmpty title={uiText('لا يوجد محتوى معلق','No pending content')} desc={uiText('ستظهر المنشورات والفيديوهات الجديدة هنا قبل إتاحتها للأعضاء.','New posts and videos will appear here before being shared with members.')}/>}</Panel></div></>}
 {tab==='plans'&&<PlansAdmin people={people} demo={isLocalDemoUser(user)}/>}
 {tab==='placement'&&<PlacementRequestsAdmin demoSession={isLocalDemoUser(user)}/>}
 {tab==='home-metrics'&&<HomeFunnelAdmin/>}
 {tab==='notifications'&&<AdminNotifications people={people} user={user}/>}
 {tab==='reports'&&<AdminReports people={people} sessions={sessions} attendance={attendance} assessments={assessments} invoices={invoices} demoSession={isLocalDemoUser(user)} />}
 {tab==='payments'&&<AdminPayments people={people} invoices={invoices} setInvoices={setInvoices}/>}
 {tab==='certificates'&&<AdminCertificates people={people} sessions={sessions} assessments={assessments} certificates={certificates} setCertificates={setCertificates}/>}
 {tab==='chats'&&<><PageTitle eyebrow={uiText('الإشراف والتواصل','Supervision and communication')} title={uiText('الشات','Chat')} desc={uiText('عرض محادثات الأكاديمية ومتابعة التواصل بين الطلاب والمعلمين.','Review academy conversations and communication between students and teachers.')}/>{chats.length?<><div className="admin-chat-list">{chats.map(c=><button className={`admin-chat-row ${selectedChat===c.id?'active-chat':''}`} key={c.id} onClick={()=>setSelectedChat(c.id)}><div className="user-avatar chat-contact-avatar" role="img" aria-label={uiText('صورة رمزية للمحادثة','Chat contact avatar')}><UserRound size={20}/></div><div><b>{c.name}</b><small>{c.last}</small></div>{c.count>0&&<span className="unread">{c.count}</span>}<Eye size={17}/></button>)}</div>{selectedChatMessages.length>0&&<><div className="panel admin-chat-preview"><div className="panel-head"><h3>{uiText('محادثة','Conversation')} {selectedChatPerson?.name||uiText('الطالب','Student')}</h3><span className="status">{uiText('عرض إداري','Admin view')}</span></div><AdminChatPreviewMessages messages={selectedChatMessages}/></div><div className="admin-chat-note"><ShieldCheck size={17}/> {uiText('الاطلاع الإداري على المحادثات مخصص للإشراف وحماية سير العملية التعليمية.','Administrative chat access is reserved for supervision and safeguarding the learning process.')}</div></>}</>:<WirdEmpty title={uiText('لا توجد محادثات بعد','No conversations yet')} desc={uiText('ستظهر هنا محادثات الطلاب المرتبطة بحصصهم ومعلميهم.','Student conversations linked to their classes and teachers.')}/>}</>}
 </>}</>
}


function useAcademyInvoices(authScope?:string){return useStoredState<AcademyInvoice[]>(authScope?`ward-invoices-auth-${authScope}`:'ward-invoices-v1',[])}
function useAcademyCertificates(authScope?:string){return useStoredState<AcademyCertificate[]>(authScope?`ward-certificates-auth-${authScope}`:'ward-certificates-v1',[])}
function StudentPayments({studentId,people,invoices,setInvoices}:{studentId:string;people:AcademyPerson[];invoices:AcademyInvoice[];setInvoices:Dispatch<SetStateAction<AcademyInvoice[]>>}){const [refs,setRefs]=useState<Record<string,string>>({});const [error,setError]=useState('');const [saving,setSaving]=useState(false);
 const mine=invoices.filter(i=>i.studentId?i.studentId===studentId:uniquePersonId(i.student,'طالب',people)===studentId).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
 async function submitProof(id:string){const reference=(refs[id]||'').trim();if(!reference)return;setError('');if(isAcademyAuthConfigured()){setSaving(true);try{await submitAcademyPaymentProof(id,reference);setInvoices(await loadAcademyFinance(people));setRefs(rows=>({...rows,[id]:''}))}catch{setError(uiText('تعذر إرسال إثبات الدفع حاليًا. حاول مرة أخرى لاحقًا.','Could not submit payment proof right now. Please try again later.'))}finally{setSaving(false)}return}setInvoices(rows=>rows.map(i=>i.id===id?{...i,status:'pending',method:'إثبات تحويل يدوي',reference}:i));setRefs(rows=>({...rows,[id]:''}))}
 return <><PageTitle eyebrow={uiText('الحساب المالي','Finance')} title={uiText('المدفوعات والفواتير','Payments and invoices')} desc={uiText('راجع مستحقاتك وأرسل مرجع التحويل لمراجعته من الإدارة.','Review your dues and submit a transfer reference for administrative review.')}/><Panel title={uiText('فواتيرك','Your invoices')}>{error&&<small className="form-hint" role="alert">{error}</small>}{mine.length?mine.map(i=><article className="finance-row" key={i.id}><div><b>{i.amount.toLocaleString(readLanguage()==='en'?'en-US':'ar-EG')} {i.currency||'—'}</b><small>{uiText('استحقاق:','Due:')} {i.dueDate||uiText('غير محدد','Not set')} · {i.status==='paid'?uiText('مدفوعة','Paid'):i.status==='pending'?uiText('بانتظار المراجعة','Pending review'):uiText('غير مدفوعة','Unpaid')}</small>{i.reference&&<small>{uiText('المرجع:','Reference:')} {i.reference}</small>}</div>{i.status==='unpaid'&&<div className="proof-form"><input value={refs[i.id]||''} onChange={e=>setRefs(rows=>({...rows,[i.id]:e.target.value}))} placeholder={uiText('رقم مرجع التحويل / InstaPay','Transfer reference / InstaPay')}/><Button onClick={()=>void submitProof(i.id)} disabled={saving||!(refs[i.id]||'').trim()}>{saving?uiText('جارٍ الإرسال…','Sending…'):uiText('إرسال إثبات الدفع','Submit payment proof')}</Button></div>}</article>):<WirdEmpty title={uiText('لا توجد فواتير','No invoices')} desc={uiText('ستظهر الفواتير التي تصدرها إدارة الأكاديمية هنا.','Invoices issued by the academy will appear here.')}/>}</Panel><p className="form-hint payment-feature-note"><span className="feature-coming-soon">{uiText('قريبًا','Coming soon')}</span>{uiText('الدفع الإلكتروني المباشر غير متاح بعد. يمكنك إرسال إثبات التحويل اليدوي لمراجعته، دون أي خصم تلقائي.','Direct online payment is not available yet. You can submit a manual transfer proof for review; no automatic debit takes place.')}</p></>
}
function StudentCertificates({studentId,people,certificates}:{studentId:string;people:AcademyPerson[];certificates:AcademyCertificate[]}){const mine=certificates.filter(c=>c.studentId?c.studentId===studentId:uniquePersonId(c.student,'طالب',people)===studentId);return <><PageTitle eyebrow={uiText('إنجازاتك','Your achievements')} title={uiText('الشهادات','Certificates')} desc={uiText('الشهادات التي أصدرتها إدارة الأكاديمية باسمك.','Certificates issued to you by the academy.')}/><div className="certificate-grid">{mine.length?mine.map(c=><article className="certificate-card certificate-print-area" key={c.id}><Award size={30}/><span>وِرد أكاديمي</span><h2>{uiText('شهادة إنجاز','Certificate of achievement')}</h2><h3>{c.title}</h3><b>{c.student}</b><small>{uiText('تاريخ الإصدار:','Issue date:')} <DateValue value={c.issuedAt}/></small><small>كود التحقق: {c.code}</small><button type="button" className="certificate-print-button" onClick={()=>window.print()}><Printer size={15}/> {uiText('طباعة الشهادة','Print certificate')}</button></article>):<WirdEmpty title={uiText('لا توجد شهادات بعد','No certificates yet')} desc={uiText('ستظهر شهاداتك هنا عند إصدارها من الإدارة.','Your certificates will appear here once issued by the administration.')}/>}</div></>}
function AdminNotifications({people,user}:{people:AcademyPerson[];user:User}){
 const authNotifications=isAcademyAuthConfigured()&&Boolean(user.authUserId);const [notifications,setNotifications]=useStoredState<AcademyNotification[]>(authNotifications?`ward-notifications-auth-${user.authUserId||user.id}`:'ward-notifications-v1',[]);
 const [recipient,setRecipient]=useState('all'),[title,setTitle]=useState(''),[body,setBody]=useState(''),[saving,setSaving]=useState(false),[error,setError]=useState('');
 async function send(e:FormEvent){e.preventDefault();if(!title.trim()||!body.trim()||saving)return;setError('');if(authNotifications){const selected=people.find(p=>p.id===recipient);setSaving(true);try{await sendAcademyNotification({recipientEmail:recipient==='all'?null:(selected?.email||null),title,body});window.dispatchEvent(new Event('ward-notifications-updated'));setTitle('');setBody('')}catch(err){setError(uiText('تعذر إرسال الإشعار حاليًا. تحقق من صلاحيات حساب الإدارة ثم أعد المحاولة.','Could not send the notification right now. Check the admin account permissions and try again.'))}finally{setSaving(false)}return}setNotifications(rows=>[{id:crypto.randomUUID(),recipientId:recipient,title:title.trim(),body:body.trim(),createdAt:new Date().toISOString(),readBy:[]},...rows]);setTitle('');setBody('')}
 return <><PageTitle eyebrow={uiText('التواصل مع المستخدمين','User communication')} title={uiText('إرسال الإشعارات','Send notifications')} desc={uiText('أرسل تنبيهًا لكل الأكاديمية أو لطالب أو معلم محدد.','Send an alert to the entire academy or to a specific student or teacher.')}/><p className="form-hint notification-email-note"><span className="feature-coming-soon">{uiText('قريبًا','Coming soon')}</span> {uiText('إرسال الإشعارات عبر البريد الإلكتروني غير مفعّل بعد. الإشعارات الحالية تظهر داخل الأكاديمية فقط.','Email delivery is not enabled yet. Current notifications appear inside the academy only.')}</p><div className="admin-two"><details className="form-disclosure"><summary>{uiText('إرسال إشعار','Send notification')}</summary><form className="panel admin-form" onSubmit={send}><label>{uiText('المستلم','Recipient')}<select value={recipient} onChange={e=>setRecipient(e.target.value)}><option value="all">{uiText('كل الأكاديمية','Entire academy')}</option>{people.map(p=><option key={p.id} value={p.id}>{p.name} · {academyRoleLabel(p.role)}</option>)}</select></label><label>{uiText('عنوان الإشعار','Alert title')}<input required value={title} onChange={e=>setTitle(e.target.value)} maxLength={90}/></label><label>{uiText('نص الإشعار','Alert message')}<textarea required value={body} onChange={e=>setBody(e.target.value)} maxLength={500}/></label>{error&&<small className="form-hint" role="alert">{error}</small>}<Button type="submit" disabled={saving}><BellRing size={16}/> {saving?uiText('جارٍ الإرسال…','Sending…'):uiText('إرسال الإشعار','Send notification')}</Button></form></details><Panel title={uiText('الإشعارات المرسلة','Sent notifications')}>{notifications.length?notifications.slice(0,20).map(n=><article className="notification-item" key={n.id}><b>{n.title}</b><p>{n.body}</p><small>{n.recipientId==='all'?'كل الأكاديمية':people.find(p=>p.id===n.recipientId||p.email.toLowerCase()===n.recipientId.toLowerCase())?.name||uiText('مستخدم','User')} · {n.readBy.length} {uiText('قراءة','reads')}</small></article>):<WirdEmpty title={uiText('لا توجد إشعارات','No notifications')} desc={uiText('ابدأ بإرسال أول إشعار.','Send your first notification to get started.')}/>}</Panel></div></>}

function AdminPayments({people,invoices,setInvoices}:{people:AcademyPerson[];invoices:AcademyInvoice[];setInvoices:Dispatch<SetStateAction<AcademyInvoice[]>>}){const [studentId,setStudentId]=useState(people.find(p=>p.role==='طالب')?.id||'');const [saving,setSaving]=useState(false);const student=people.find(p=>p.id===studentId)?.name||'';const [amount,setAmount]=useState('');const [currency,setCurrency]=useState('');const [dueDate,setDueDate]=useState('');const [error,setError]=useState('');async function create(e:FormEvent){e.preventDefault();setError('');const value=Number(amount);if(!student||!Number.isFinite(value)||value<=0||!/^[A-Z]{3}$/.test(currency.trim().toUpperCase())){setError(uiText('أدخل رمز العملة المكوّن من 3 أحرف قبل إصدار الفاتورة.','Enter a 3-letter currency code before issuing the invoice.'));return}if(dueDate&&dueDate<dateKey(new Date())){setError(uiText('تاريخ استحقاق الفاتورة لا يمكن أن يكون في الماضي.','The invoice due date cannot be in the past.'));return}if(invoices.some(i=>(i.studentId?i.studentId===studentId:i.student===student)&&i.status!=='paid'&&i.amount===value&&i.dueDate===dueDate)){setError(uiText('توجد بالفعل فاتورة غير مسددة بنفس المبلغ وتاريخ الاستحقاق لهذا الطالب.','An unpaid invoice already exists for this student with the same amount and due date.'));return}if(isAcademyAuthConfigured()){setSaving(true);try{await createAcademyInvoice({studentId,amount:value,currency:currency.trim().toUpperCase(),dueDate});setInvoices(await loadAcademyFinance(people));setAmount('')}catch(e){setError(friendlyUiError(e,uiText('تعذر إصدار الفاتورة.','Could not create the invoice.')))}finally{setSaving(false)}return}setInvoices(rows=>[{id:crypto.randomUUID(),student,studentId,amount:value,dueDate,currency:currency.trim().toUpperCase(),status:'unpaid',method:'',reference:'',createdAt:new Date().toISOString()},...rows]);setAmount('')}return <><PageTitle eyebrow={uiText('الشؤون المالية','Financial affairs')} title={uiText('الدفع والفواتير','Payments and billing')} desc={uiText('أنشئ فاتورة وسجّل مراجعة إثباتات التحويل يدويًا.','Create an invoice and manually review transfer proofs.')}/><div className="admin-two"><details className="form-disclosure"><summary>{uiText('إصدار فاتورة','Create invoice')}</summary><form className="panel admin-form" onSubmit={create}><h3>{uiText('إصدار فاتورة','Create invoice')}</h3><label>{uiText('الطالب','Student')}<select value={studentId} onChange={e=>setStudentId(e.target.value)}>{people.filter(p=>p.role==='طالب').map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label>{uiText('المبلغ','Amount')}<input type="number" min="1" step="0.01" required value={amount} onChange={e=>setAmount(e.target.value)}/></label><label>{uiText('رمز العملة (3 أحرف)','Currency code (3 letters)')}<input required minLength={3} maxLength={3} pattern="[A-Za-z]{3}" value={currency} onChange={e=>setCurrency(e.target.value.toUpperCase())} placeholder="USD"/></label><label>{uiText('تاريخ الاستحقاق','Due date')}<input type="date" min={dateKey(new Date())} value={dueDate} onChange={e=>setDueDate(e.target.value)}/></label>{error&&<small className="form-hint" role="alert">{error}</small>}<Button type="submit" disabled={saving||!student||!amount}>{saving?uiText('جارٍ الحفظ…','Saving…'):uiText('إصدار الفاتورة','Create invoice')} <Plus size={16}/></Button></form></details><Panel title={uiText('الفواتير وإثباتات الدفع','Invoices and payment proofs')}>{invoices.length?invoices.map(i=><article className="finance-row" key={i.id}><div><b data-testid="invoice-amount">{i.student} · {i.amount.toLocaleString(readLanguage()==='en'?'en-US':'ar-EG')} {i.currency||'—'}</b><small>{uiText('الاستحقاق:','Due:')} {i.dueDate||'—'} · {i.status==='paid'?uiText('مدفوعة','Paid'):i.status==='pending'?uiText('بانتظار المراجعة','Pending review'):uiText('غير مدفوعة','Unpaid')}</small>{i.reference&&<small>مرجع التحويل: {i.reference}</small>}</div>{i.status==='pending'&&<div className="request-actions"><Button onClick={async()=>{if(isAcademyAuthConfigured()){setSaving(true);try{await reviewAcademyPaymentProof(i.id,true);setInvoices(await loadAcademyFinance(people))}catch(e){setError(friendlyUiError(e,uiText('تعذر تأكيد الاستلام.','Could not confirm receipt.')))}finally{setSaving(false)}}else setInvoices(rows=>rows.map(x=>x.id===i.id?{...x,status:'paid'}:x))}} disabled={saving}><Check size={15}/> {uiText('تأكيد الاستلام','Confirm receipt')}</Button><Button kind="outline" onClick={async()=>{if(isAcademyAuthConfigured()){setSaving(true);try{await reviewAcademyPaymentProof(i.id,false);setInvoices(await loadAcademyFinance(people))}catch(e){setError(friendlyUiError(e,uiText('تعذر رفض الإثبات.','Could not reject the proof.')))}finally{setSaving(false)}}else setInvoices(rows=>rows.map(x=>x.id===i.id?{...x,status:'unpaid',method:'',reference:''}:x))}} disabled={saving}>{uiText('رفض الإثبات وإعادة الإرسال','Reject proof and request resubmission')}</Button></div>}</article>):<WirdEmpty title={uiText('لا توجد فواتير','No invoices')} desc={uiText('أنشئ فاتورة للطالب لبدء متابعة الدفع.','Create an invoice for a student to start tracking payment.')}/>}</Panel></div><p className="form-hint">{uiText('لا يوجد دفع إلكتروني؛ تأكيد الاستلام يدوي من الإدارة.','No online payment; the admin confirms receipts manually.')}</p></>}
function AdminCertificates({people,sessions,assessments,certificates,setCertificates}:{people:AcademyPerson[];sessions:SessionRecord[];assessments:TeacherAssessment[];certificates:AcademyCertificate[];setCertificates:Dispatch<SetStateAction<AcademyCertificate[]>>}){const [studentId,setStudentId]=useState(people.find(p=>p.role==='طالب')?.id||'');const student=people.find(p=>p.id===studentId)?.name||'';const [title,setTitle]=useState(readLanguage()==='en'?'Memorization level completion':'إتمام مستوى الحفظ');const [error,setError]=useState('');const eligibleSessions=sessions.filter(s=>s.status==='completed'&&personReferenceMatches(s.student,s.studentId,studentId,'طالب',people)||s.status==='completed'&&(s.students||[]).some((name,index)=>personReferenceMatches(name,s.studentIds?.[index],studentId,'طالب',people)));const eligibleAssessments=assessments.filter(a=>personReferenceMatches(a.student,a.studentId,studentId,'طالب',people)&&a.sessionId&&eligibleSessions.some(s=>s.id===a.sessionId));const eligible=eligibleSessions.length>=1&&eligibleAssessments.length>=1;function issue(e:FormEvent){e.preventDefault();setError('');if(!student||!title.trim())return;if(!eligible){setError(uiText('لا يمكن إصدار الشهادة قبل إكمال حصة واحدة على الأقل وتسجيل تقييم معلم مرتبط بها.','A certificate requires at least one completed class and a linked teacher assessment.'));return}setCertificates(rows=>[{id:crypto.randomUUID(),student,title:title.trim(),studentId,issuedAt:dateKey(new Date()),code:'WARD-'+crypto.randomUUID().slice(0,8).toUpperCase()},...rows])}return <><PageTitle eyebrow={uiText('إنجازات الطلاب','Student achievements')} title={uiText('الشهادات','Certificates')} desc={uiText('معيار الإصدار: حصة مكتملة واحدة على الأقل وتقييم معلم مرتبط بها.','Issuance criteria: at least one completed class and a linked teacher assessment.')}/><div className="admin-two"><details className="form-disclosure"><summary>{uiText('إصدار شهادة','Issue certificate')}</summary><form className="panel admin-form" onSubmit={issue}><label>{uiText('الطالب','Student')}<select value={studentId} onChange={e=>{setStudentId(e.target.value);setError('')}}>{people.filter(p=>p.role==='طالب').map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label>{uiText('عنوان الإنجاز','Achievement title')}<input required value={title} onChange={e=>setTitle(e.target.value)}/></label><p className="form-hint">{uiText('الحصص المكتملة:','Completed classes:')} {eligibleSessions.length} · {uiText('التقييمات المرتبطة:','Linked assessments:')} {eligibleAssessments.length}</p>{error&&<small className="form-hint" role="alert">{error}</small>}<Button type="submit" disabled={!eligible}><Award size={16}/> {uiText('إصدار الشهادة','Issue certificate')}</Button></form></details><Panel title={uiText('الشهادات الصادرة','Issued certificates')}>{certificates.length?certificates.map(c=><div className="finance-row" key={c.id}><div><b>{c.student} · {c.title}</b><small><DateValue value={c.issuedAt}/> · {c.code}</small></div><Button kind="outline" onClick={()=>window.print()}><Printer size={15}/> {uiText('طباعة','Print')}</Button><article className="certificate-card print-only"><span>وِرد أكاديمي</span><h2>{uiText('شهادة إنجاز','Certificate of achievement')}</h2><h3>{c.title}</h3><b>{c.student}</b><small>{uiText('تاريخ الإصدار:','Issued:')} {c.issuedAt}</small><small>{uiText('كود التحقق:','Verification code:')} {c.code}</small></article></div>):<WirdEmpty title={uiText('لم تصدر شهادات','No certificates issued')} desc={uiText('ستظهر الشهادات هنا بعد إصدارها.','Issued certificates will appear here.')}/>}</Panel></div></>}
function AdminReports({people,sessions,attendance,assessments,invoices,demoSession}:{people:AcademyPerson[];sessions:SessionRecord[];attendance:AttendanceRecord[];assessments:TeacherAssessment[];invoices:AcademyInvoice[];demoSession:boolean}){
 const [cloud,setCloud]=useState<Awaited<ReturnType<typeof loadAcademyReports>>|null>(null);
 const [localCapturedAt]=useState(()=>new Date().toISOString());
 const [error,setError]=useState('');
 const cloudMode=isAcademyAuthConfigured()&&!demoSession;
 const [loading,setLoading]=useState(cloudMode);
 useEffect(()=>{if(!cloudMode)return;let active=true;void loadAcademyReports().then(data=>{if(active){setCloud(data);setError('')}}).catch(()=>{if(active)setError(uiText('تعذر تحميل التقرير السحابي حاليًا.','The cloud report is currently unavailable.'))} ).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[cloudMode]);
 const locale=readLanguage()==='en'?'en-US':'ar-EG';
 const localCompleted=sessions.filter(s=>s.status==='completed');
 const localIds=new Set(localCompleted.map(s=>s.id));
 const localAttendance=attendance.filter(a=>localIds.has(a.sessionId));
 const localAttendanceDenominator=localAttendance.filter(a=>a.status==='present'||a.status==='absent'||a.status==='late').length;
 const localAttended=localAttendance.filter(a=>a.status==='present'||a.status==='late').length;
 const localAttendanceRate=localAttendanceDenominator?localAttended*100/localAttendanceDenominator:null;
 const localStudents=people.filter(p=>p.role==='طالب').length;
 const localTeachers=people.filter(p=>p.role==='معلم').length;
 const localPaid=invoices.filter(i=>i.status==='paid').reduce((sum,i)=>sum+i.amount,0);
 const localOutstanding=invoices.filter(i=>i.status==='unpaid'||i.status==='pending').reduce((sum,i)=>sum+i.amount,0);
 const loadingLabel=uiText('جارٍ التحميل…','Loading…');
 const unavailableLabel=uiText('غير متاح','Unavailable');
 const countLabel=(value:number)=>formatIntlNumber(value,readLanguage());
 const metric=(value:number|undefined,state:string|undefined,localValue:number,emptyLabel:string)=>{
  if(!cloudMode)return countLabel(localValue);
  if(!cloud)return loading?loadingLabel:unavailableLabel;
  if(state==='empty')return emptyLabel;
  return typeof value==='number'&&Number.isFinite(value)?countLabel(value):unavailableLabel;
 };
 const students=metric(cloud?.studentCount,cloud?.metricStates.students,localStudents,uiText('لا يوجد طلاب نشطون','No active students'));
 const teachers=metric(cloud?.teacherCount,cloud?.metricStates.teachers,localTeachers,uiText('لا يوجد معلمون نشطون','No active teachers'));
 const completed=metric(cloud?.completedSessions,cloud?.metricStates.sessions,localCompleted.length,uiText('لا توجد حصص مكتملة','No completed sessions'));
 const attendanceCount=metric(cloud?.completedAttendance,cloud?.metricStates.attendance,localAttendance.length,uiText('لا توجد سجلات حضور','No attendance records'));
 const attendanceRate=cloudMode
  ?!cloud?(loading?loadingLabel:unavailableLabel):cloud.metricStates.attendanceRate==='empty'?uiText('لا توجد سجلات حضور قابلة لحساب النسبة','No eligible attendance records'):cloud.attendanceRate===null?unavailableLabel:formatIntlNumber(cloud.attendanceRate,readLanguage())+'%'
  :localAttendanceRate===null?uiText('لا توجد سجلات حضور قابلة لحساب النسبة','No eligible attendance records'):formatIntlNumber(localAttendanceRate,readLanguage())+'%';
 const assessmentCount=metric(cloud?.assessments,cloud?.metricStates.assessments,assessments.length,uiText('لا توجد تقييمات مسجلة','No recorded assessments'));
 const homeworkMetric=(key:'homeworkAssigned'|'homeworkSubmitted'|'homeworkAwaitingReview'|'homeworkReviewed'|'homeworkNeedsRevision'|'homeworkOverdue',value:number|undefined,emptyLabel:string)=>{
  if(!cloudMode)return uiText('غير متاح في بيانات العرض المحلية','Unavailable in local demo');
  if(!cloud)return loading?loadingLabel:unavailableLabel;
  return metric(value,cloud.metricStates[key],0,emptyLabel);
 };
 const homeworkAssigned=homeworkMetric('homeworkAssigned',cloud?.homeworkAssigned,uiText('لا توجد واجبات مسندة','No assigned homework'));
 const homeworkSubmitted=homeworkMetric('homeworkSubmitted',cloud?.homeworkSubmitted,uiText('لا توجد تسليمات','No submissions'));
 const homeworkAwaitingReview=homeworkMetric('homeworkAwaitingReview',cloud?.homeworkAwaitingReview,uiText('لا توجد تسليمات بانتظار المراجعة','No submissions awaiting review'));
 const homeworkReviewed=homeworkMetric('homeworkReviewed',cloud?.homeworkReviewed,uiText('لا توجد واجبات تمت مراجعتها','No reviewed homework'));
 const homeworkNeedsRevision=homeworkMetric('homeworkNeedsRevision',cloud?.homeworkNeedsRevision,uiText('لا توجد طلبات تعديل','No revision requests'));
 const homeworkOverdue=homeworkMetric('homeworkOverdue',cloud?.homeworkOverdue,uiText('لا توجد واجبات متأخرة','No overdue homework'));
 // Existing financial calculations are intentionally unchanged pending owner decisions.
 const paid=cloudMode?(!cloud?(loading?loadingLabel:unavailableLabel):cloud.financeState!=='available'||cloud.collected===null?uiText('البيانات المالية غير متاحة','Financial data unavailable'):formatIntlNumber(cloud.collected,readLanguage())+' '+uiText('ج.م','EGP')):formatIntlNumber(localPaid,readLanguage())+' '+uiText('ج.م','EGP');
 const outstanding=cloudMode?(!cloud?(loading?loadingLabel:unavailableLabel):cloud.financeState!=='available'||cloud.outstanding===null?uiText('البيانات المالية غير متاحة','Financial data unavailable'):formatIntlNumber(cloud.outstanding,readLanguage())+' '+uiText('ج.م','EGP')):formatIntlNumber(localOutstanding,readLanguage())+' '+uiText('ج.م','EGP');
 const rows:Array<[string,string]>=[
  [uiText('الطلاب النشطون','Active students'),students],
  [uiText('المعلمون النشطون','Active teachers'),teachers],
  [uiText('الحصص المكتملة','Completed classes'),completed],
  [uiText('سجلات حضور الحصص المكتملة','Attendance records for completed classes'),attendanceCount],
  [uiText('نسبة الحضور (حاضر + متأخر ÷ حاضر + غائب + متأخر؛ المعذور مستبعد)','Attendance rate (present + late ÷ present + absent + late; excused excluded)'),attendanceRate],
  [uiText('التقييمات المسجلة','Recorded assessments'),assessmentCount],
  [uiText('الواجبات المسندة','Assigned homework'),homeworkAssigned],
  [uiText('الواجبات التي تم تسليمها','Submitted homework'),homeworkSubmitted],
  [uiText('تسليمات بانتظار المراجعة','Awaiting teacher review'),homeworkAwaitingReview],
  [uiText('الواجبات التي تمت مراجعتها','Reviewed homework'),homeworkReviewed],
  [uiText('طلبات التعديل','Revision requested'),homeworkNeedsRevision],
  [uiText('الواجبات المتأخرة','Overdue homework'),homeworkOverdue],
  [uiText('إجمالي المحصل','Total collected'),paid],
  [uiText('المستحقات غير المحصلة','Outstanding balance'),outstanding]
 ];
 const periodLabel=cloud?.periodLabel||uiText('كل الفترات','All time');
 const sourceLabel=cloudMode?(cloud?uiText('سجلات الأكاديمية السحابية الموثقة','Authenticated academy cloud records'):loading?uiText('جارٍ تحميل المصدر السحابي','Loading cloud source'):uiText('المصدر السحابي غير متاح','Cloud source unavailable')):demoSession?uiText('بيانات عرض تجريبية محلية — ليست سجلات فعلية','Local demo data — not real records'):uiText('بيانات محلية على هذا الجهاز','Device-local data');
 const timezoneLabel=cloudMode?(!cloud?(loading?loadingLabel:unavailableLabel):(cloud.academyTimezone||uiText('غير مهيأة','Not configured'))):uiText('توقيت الجهاز','Device timezone');
 const formatReportTime=(value:string,timezone?:string|null)=>{try{return new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeStyle:'short',...(timezone?{timeZone:timezone}:{})}).format(new Date(value))}catch{return new Date(value).toLocaleString(locale)}};
 const retrievedLabel=cloud?.retrievedAt?formatReportTime(cloud.retrievedAt,cloud.academyTimezone):cloudMode?(loading?loadingLabel:unavailableLabel):formatReportTime(localCapturedAt);
 const freshnessLabel=cloud?uiText('إشارة حداثة البيانات غير متاحة','Freshness signal not available'):cloudMode?unavailableLabel:uiText('لقطة محلية على الجهاز','Local device snapshot');
 function exportCsv(){
  const metadata:Array<[string,string]>=[
   [uiText('الفترة','Period'),periodLabel],
   [uiText('المصدر','Source'),sourceLabel],
   [uiText('وقت الاسترجاع / الالتقاط','Retrieved / captured at'),retrievedLabel],
   [uiText('المنطقة الزمنية','Timezone'),timezoneLabel],
   [uiText('حداثة البيانات','Freshness'),freshnessLabel],
   ['', '']
  ];
  const csv=[...metadata,[uiText('المؤشر','Metric'),uiText('القيمة','Value')],...rows].map(r=>r.join(',')).join('\n');
  const blob=new Blob([String.fromCharCode(65279)+csv],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='wird-academy-report.csv';a.click();URL.revokeObjectURL(url)
 }
 return <><PageTitle eyebrow={uiText('متابعة الأداء','Performance tracking')} title={uiText('تقارير الأكاديمية','Academy reports')} desc={cloudMode?uiText('لقطة موحدة من سجلات الأكاديمية، دون استبدال محلي عند تعذر التحميل.','Unified academy snapshot; no local fallback when cloud loading fails.'):demoSession?uiText('ملخص عرض تجريبي محلي، وليس سجلات أكاديمية فعلية.','Local demo summary, not real academy records.'):uiText('ملخص محلي على هذا الجهاز، وليس تقريرًا سحابيًا.','A device-local summary, not a cloud report.')} action={<div className="report-actions"><Button onClick={exportCsv} disabled={loading||Boolean(error)}><FileDown size={16}/> {uiText('تصدير CSV','Export CSV')}</Button><span className="feature-coming-soon" role="status">{uiText('تصدير PDF قريبًا','PDF export coming soon')}</span><small className="form-hint">{uiText('سيتاح بعد اعتماد دقة التقرير ونطاق التصدير.','Available after report accuracy and export scope are approved.')}</small></div>}/>
 {loading&&<p className="form-hint" role="status">{uiText('جارٍ تحميل التقارير السحابية…','Loading cloud reports…')}</p>}
 {error&&<p className="form-hint" role="alert">{error} {uiText('لم يتم اعتماد الأرقام المحلية كبديل.','Local figures have not been accepted as a substitute.')}</p>}
 <div className="report-context"><span><b>{uiText('الفترة','Period')}:</b> {periodLabel}</span><span><b>{uiText('المصدر','Source')}:</b> {sourceLabel}</span><span><b>{uiText('وقت الاسترجاع / الالتقاط','Retrieved / captured')}:</b> {retrievedLabel}</span><span><b>{uiText('المنطقة الزمنية','Timezone')}:</b> {timezoneLabel}</span><span><b>{uiText('حداثة البيانات','Freshness')}:</b> {freshnessLabel}</span></div><div className="stats-grid"><Stat icon={Users} label={uiText('الطلاب النشطون','Active students')} value={String(students)} sub={uiText('عضويات نشطة فقط في السحابة','Active memberships only in cloud')}/><Stat icon={Users} label={uiText('المعلمون النشطون','Active teachers')} value={String(teachers)} sub={uiText('عضويات نشطة فقط في السحابة','Active memberships only in cloud')}/><Stat icon={CalendarDays} label={uiText('الحصص المكتملة','Completed classes')} value={String(completed)} sub={uiText('الحصص المسجلة كمكتملة فقط','Persisted completed sessions only')}/><Stat icon={ClipboardCheck} label={uiText('نسبة الحضور','Attendance rate')} value={String(attendanceRate)} sub={uiText('حاضر ومتأخر من الحضور غير المعذور','Present and late among non-excused records')}/></div>
 <Panel title={uiText('ملخص المؤشرات','Metrics summary')}><div className="report-list">{rows.map(([label,value])=><div className="finance-row" key={label}><b>{label}</b><strong>{value}</strong></div>)}</div></Panel>
 {!cloudMode&&<p className="form-hint">{uiText('تصدير PDF متاح فقط بعد تحميل تقرير سحابي موثق.','PDF export is available only after an authenticated cloud report loads.')}</p>}
 </>
}

function RoleRoute({user,role,render}:{user:User|null;role:Role;render:(authenticatedUser:User)=>ReactNode}){if(!user?.id)return <Navigate to="/login" replace/>;if(user.role!==role)return <Navigate to={roleHomes[user.role]} replace/>;return <>{render(user)}</>}
function RoleOutlet({render}:{render:(authenticatedUser:User)=>ReactNode}){const authenticatedUser=useOutletContext<User>();return <>{render(authenticatedUser)}</>}

function AcademyLoader({visible}:{visible:boolean}){
 return <div className={visible?'academy-loader visible':'academy-loader'} aria-hidden={!visible} role="status" aria-label={uiText('جارٍ تحميل وِرد أكاديمي','Loading Wird Academy')}>
  <div className="loader-signature" aria-hidden="true">
   <div className="loader-emblem"><WirdMushafMark size="loader"/></div>
  </div>
 </div>
}

function SessionDetailPage({user,session,setSessions,assessments,setAssessments,attendance,setAttendance,wirdEntries,setWirdEntries,people}:{user:User;session:SessionRecord;setSessions:Dispatch<SetStateAction<SessionRecord[]>>;assessments:TeacherAssessment[];setAssessments:Dispatch<SetStateAction<TeacherAssessment[]>>;attendance:AttendanceRecord[];setAttendance:Dispatch<SetStateAction<AttendanceRecord[]>>;wirdEntries:WirdEntry[];setWirdEntries:Dispatch<SetStateAction<WirdEntry[]>>;people:AcademyPerson[]}){
 const isTeacher=user.role==='teacher';
 const isAdmin=user.role==='admin';

 const students=sessionStudentPeople(session,people);
 const sessionIds=new Set([session.id,...Object.values(session.syncSessionIds||{})]);
 const mine=isAdmin||(isTeacher?personReferenceMatches(session.teacher,session.teacherId,user.id,'معلم',people):personReferenceMatches(session.student,session.studentId,user.id,'طالب',people)||(session.students||[]).some((name,index)=>personReferenceMatches(name,session.studentIds?.[index],user.id,'طالب',people)));
 const relatedAssessments=assessments.filter(a=>Boolean(a.sessionId)&&sessionIds.has(a.sessionId!)&&!isUnapprovedDemoAssessment(a)&&(isAdmin||(!isTeacher?personReferenceMatches(a.student,a.studentId,user.id,'طالب',people):personReferenceMatches(a.teacher,a.teacherId,user.id,'معلم',people))));
 const relatedAttendance=attendance.filter(a=>sessionIds.has(a.sessionId)&&(isAdmin||(!isTeacher?personReferenceMatches(a.student,a.studentId,user.id,'طالب',people):true)));
 const latest=relatedAssessments[0];
 const studentOwnsPlannedLesson=user.role==='student'&&session.status==='planned'&&mine;
 const [prepHomework,setPrepHomework]=useState<LearningHomework|null>(null);
 const [prepFocus,setPrepFocus]=useState<StudentLearningInsights['focus']>([]);
 const [prepDataState,setPrepDataState]=useState<'loading'|'ready'|'unavailable'>('loading');
 useEffect(()=>{
  let active=true;
  if(!studentOwnsPlannedLesson||!isAcademyAuthConfigured()){
   setPrepHomework(null);setPrepFocus([]);setPrepDataState('unavailable');
   return()=>{active=false};
  }
  setPrepDataState('loading');
  Promise.all([loadLearningHomework(user.id),loadLearningAssessments(user.id),loadLearningAssessmentErrors(user.id),import('./lib/student-learning-insights')]).then(([homeworkRows,learningAssessments,learningErrors,insights])=>{
   if(!active)return;
   const ownHomework=homeworkRows
    .filter(item=>item.studentId===user.id&&!['completed','cancelled','reviewed'].includes(item.status))
    .sort((a,b)=>Date.parse(a.dueAt)-Date.parse(b.dueAt))[0]||null;
   setPrepHomework(ownHomework);
   setPrepFocus(insights.deriveStudentRecurringFocus({studentId:user.id,assessments:learningAssessments,errors:learningErrors}));
   setPrepDataState('ready');
  }).catch(()=>{
   if(active){setPrepHomework(null);setPrepFocus([]);setPrepDataState('unavailable');}
  });
  return()=>{active=false};
 },[studentOwnsPlannedLesson,user.id,session.id]);
 if(!mine)return <WirdEmpty title={uiText('الحصة غير متاحة لحسابك','This class is not available to your account')} desc={uiText('تأكد من أنك مرتبط بهذه الحصة.','Confirm that you are assigned to this class.')}/>;
 return <>
  <div className="lesson-detail-page nusuk-sample">
   <Link className="lesson-back-link" to={isAdmin?'/admin?tab=sessions':isTeacher?'/teacher?tab=calendar':'/student?tab=classes'}><ArrowLeft size={16}/>{uiText('العودة للحصص','Back to classes')}</Link>
   <header className="lesson-detail-hero"><span className="eyebrow">{isAdmin?uiText('مساحة الإدارة','Administration workspace'):isTeacher?uiText('مساحة المعلم','Teacher workspace'):uiText('مساحة الطالب','Student workspace')}</span><h1>{safeSessionText(session.title,uiText('الحصة','Class'))}</h1><p>{sessionDateLabel(session.date)} · {formatTime(session.time)} · {formatLocaleDigits(session.duration)} {uiText('دقيقة','min')}</p><span className={`status ${session.status==='completed'?'done':session.status==='active'?'pending':''}`}>{sessionStatusLabel(session.status)}</span></header>
   {studentOwnsPlannedLesson&&<Suspense fallback={<p className="form-hint">{uiText('جارٍ تجهيز بطاقة الاستعداد…','Preparing lesson readiness…')}</p>}><StudentLessonPrepCard sessionTitle={safeSessionText(session.title,uiText('الحصة','Class'))} sessionDate={sessionDateLabel(session.date)} sessionTime={formatTime(session.time)} homework={prepHomework} focus={prepFocus} dataState={prepDataState}/></Suspense>}
   <Suspense fallback={<WirdMushafLoader label={uiText('جارٍ تجهيز المصحف…','Preparing the reader…')} compact/>}><LiveMushafPanel sessionId={session.id} teacherId={session.teacherId} role={isAdmin?'admin':isTeacher?'teacher':'student'} sessionStatus={session.status}/></Suspense>
   <section className="lesson-detail-grid"><article className="lesson-detail-card" style={{borderRadius:18}}><h2>{uiText('تفاصيل الحصة','Class details')}</h2><dl><div><dt>{uiText('المعلم','Teacher')}</dt><dd>{session.teacher}</dd></div><div><dt>{uiText('الطلاب','Students')}</dt><dd>{students.map(p=>p.name).join('، ')||session.student}</dd></div><div><dt>{uiText('نوع الحصة','Format')}</dt><dd>{sessionModeLabel(session.mode)}</dd></div><div><dt>{uiText('المدة','Duration')}</dt><dd>{formatLocaleDigits(session.duration)} {uiText('دقيقة','min')}</dd></div></dl></article>
    <article className="lesson-detail-card meeting-state-card"><h2>{uiText('حالة الاجتماع','Meeting status')}</h2><MeetingJoinControl session={session} role={user.role} presentation="card"/></article>
   </section>
   {isTeacher?<><section className="lesson-detail-card" style={{borderRadius:18}}><h2>{uiText('سجل أخطاء التسميع','Recitation error log')}</h2>
    <p className="form-hint">{uiText('سجّل الخطأ داخل الحصة المرتبطة بالطالب. الملاحظة الخاصة لا تظهر للطالب.','Record an error against this lesson and learner. Private notes are never shown to the student.')}</p>
    <Suspense fallback={<p className="form-hint">{uiText('جارٍ تجهيز النموذج…','Preparing the form…')}</p>}><SessionRecitationErrorForm session={session} students={students}/></Suspense>
   </section><section className="lesson-detail-card" style={{borderRadius:18}}><h2>{uiText('إدارة الحصة','Run the lesson')}</h2><TeacherQuickActions actor={user} people={people} sessions={[session]} setSessions={setSessions} setAssessments={setAssessments} attendance={attendance} setAttendance={setAttendance} wirdEntries={wirdEntries} setWirdEntries={setWirdEntries} serverBacked={Boolean(user.authUserId)&&isAcademyAuthConfigured()}/></section><section className="lesson-detail-card" style={{borderRadius:18}}><h2>{uiText('الحضور والتقييمات المسجلة','Attendance and recorded assessments')}</h2>{relatedAttendance.length?relatedAttendance.map(row=><p key={row.id}>{row.student} · {row.status}</p>):<p>{uiText('لم يسجل الحضور بعد.','Attendance has not been recorded yet.')}{' '}{formatLocaleDigits(0)}</p>}{relatedAssessments.map(row=><article className="review-item" key={row.id}><b>{row.student} · {assessmentResultLabel(row.score)}</b><p>{row.note}</p>{row.homework&&<small>{uiText('الواجب:','Homework:')} {visibleHomeworkTitle(row.homework)}</small>}</article>)}</section></>:isAdmin?<section className="lesson-detail-card" style={{borderRadius:18}}><h2>{uiText('سجل الحضور والتقييمات','Attendance and assessment records')}</h2><h3>{uiText('الحضور','Attendance')}</h3>{relatedAttendance.length?relatedAttendance.map(row=><p key={row.id}>{row.student} · {row.status}</p>):<p>{uiText('لم يتم تسجيل الحضور لهذه الحصة حتى الآن.','Attendance has not been recorded for this class yet.')}</p>}<h3>{uiText('تقييمات المعلم','Teacher assessments')}</h3>{relatedAssessments.length?relatedAssessments.map(row=><article className="review-item" key={row.id}><b>{row.student} · {assessmentResultLabel(row.score)}</b><p>{row.note}</p>{row.homework&&<small>{uiText('الواجب:','Homework:')} {visibleHomeworkTitle(row.homework)}</small>}</article>):<p>{uiText('لا توجد تقييمات مسجلة لهذه الحصة حتى الآن.','No assessments have been recorded for this class yet.')}</p>}</section>:<section className="lesson-detail-card" style={{borderRadius:18}}><h2>{uiText('تقييم المعلم والواجب','Teacher feedback and homework')}</h2>{latest?<><div className="assessment-scores"><span>{uiText('الحفظ','Memorization')} <ScoreValue value={latest.memorization}/></span><span>{uiText('التجويد','Tajweed')} <ScoreValue value={latest.tajweed}/></span><span>{uiText('الطلاقة','Fluency')} <ScoreValue value={latest.fluency}/></span><span>{uiText('التركيز','Focus')} <ScoreValue value={latest.focus}/></span></div><p>{latest.note}</p>{latest.homework&&<div className="student-homework-state"><b>{uiText('الواجب المطلوب','Assigned homework')}</b><p>{visibleHomeworkTitle(latest.homework)}</p><span className="status pending">{uiText('بانتظار إنجازك','Waiting for you')}</span></div>}</>:<WirdEmpty title={uiText('لم يسجل المعلم تقييمًا بعد','No teacher assessment yet')} desc={uiText('سيظهر التقييم والواجب هنا بعد اعتمادهما.','Assessment and homework will appear here once recorded.')}/>}</section>}
  </div>
 </>
}

function SessionDetailRoute({user,sessions,setSessions,assessments,setAssessments,attendance,setAttendance,wirdEntries,setWirdEntries,people}:{user:User;sessions:SessionRecord[];setSessions:Dispatch<SetStateAction<SessionRecord[]>>;assessments:TeacherAssessment[];setAssessments:Dispatch<SetStateAction<TeacherAssessment[]>>;attendance:AttendanceRecord[];setAttendance:Dispatch<SetStateAction<AttendanceRecord[]>>;wirdEntries:WirdEntry[];setWirdEntries:Dispatch<SetStateAction<WirdEntry[]>>;people:AcademyPerson[]}){
 const location=useLocation()
 const sessionId=location.pathname.split('/').pop()||''
 const session=sessions.find(item=>item.id===sessionId)
 if(!session)return <Navigate to={user.role==='admin'?'/admin?tab=sessions':user.role==='teacher'?'/teacher?tab=calendar':'/student?tab=classes'} replace/>
 return <SessionDetailPage user={user} session={session} setSessions={setSessions} assessments={assessments} setAssessments={setAssessments} attendance={attendance} setAttendance={setAttendance} wirdEntries={wirdEntries} setWirdEntries={setWirdEntries} people={people}/>
}

export default function App(){
 const authConfigured=isAcademyAuthConfigured();
 const demoMode=isAcademyDemoMode();
 const [booting,setBooting]=useState(true);
 const [user,setUser]=useState<User|null>(()=>{if(!demoMode)return null;try{return JSON.parse(sessionStorage.getItem('ward-user')||'null')}catch{return null}});
 const demoUser=Boolean(demoMode&&isLocalDemoUser(user));
 const authScope=demoUser?'demo':authConfigured?(user?.authUserId||user?.id||'anonymous'):demoMode?'demo':'unconfigured';
 useEffect(()=>{if(!authConfigured){const timer=window.setTimeout(()=>setBooting(false),420);return ()=>window.clearTimeout(timer)}let active=true;void restoreAcademySession().then(identity=>{if(active&&identity)setUser({...identity})}).finally(()=>{if(active)setBooting(false)});return ()=>{active=false}},[authConfigured])
 useEffect(()=>{if(!authConfigured||!user?.authUserId)return;let active=true;const refresh=()=>{void loadAcademyUsername().then(username=>{if(active)setUser(current=>current?{...current,username}:current)}).catch(error=>console.warn('[Wird username] profile load failed',error))};refresh();window.addEventListener('ward-username-updated',refresh);return()=>{active=false;window.removeEventListener('ward-username-updated',refresh)}},[authConfigured,user?.authUserId])
 const [people,setPeople]=useStoredState<AcademyPerson[]>(authConfigured&&!demoUser?`ward-people-auth-${authScope}`:'ward-people-v1',[])
 useEffect(()=>{if(!authConfigured||!user||user.role==='admin')return;setPeople(rows=>rows.some(person=>person.id===user.id||person.authUserId===user.id)?rows:[...rows,{id:user.id,authUserId:user.id,name:user.name,role:user.role==='student'?'طالب':'معلم',email:user.email,active:true}])},[authConfigured,user,setPeople])

 const [sessions,setSessions]=useStoredState<SessionRecord[]>(authConfigured&&!demoUser?`ward-sessions-auth-${authScope}`:'ward-sessions-v1',[])
 const [groups,setGroups]=useStoredState<AcademyGroup[]>(authConfigured&&!demoUser?`ward-groups-auth-${authScope}`:'ward-groups-v1',[])
 const [assessments,setAssessments]=useStoredState<TeacherAssessment[]>(authConfigured&&!demoUser?`ward-assessments-auth-${authScope}`:'ward-assessments-v1',[])
 const [teacherReviews,setTeacherReviews]=useStoredState<TeacherReview[]>(authConfigured&&!demoUser?`ward-teacher-reviews-auth-${authScope}`:'ward-teacher-reviews-v1',[])
 const [postponements,setPostponements]=useStoredState<PostponementRequest[]>(authConfigured&&!demoUser?`ward-postponements-auth-${authScope}`:'ward-postponements-v1',[])
 const [workspaceLoadState,setWorkspaceLoadState]=useState<'idle'|'loading'|'ready'|'error'>('idle')
 const [workspaceLoadError,setWorkspaceLoadError]=useState('')
 const [workspaceReloadKey,setWorkspaceReloadKey]=useState(0)
 useEffect(()=>{if(!authConfigured||!user||demoUser)return;return subscribeWorkspaceRefresh(()=>setWorkspaceReloadKey(value=>value+1))},[authConfigured,demoUser,user?.authUserId,user?.id])
 const [academyTimezone,setAcademyTimezone]=useState<string|undefined>(undefined)
 useEffect(()=>{setPostponements(rows=>dedupePostponementRequests(rows))},[setPostponements])
 const [chatThreads,setChatThreads]=useStoredState<Record<string,string[]>>(authConfigured&&!demoUser?`ward-chat-threads-auth-${authScope}`:'ward-chat-threads-v1',{})
 const [attendance,setAttendance]=useStoredState<AttendanceRecord[]>(authConfigured&&!demoUser?`ward-attendance-auth-${authScope}`:'ward-attendance-v1',[])

 const [invoices,setInvoices]=useAcademyInvoices(authConfigured&&!demoUser?authScope:undefined);
 useEffect(()=>{if(!authConfigured||!user||demoUser){setWorkspaceLoadState('ready');setWorkspaceLoadError('');return}let active=true;setWorkspaceLoadState('loading');setWorkspaceLoadError('');void loadAcademyWorkspaceSnapshot().then(snapshot=>{if(!active)return;setPeople(snapshot.people);setGroups(snapshot.groups);setSessions(snapshot.sessions);setAcademyTimezone(snapshot.academyTimezone);setAttendance(snapshot.attendance);setWirdEntries(snapshot.learning.map(r=>({id:r.id,student:snapshot.people.find(p=>p.id===r.studentId)?.name||'',studentId:r.studentId,d:r.date,s:r.surahFrom===1?'الفاتحة':`سورة ${r.surahFrom}`,r:r.type,v:`${r.ayahFrom}-${r.ayahTo}`,n:r.notes,h:r.homework,a:r.approvalStatus})));setAssessments(snapshot.assessments.map(r=>({id:r.id,student:snapshot.people.find(p=>p.id===r.studentId)?.name||'',studentId:r.studentId,teacher:snapshot.people.find(p=>p.id===r.teacherId)?.name||'',teacherId:r.teacherId,sessionId:r.sessionId,score:String(r.overall??'—'),memorization:r.memorization??0,tajweed:r.tajweed??0,fluency:r.fluency??0,focus:r.focus??0,note:r.strengths+(r.improvement?' · '+r.improvement:''),homework:r.homework,date:r.createdAt})));setTeacherReviews(snapshot.teacherReviews.map(r=>({id:r.id,student:snapshot.people.find(p=>p.id===r.studentId)?.name||'',studentId:r.studentId,teacher:snapshot.people.find(p=>p.id===r.teacherId)?.name||'',teacherId:r.teacherId,sessionId:r.sessionId,sessionTitle:snapshot.sessions.find(session=>session.id===r.sessionId)?.title||'حصة',rating:r.rating,comment:r.comment,date:r.createdAt,isVisible:r.isVisible})));setPostponements(snapshot.postponements) }).then(()=>{if(active)setWorkspaceLoadState('ready')}).catch(error=>{if(active){setWorkspaceLoadError(friendlyUiError(error,uiText('تعذر تحميل بيانات الأكاديمية. تحقق من الاتصال ثم أعد المحاولة.','Could not load academy data. Check your connection and try again.')));setWorkspaceLoadState('error')}});return()=>{active=false}},[authConfigured,demoUser,user?.authUserId,user?.id,workspaceReloadKey]);
 useEffect(()=>{if(!authConfigured||!user||demoUser||workspaceLoadState!=='ready')return;let active=true;void loadAcademyFinance(people).then(rows=>{if(active)setInvoices(rows)}).catch(error=>console.warn('[Wird finance] load failed',error));return()=>{active=false}},[authConfigured,demoUser,user?.authUserId,user?.id,people,workspaceLoadState]);
 const [certificates,setCertificates]=useAcademyCertificates(authConfigured&&!demoUser?authScope:undefined);
 const [wirdEntries,setWirdEntries]=useStoredState<WirdEntry[]>(authConfigured&&!demoUser?`ward-journal-auth-${authScope}`:'ward-journal-v1',[])
 useEffect(()=>{if(!demoUser)return;let active=true;void import('./lib/academy-demo-data').then(data=>{if(!active)return;const version='2026-12-17-renewable-v2:'+seedDate(0);let current='';try{current=localStorage.getItem('ward-demo-dataset-version')||''}catch{}if(current!==version){setPeople(data.initialPeople);setSessions(data.initialSessions);setGroups(data.initialGroups);setAssessments(data.initialAssessments);setTeacherReviews(data.initialTeacherReviews);setPostponements(data.initialPostponements);setAttendance(data.initialAttendance);setWirdEntries(data.initialWirdEntries);setChatThreads(data.loadInitialChatThreads());try{localStorage.setItem('ward-demo-dataset-version',version)}catch{}return}setPeople(rows=>{const known=new Set(rows.map(r=>r.email.toLowerCase()));const missing=data.initialPeople.filter(r=>!known.has(r.email.toLowerCase()));const normalized=rows.map(r=>r.id?r:{...r,id:crypto.randomUUID()});return missing.length||normalized.some((r,index)=>r.id!==rows[index]?.id)?[...normalized,...missing]:rows});setSessions(rows=>rows.length?rows:data.initialSessions);setGroups(rows=>rows.length?rows:data.initialGroups);setAssessments(rows=>rows.length?rows:data.initialAssessments);setTeacherReviews(rows=>rows.length?rows:data.initialTeacherReviews);setPostponements(rows=>rows.length?rows:data.initialPostponements);setAttendance(rows=>rows.length?rows:data.initialAttendance);setWirdEntries(rows=>rows.length?rows:data.initialWirdEntries);setChatThreads(rows=>{const seeded=data.loadInitialChatThreads();return {...seeded,...rows,s1:Array.isArray(rows.s1)&&rows.s1.length?rows.s1:seeded.s1}})}).catch(error=>console.warn('[Wird demo fixtures] load failed',error));return()=>{active=false}},[demoUser,setPeople,setSessions,setGroups,setAssessments,setTeacherReviews,setPostponements,setAttendance,setWirdEntries,setChatThreads])
 useEffect(()=>{
  const migrate=<T extends {student:string;studentId?:string}>(rows:T[])=>rows.map(row=>row.studentId?row:{...row,studentId:uniquePersonId(row.student,'طالب',people)});
  setSessions(rows=>{const next=rows.map(row=>{const names=row.students?.length?row.students:[row.student];const ids=names.map(name=>uniquePersonId(name,'طالب',people));return {...row,teacherId:row.teacherId||uniquePersonId(row.teacher,'معلم',people),studentId:row.studentId||uniquePersonId(row.student,'طالب',people),studentIds:row.studentIds||(ids.every((id):id is string=>Boolean(id))?ids as string[]:undefined)}});return next.some((row,i)=>row.teacherId!==rows[i].teacherId||row.studentId!==rows[i].studentId||row.studentIds!==rows[i].studentIds)?next:rows});
  setGroups(rows=>{const next=rows.map(row=>{const ids=row.students.map(name=>uniquePersonId(name,'طالب',people));return {...row,teacherId:row.teacherId||uniquePersonId(row.teacher,'معلم',people),studentIds:row.studentIds||(ids.every((id):id is string=>Boolean(id))?ids as string[]:undefined)}});return next.some((row,i)=>row.teacherId!==rows[i].teacherId||row.studentIds!==rows[i].studentIds)?next:rows});
  setAssessments(rows=>{const next=migrate(rows).map(row=>({...row,teacherId:row.teacherId||uniquePersonId(row.teacher,'معلم',people)}));return next.some((row,i)=>row.studentId!==rows[i].studentId||row.teacherId!==rows[i].teacherId)?next:rows});
  setPostponements(rows=>{const next=migrate(rows);return next.some((row,i)=>row.studentId!==rows[i].studentId)?next:rows});
  setAttendance(rows=>{const next=migrate(rows);return next.some((row,i)=>row.studentId!==rows[i].studentId)?next:rows});
  setWirdEntries(rows=>{const next=migrate(rows);return next.some((row,i)=>row.studentId!==rows[i].studentId)?next:rows});
  setInvoices(rows=>{const next=migrate(rows);return next.some((row,i)=>row.studentId!==rows[i].studentId)?next:rows});
  setCertificates(rows=>{const next=migrate(rows);return next.some((row,i)=>row.studentId!==rows[i].studentId)?next:rows});
 },[people,sessions,groups,assessments,postponements,attendance,wirdEntries,invoices,certificates,setSessions,setGroups,setAssessments,setPostponements,setAttendance,setWirdEntries,setInvoices,setCertificates]);
 function login(u:User){setUser(u);if(demoMode&&!u.authUserId)sessionStorage.setItem('ward-user',JSON.stringify(u))}
 async function logout(){const hadAuthUser=Boolean(user?.authUserId);sessionStorage.removeItem('ward-user');if(authConfigured&&hadAuthUser){try{await signOutAcademy()}catch{}}window.location.assign('/login')}
 return <><Suspense fallback={<AcademyLoader visible={true}/> }><Routes><Route path="/" element={<HomePage/>}/><Route path="/login" element={<LoginPage onLogin={login} people={people} authConfigured={authConfigured} demoMode={demoMode}/>}/><Route path="/reset-password" element={<PasswordRecoveryPage authConfigured={authConfigured}/>}/>
 <Route path="/student" element={<RoleRoute key={user?.id||'anonymous'} user={user} role="student" render={authenticatedUser=><AppShell user={authenticatedUser} onLogout={logout} sessions={sessions} academyTimezone={academyTimezone||sessions.find(session=>session.academyTimezone)?.academyTimezone} workspaceState={workspaceLoadState} workspaceError={workspaceLoadError} onRetryWorkspace={()=>setWorkspaceReloadKey(value=>value+1)}><Outlet context={authenticatedUser}/></AppShell>}/>}>
  <Route index element={<RoleOutlet render={authenticatedUser=><StudentPage user={authenticatedUser} sessions={sessions} academyTimezone={academyTimezone} people={people} assessments={assessments} teacherReviews={teacherReviews} setTeacherReviews={setTeacherReviews} invoices={invoices} setInvoices={setInvoices} certificates={certificates} postponements={postponements} setPostponements={setPostponements} chatThreads={chatThreads} setChatThreads={setChatThreads} wirdEntries={wirdEntries} setWirdEntries={setWirdEntries} attendance={attendance}/>}/>}/>
  <Route path="learning" element={<RoleOutlet render={authenticatedUser=><LearningModulesPage user={authenticatedUser} people={people} assignedStudentIds={[]} demo={demoUser} academyTimezone={academyTimezone}/>}/>}/>
  <Route path="session/:sessionId" element={<RoleOutlet render={authenticatedUser=><SessionDetailRoute user={authenticatedUser} sessions={sessions} setSessions={setSessions} assessments={assessments} setAssessments={setAssessments} attendance={attendance} setAttendance={setAttendance} wirdEntries={wirdEntries} setWirdEntries={setWirdEntries} people={people}/>}/>}/>
  <Route path="*" element={<RoleOutlet render={authenticatedUser=><StudentPage user={authenticatedUser} sessions={sessions} academyTimezone={academyTimezone} people={people} assessments={assessments} teacherReviews={teacherReviews} setTeacherReviews={setTeacherReviews} invoices={invoices} setInvoices={setInvoices} certificates={certificates} postponements={postponements} setPostponements={setPostponements} chatThreads={chatThreads} setChatThreads={setChatThreads} wirdEntries={wirdEntries} setWirdEntries={setWirdEntries} attendance={attendance}/>}/>}/>
 </Route>
 <Route path="/teacher" element={<RoleRoute key={user?.id||'anonymous'} user={user} role="teacher" render={authenticatedUser=><AppShell user={authenticatedUser} onLogout={logout} sessions={sessions} academyTimezone={academyTimezone||sessions.find(session=>session.academyTimezone)?.academyTimezone} workspaceState={workspaceLoadState} workspaceError={workspaceLoadError} onRetryWorkspace={()=>setWorkspaceReloadKey(value=>value+1)}><Outlet context={authenticatedUser}/></AppShell>}/>}>
  <Route index element={<RoleOutlet render={authenticatedUser=><TeacherPage user={authenticatedUser} sessions={sessions} academyTimezone={academyTimezone} assessments={assessments} teacherReviews={teacherReviews} setAssessments={setAssessments} postponements={postponements} chatThreads={chatThreads} setChatThreads={setChatThreads} wirdEntries={wirdEntries} setWirdEntries={setWirdEntries} attendance={attendance} people={people}/>}/>}/>
  <Route path="learning" element={<RoleOutlet render={authenticatedUser=><LearningModulesPage user={authenticatedUser} people={people} assignedStudentIds={sessions.filter(session=>session.teacherId===authenticatedUser.id&&session.status!=='cancelled').flatMap(session=>session.studentIds?.length?session.studentIds:session.studentId?[session.studentId]:[])} demo={demoUser} academyTimezone={academyTimezone}/>}/>}/>
  <Route path="session/:sessionId" element={<RoleOutlet render={authenticatedUser=><SessionDetailRoute user={authenticatedUser} sessions={sessions} setSessions={setSessions} assessments={assessments} setAssessments={setAssessments} attendance={attendance} setAttendance={setAttendance} wirdEntries={wirdEntries} setWirdEntries={setWirdEntries} people={people}/>}/>}/>
  <Route path="*" element={<RoleOutlet render={authenticatedUser=><TeacherPage user={authenticatedUser} sessions={sessions} academyTimezone={academyTimezone} assessments={assessments} teacherReviews={teacherReviews} setAssessments={setAssessments} postponements={postponements} chatThreads={chatThreads} setChatThreads={setChatThreads} wirdEntries={wirdEntries} setWirdEntries={setWirdEntries} attendance={attendance} people={people}/>}/>}/>
 </Route>
 <Route path="/admin" element={<RoleRoute key={user?.id||'anonymous'} user={user} role="admin" render={authenticatedUser=><AppShell user={authenticatedUser} onLogout={logout} sessions={sessions} academyTimezone={academyTimezone||sessions.find(session=>session.academyTimezone)?.academyTimezone} workspaceState={workspaceLoadState} workspaceError={workspaceLoadError} onRetryWorkspace={()=>setWorkspaceReloadKey(value=>value+1)}><Outlet context={authenticatedUser}/></AppShell>}/>}>
  <Route index element={<RoleOutlet render={authenticatedUser=><AdminPage user={authenticatedUser} sessions={sessions} academyTimezone={academyTimezone} setSessions={setSessions} groups={groups} setGroups={setGroups} postponements={postponements} setPostponements={setPostponements} people={people} setPeople={setPeople} attendance={attendance} wirdEntries={wirdEntries} assessments={assessments} teacherReviews={teacherReviews} setTeacherReviews={setTeacherReviews} chatThreads={chatThreads} invoices={invoices} setInvoices={setInvoices} certificates={certificates} setCertificates={setCertificates}/>}/>}/>
  <Route path="learning" element={<RoleOutlet render={authenticatedUser=><LearningModulesPage user={authenticatedUser} people={people} assignedStudentIds={[]} demo={demoUser} academyTimezone={academyTimezone}/>}/>}/>
  <Route path="session/:sessionId" element={<RoleOutlet render={authenticatedUser=><SessionDetailRoute user={authenticatedUser} sessions={sessions} setSessions={setSessions} assessments={assessments} setAssessments={setAssessments} attendance={attendance} setAttendance={setAttendance} wirdEntries={wirdEntries} setWirdEntries={setWirdEntries} people={people}/>}/>}/>
  <Route path="*" element={<RoleOutlet render={authenticatedUser=><AdminPage user={authenticatedUser} sessions={sessions} academyTimezone={academyTimezone} setSessions={setSessions} groups={groups} setGroups={setGroups} postponements={postponements} setPostponements={setPostponements} people={people} setPeople={setPeople} attendance={attendance} wirdEntries={wirdEntries} assessments={assessments} teacherReviews={teacherReviews} setTeacherReviews={setTeacherReviews} chatThreads={chatThreads} invoices={invoices} setInvoices={setInvoices} certificates={certificates} setCertificates={setCertificates}/>}/>}/>
 </Route>
 <Route path="*" element={<Navigate to="/" replace/>}/></Routes></Suspense><AcademyLoader visible={booting}/></>
}