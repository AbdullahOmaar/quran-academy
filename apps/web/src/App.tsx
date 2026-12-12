import { useState, type ReactNode, type FormEvent } from 'react'
import { Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import {
  BookOpen, ArrowLeft, ArrowUpLeft, CalendarDays, Check, CheckCircle2, ChevronLeft,
  Clock3, GraduationCap, LogOut, Menu, MessageCircle, Plus, ShieldCheck,
  Star, Users, X, Bell, BookMarked, ClipboardList, UserRound, Send, CircleAlert,
  CalendarClock, LayoutDashboard, UserPlus, Eye, MoreHorizontal
} from 'lucide-react'

type Role = 'student' | 'teacher' | 'admin'
type User = { id:string; name:string; role:Role; email:string; title:string }
const demoUsers: User[] = [
  {id:'s1',name:'يوسف محمد',role:'student',email:'youssef@ward.demo',title:'طالب — المستوى الأول'},
  {id:'t1',name:'الشيخ أحمد عبد الرحمن',role:'teacher',email:'ahmed@ward.demo',title:'معلّم القرآن الكريم'},
  {id:'a1',name:'مدير الأكاديمية',role:'admin',email:'admin@ward.demo',title:'إدارة وِرد أكاديمي'}
]
const roleNames:Record<Role,string> = {student:'الطالب',teacher:'المعلم',admin:'الأدمن'}
const roleHomes:Record<Role,string> = {student:'/student',teacher:'/teacher',admin:'/admin'}

function Brand(){return <Link to="/" className="brand"><span className="brand-symbol"><BookOpen size={25}/><i/></span><span><b>وِرد</b><small>أكاديمي</small></span></Link>}
function Button({children,onClick,kind='primary',type='button',disabled=false}:{children:ReactNode;onClick?:()=>void;kind?:'primary'|'light'|'outline'|'danger';type?:'button'|'submit';disabled?:boolean}){return <button type={type} disabled={disabled} onClick={onClick} className={`btn ${kind}`}>{children}</button>}
function PublicHeader(){return <header className="public-header wrap"><Brand/><Link className="btn primary small" to="/login">دخول الأكاديمية <ArrowLeft size={16}/></Link></header>}
function Footer(){return <footer className="footer"><div className="wrap foot-inner"><Brand/><p>وِردٌ يتجدد، وأثرٌ يبقى.</p><span>© 2026 وِرد أكاديمي</span></div></footer>}

function HomePage(){return <div className="public-page"><PublicHeader/><main>
  <section className="landing-hero">
    <div className="hero-pattern"/>
    <div className="wrap landing-grid">
      <div className="landing-copy"><span className="eyebrow">أكاديمية متخصصة في تعليم القرآن الكريم</span>
        <h1>رحلتك مع القرآن<br/><em>تبدأ بوِرد</em></h1>
        <p>بيئة تعليمية تجمع الطالب والمعلم في رحلة واضحة؛ حصص منظمة، ومتابعة مستمرة، وسجلّ يوثّق كل خطوة في طريق الحفظ والإتقان.</p>
        <Link className="btn primary hero-cta" to="/login">الدخول إلى الأكاديمية <ArrowLeft size={18}/></Link>
        <div className="landing-assurance"><ShieldCheck size={17}/><span>منصة تعليمية بإدارة أكاديمية ومتابعة موثوقة</span></div>
      </div>
      <div className="landing-art">
        <div className="art-frame"><div className="art-glow"/><div className="quran-stand"><BookOpen size={105} strokeWidth={1}/></div><div className="art-verse">وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا</div><span className="art-deco deco-a">۞</span><span className="art-deco deco-b">✧</span></div>
        <div className="art-note"><span><BookMarked size={21}/></span><div><b>خطوة ثابتة كل يوم</b><small>تعلم · حفظ · مراجعة · إتقان</small></div></div>
      </div>
    </div>
  </section>
  <section className="landing-bottom"><div className="wrap landing-points"><div><span><GraduationCap/></span><b>تعليم منظم</b><small>حصص ومتابعة بإشراف المعلم</small></div><div><span><CalendarDays/></span><b>مواعيد واضحة</b><small>تقويم موحد للحصص والتأجيلات</small></div><div><BookOpen/></div><div><span><MessageCircle/></span><b>تواصل مباشر</b><small>قنوات تواصل بين الطالب والمعلم والإدارة</small></div></div></section>
</main><Footer/></div>}

function LoginPage({onLogin}:{onLogin:(u:User)=>void}) {
 const [email,setEmail]=useState('youssef@ward.demo'),[password,setPassword]=useState('ward123'),[error,setError]=useState('')
 const navigate=useNavigate()
 function submit(e:FormEvent){e.preventDefault();const found=demoUsers.find(u=>u.email===email.trim());if(!found||password.length<4){setError('بيانات الدخول غير صحيحة. استخدم أحد الحسابات التجريبية الموضحة بالأسفل.');return}onLogin(found);navigate(roleHomes[found.role])}
 return <div className="login-page"><PublicHeader/><div className="login-shell">
   <div className="login-decoration"><span className="eyebrow">مرحبًا بعودتك</span><h1>أهلًا بك في<br/><em>وِرد أكاديمي</em></h1><p>تابع رحلتك التعليمية من مكان واحد، وارجع إلى حصصك وسجل وردك وتواصلك.</p><div className="login-motif"><BookOpen size={76}/><span>۞</span></div></div>
   <form className="login-card" onSubmit={submit}><span className="eyebrow">بوابة الدخول</span><h2>تسجيل الدخول</h2><p>أدخل بيانات الحساب التي وفرتها لك إدارة الأكاديمية.</p>
    <label>البريد الإلكتروني<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/></label>
    <label>كلمة المرور<input type="password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••"/></label>
    {error&&<div className="error-box"><CircleAlert size={16}/>{error}</div>}
    <Button type="submit">دخول <ArrowLeft size={17}/></Button>
    <div className="login-rule"><ShieldCheck size={15}/> التسجيل الذاتي غير متاح. الحسابات ينشئها الأدمن فقط.</div>
    <div className="demo-access"><b>حسابات العرض التجريبية</b>{demoUsers.map(u=><button type="button" key={u.id} onClick={()=>{setEmail(u.email);setPassword('ward123');setError('')}}><span>{roleNames[u.role]}</span><small>{u.email}</small><ArrowUpLeft size={14}/></button>)}<small className="demo-password">كلمة المرور للحسابات التجريبية: ward123</small></div>
   </form>
 </div><Footer/></div>
}

function AppShell({user,onLogout,children,active}:{user:User;onLogout:()=>void;children:ReactNode;active:string}) {
 const [mobile,setMobile]=useState(false)
 const nav= user.role==='student'
 ? [['/student','نظرة عامة',LayoutDashboard],['/student?tab=profile','ملفي الشخصي',UserRound],['/student?tab=calendar','الكاليندر',CalendarDays],['/student?tab=classes','حصصي',BookOpen],['/student?tab=journal','سجل الورد',BookMarked],['/student?tab=chat','الشات',MessageCircle]] as const
 : user.role==='teacher'
 ? [['/teacher','نظرة عامة',LayoutDashboard],['/teacher?tab=profile','ملفي الشخصي',UserRound],['/teacher?tab=calendar','الكاليندر',CalendarDays],['/teacher?tab=students','طلابي',Users],['/teacher?tab=reviews','التقييم',Star],['/teacher?tab=chat','الشات',MessageCircle]] as const
 : [['/admin','لوحة التحكم',LayoutDashboard],['/admin?tab=people','المستخدمون',Users],['/admin?tab=sessions','الحصص',CalendarDays],['/admin?tab=postponements','طلبات التأجيل',CalendarClock],['/admin?tab=chats','الشات',MessageCircle]] as const
 return <div className="app-shell"><aside className={mobile?'sidebar open':'sidebar'}><div className="side-brand"><Brand/><button className="close-side" onClick={()=>setMobile(false)}><X/></button></div><div className="side-user"><div className="user-avatar">{user.name.slice(0,1)}</div><div><b>{user.name}</b><small>{roleNames[user.role]}</small></div></div><nav className="side-nav">{nav.map(([to,label,Icon])=><a key={label} href={to} onClick={()=>setMobile(false)} className={(active===label?'selected':'')}><Icon size={18}/>{label}</a>)}</nav><div className="side-bottom"><div className="support-mini"><ShieldCheck size={18}/><span>مساحة آمنة ومنظمة<br/><small>بإدارة وِرد أكاديمي</small></span></div><button onClick={onLogout}><LogOut size={17}/> تسجيل الخروج</button></div></aside>
 <div className="app-main"><header className="app-topbar"><button className="mobile-toggle" onClick={()=>setMobile(!mobile)}><Menu/></button><div><span className="top-date">السبت، 12 ديسمبر 2026</span><b>مرحبًا، {user.name.split(' ')[0]} 👋</b></div><div className="top-actions"><button className="top-icon"><Bell size={18}/><i/></button><div className="top-avatar">{user.name.slice(0,1)}</div></div></header><main className="dashboard-content">{children}</main></div>
 {mobile&&<button className="sidebar-scrim" onClick={()=>setMobile(false)} aria-label="إغلاق القائمة"/>}</div>
}

function PageTitle({eyebrow,title,desc,action}:{eyebrow:string;title:string;desc:string;action?:ReactNode}){return <div className="dash-title"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{desc}</p></div>{action}</div>}
function Stat({icon:Icon,label,value,sub,tone='teal'}:{icon:any;label:string;value:string;sub:string;tone?:string}){return <div className="stat-card"><span className={`stat-icon ${tone}`}><Icon size={20}/></span><div><small>{label}</small><b>{value}</b><span>{sub}</span></div></div>}
function Panel({title,extra,children}:{title:string;extra?:ReactNode;children:ReactNode}){return <section className="panel"><div className="panel-head"><h3>{title}</h3>{extra}</div>{children}</section>}
function Empty({title,desc}:{title:string;desc:string}){return <div className="empty"><BookOpen size={27}/><b>{title}</b><span>{desc}</span></div>}

function StudentPage({user,onLogout}:{user:User;onLogout:()=>void}) {
 const [tab,setTab]=useState(new URLSearchParams(location.search).get('tab')||'home')
 const [message,setMessage]=useState(''),[sent,setSent]=useState<string[]>(['السلام عليكم، هل يمكن توضيح واجب المراجعة؟','وعليكم السلام يا يوسف، راجع الآيات ١ إلى ٥ مع التركيز على أحكام المد.'])
 const [profileName,setProfileName]=useState(user.name)
 const nav=[['home','نظرة عامة'],['profile','ملفي الشخصي'],['calendar','الكاليندر'],['classes','حصصي'],['journal','سجل الورد'],['chat','الشات']]
 const send=()=>{if(message.trim()){setSent([...sent,message.trim()]);setMessage('')}}
 return <AppShell user={user} onLogout={onLogout} active={nav.find(x=>x[0]===tab)?.[1]||'نظرة عامة'}>
 {tab==='home'&&<><PageTitle eyebrow="مساحة الطالب" title="رحلتك مستمرة يا يوسف" desc="هنا تتابع حصصك ووردك اليومي وكل خطوة في طريق الحفظ." action={<span className="date-chip"><CalendarDays size={15}/> الأسبوع الحالي</span>}/>
 <div className="stats-grid"><Stat icon={CalendarDays} label="الحصص القادمة" value="2" sub="الحصة التالية الأحد"/><Stat icon={BookMarked} label="إنجاز الحفظ" value="42%" sub="5 صفحات من هدفك"/><Stat icon={CheckCircle2} label="الحضور" value="96%" sub="خلال هذا الشهر"/><Stat icon={Star} label="آخر تقييم" value="ممتاز" sub="من المعلم أحمد" tone="gold"/></div>
 <div className="dash-grid"><Panel title="الحصة القادمة" extra={<button className="plain-link" onClick={()=>setTab('calendar')}>عرض الكاليندر</button>}><div className="upcoming"><div className="upcoming-date"><b>14</b><small>ديسمبر</small></div><div className="upcoming-info"><b>حفظ ومراجعة — سورة البقرة</b><span>الأحد · 7:00 مساءً · 45 دقيقة</span><small>مع الشيخ أحمد عبد الرحمن</small></div><span className="status upcoming-status">مؤكدة</span></div></Panel>
 <Panel title="وِرد اليوم" extra={<button className="plain-link" onClick={()=>setTab('journal')}>سجل الورد</button>}><div className="today-wird"><span className="wird-icon"><BookOpen/></span><div><b>سورة البقرة</b><small>الآيات 1 – 5 · مراجعة وتثبيت</small><div className="progress"><i style={{width:'70%'}}/></div></div><strong>70%</strong></div></Panel>
 <Panel title="آخر ملاحظة من المعلم"><div className="teacher-note"><span>“</span><p>أداؤك يتحسن باستمرار. حافظ على المراجعة اليومية، واهتم بضبط أواخر الآيات.</p><small>الشيخ أحمد · آخر حصة</small></div></Panel>
 <Panel title="رسائل الأكاديمية"><div className="notice"><Bell size={17}/><span><b>تذكير بالموعد القادم</b><small>تأكد من الاستعداد للحصة قبل موعدها.</small></span></div></Panel></div></>}
 {tab==='profile'&&<><PageTitle eyebrow="بيانات الحساب" title="ملفي الشخصي" desc="بياناتك الأساسية المسجلة لدى الأكاديمية."/><div className="panel form-panel"><div className="profile-large"><div className="user-avatar big">ي</div><div><h2>{profileName}</h2><span>طالب · المستوى الأول</span></div></div><label>الاسم<input value={profileName} onChange={e=>setProfileName(e.target.value)}/></label><label>البريد الإلكتروني<input value={user.email} readOnly/></label><label>المعلم المسؤول<input value="الشيخ أحمد عبد الرحمن" readOnly/></label><Button onClick={()=>alert('تم حفظ التعديلات في نموذج العرض.')}>حفظ التعديلات <Check size={16}/></Button></div></>}
 {tab==='calendar'&&<><PageTitle eyebrow="مواعيدك" title="الكاليندر" desc="جدول الحصص المسجلة لك لدى الأكاديمية."/><CalendarView/></>}
 {tab==='classes'&&<><PageTitle eyebrow="التعلم والمتابعة" title="حصصي" desc="الحصص القادمة والسابقة المسجلة على حسابك."/><Panel title="الحصص القادمة"><ClassRow day="الأحد · 14 ديسمبر" title="حفظ ومراجعة سورة البقرة" time="7:00 مساءً" status="مؤكدة"/></Panel><Panel title="الحصص السابقة"><ClassRow day="الأربعاء · 10 ديسمبر" title="تسميع سورة البقرة" time="7:00 مساءً" status="مكتملة"/><ClassRow day="الإثنين · 8 ديسمبر" title="مراجعة سورة الفاتحة" time="6:00 مساءً" status="مكتملة"/></Panel></>}
 {tab==='journal'&&<><PageTitle eyebrow="رحلة الحفظ" title="سجل الورد" desc="التسميع والتقييم والملاحظات والواجبات المسجلة بعد كل حصة."/><Journal/></>}
 {tab==='chat'&&<><PageTitle eyebrow="التواصل" title="الشات" desc="تواصل مع معلمك بخصوص الحصص والورد."/><Chat messages={sent} setMessages={setSent} message={message} setMessage={setMessage}/></>}
 </AppShell>
}

function ClassRow({day,title,time,status}:{day:string;title:string;time:string;status:string}){return <div className="class-row"><div className="class-date"><CalendarDays size={18}/><span>{day}</span></div><div className="class-info"><b>{title}</b><small><Clock3 size={13}/>{time}</small></div><span className={`status ${status==='مكتملة'?'done':''}`}>{status}</span></div>}
function CalendarView(){const [selected,setSelected]=useState(14);const days=[8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31];return <div className="calendar-layout"><Panel title="ديسمبر 2026" extra={<div className="calendar-controls"><button>‹</button><button>›</button></div>}><div className="calendar-grid">{['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'].map(d=><b key={d}>{d}</b>)}{days.map(d=><button key={d} className={`${selected===d?'picked':''} ${[10,14,20].includes(d)?'has-event':''}`} onClick={()=>setSelected(d)}>{d}{[10,14,20].includes(d)&&<i/>}</button>)}</div></Panel><Panel title={`مواعيد ${selected} ديسمبر`}><div className="calendar-event"><span className="event-time">7:00 م</span><div><b>{selected===14?'حفظ ومراجعة سورة البقرة':selected===10?'تسميع سورة البقرة':'موعد متابعة'}</b><small>مع الشيخ أحمد عبد الرحمن · 45 دقيقة</small></div><span className="status">مؤكدة</span></div></Panel></div>}
function Journal(){return <div className="journal-list">{[{d:'12 ديسمبر 2026',s:'سورة البقرة',r:'الآيات 1 – 5',v:'ممتاز',n:'أداء ثابت مع مراجعة المدود في الآية الرابعة.',h:'مراجعة الآيات 1 – 5.'},{d:'10 ديسمبر 2026',s:'سورة البقرة',r:'الآيات 6 – 10',v:'جيد جدًا',n:'تحسن ملحوظ في ضبط أواخر الآيات.',h:'تثبيت الآيات بالتكرار.'},{d:'8 ديسمبر 2026',s:'سورة الفاتحة',r:'السورة كاملة',v:'ممتاز',n:'تم تحسين مخارج الحروف والوقف.',h:'الاستمرار على المراجعة اليومية.'}].map(x=><article className="journal-card" key={x.d}><div className="journal-card-top"><span>{x.d}</span><span className="status done">{x.v}</span></div><h3>{x.s} <small>{x.r}</small></h3><p>{x.n}</p><div className="homework"><ClipboardList size={16}/><span><b>الواجب:</b> {x.h}</span></div></article>)}</div>}
function Chat({messages,setMessages,message,setMessage}:{messages:string[];setMessages:(v:string[])=>void;message:string;setMessage:(v:string)=>void}){return <div className="chat-panel"><div className="chat-head"><div className="user-avatar">أ</div><div><b>الشيخ أحمد عبد الرحمن</b><small><i/> متاح للتواصل</small></div></div><div className="chat-messages">{messages.map((m,i)=><div className={i%2===0?'bubble mine':'bubble'} key={i}>{m}<small>{i%2===0?'أنت':'المعلم'} · 7:2{i}</small></div>)}</div><form className="chat-compose" onSubmit={e=>{e.preventDefault();if(message.trim()){setMessages([...messages,message.trim()]);setMessage('')}}}><input value={message} onChange={e=>setMessage(e.target.value)} placeholder="اكتب رسالتك هنا..."/><button><Send size={18}/></button></form></div>}

function TeacherPage({user,onLogout}:{user:User;onLogout:()=>void}) {
 const [tab,setTab]=useState(new URLSearchParams(location.search).get('tab')||'home')
 const [messages,setMessages]=useState(['السلام عليكم يا شيخ، هل أراجع الورد قبل الحصة؟','وعليكم السلام، نعم راجع الآيات المحددة.']),[message,setMessage]=useState('')
 const nav=[['home','نظرة عامة'],['profile','ملفي الشخصي'],['calendar','الكاليندر'],['students','طلابي'],['reviews','التقييم'],['chat','الشات']]
 return <AppShell user={user} onLogout={onLogout} active={nav.find(x=>x[0]===tab)?.[1]||'نظرة عامة'}>
 {tab==='home'&&<><PageTitle eyebrow="مساحة المعلم" title="أهلًا شيخ أحمد" desc="إدارة حصصك ومتابعة طلابك وتواصلهم من لوحة واحدة." action={<span className="date-chip"><CalendarDays size={15}/> ديسمبر 2026</span>}/><div className="stats-grid"><Stat icon={Users} label="الطلاب النشطون" value="18" sub="طلاب مسجلون"/><Stat icon={CalendarDays} label="حصص هذا الأسبوع" value="12" sub="3 حصص اليوم"/><Stat icon={Star} label="متوسط التقييم" value="4.9" sub="من 5 تقييمات" tone="gold"/><Stat icon={MessageCircle} label="رسائل غير مقروءة" value="3" sub="من الطلاب"/></div><div className="dash-grid"><Panel title="جدول اليوم" extra={<button className="plain-link" onClick={()=>setTab('calendar')}>الكاليندر</button>}><ClassRow day="اليوم · 5:00 مساءً" title="يوسف محمد — حفظ البقرة" time="45 دقيقة" status="قادمة"/><ClassRow day="اليوم · 6:00 مساءً" title="مريم علي — مراجعة جزء عمّ" time="30 دقيقة" status="قادمة"/><ClassRow day="اليوم · 7:00 مساءً" title="عمر خالد — تصحيح تلاوة" time="45 دقيقة" status="قادمة"/></Panel><Panel title="طلبات تحتاج متابعة"><div className="notice warning"><CalendarClock size={18}/><span><b>طلب تأجيل حصة</b><small>يوسف محمد — الأحد 14 ديسمبر</small></span><span className="status pending">بانتظار الإدارة</span></div></Panel><Panel title="آخر تقييم"><div className="review-quote"><div className="stars">★★★★★</div><p>شرح واضح ومتابعة ممتازة، جزاكم الله خيرًا.</p><small>تقييم من أحد الطلاب</small></div></Panel><Panel title="تذكير"><div className="notice"><Bell size={17}/><span><b>حدّث سجل الورد بعد كل حصة</b><small>التقييم والواجب يساعدان الطالب على الاستمرار.</small></span></div></Panel></div></>}
 {tab==='profile'&&<><PageTitle eyebrow="بيانات المعلم" title="ملفي الشخصي" desc="البيانات المهنية الظاهرة داخل الأكاديمية لطلابك."/><div className="panel form-panel"><div className="profile-large"><div className="user-avatar big">أ</div><div><h2>{user.name}</h2><span>معلّم القرآن الكريم</span></div></div><label>الاسم<input defaultValue={user.name}/></label><label>التخصص<input defaultValue="حفظ القرآن الكريم وأحكام التجويد"/></label><label>المؤهلات والإجازات<textarea defaultValue="إجازة برواية حفص عن عاصم — خبرة في تعليم القرآن الكريم."/></label><label>نبذة للطلاب<textarea defaultValue="أرافق الطلاب بخطة حفظ ومراجعة تناسب مستوى كل طالب."/></label><Button onClick={()=>alert('تم حفظ البيانات في نموذج العرض.')}>حفظ البيانات <Check size={16}/></Button></div></>}
 {tab==='calendar'&&<><PageTitle eyebrow="تنظيم المواعيد" title="الكاليندر" desc="حصصك المجدولة مع الطلاب."/><CalendarView/></>}
 {tab==='students'&&<><PageTitle eyebrow="قائمة الطلاب" title="طلابي" desc="الطلاب المسندون إليك من إدارة الأكاديمية."/><Panel title="الطلاب النشطون"><StudentRow name="يوسف محمد" level="المستوى الأول" progress="42%"/><StudentRow name="مريم علي" level="جزء عمّ" progress="68%"/><StudentRow name="عمر خالد" level="تصحيح التلاوة" progress="35%"/></Panel></>}
 {tab==='reviews'&&<><PageTitle eyebrow="آراء الطلاب" title="التقييم" desc="ملخص تقييمات الطلاب وملاحظاتهم على تجربتهم التعليمية."/><div className="rating-summary"><b>4.9</b><span className="stars">★★★★★</span><small>متوسط تقييمك · 18 تقييمًا</small></div><Panel title="أحدث التقييمات"><div className="review-item"><span className="stars">★★★★★</span><b>يوسف محمد</b><p>شرح واضح ومتابعة ممتازة، جزاكم الله خيرًا.</p><small>10 ديسمبر 2026</small></div><div className="review-item"><span className="stars">★★★★★</span><b>مريم علي</b><p>أسلوب هادئ ومناسب، وأستفيد من الملاحظات بعد كل حصة.</p><small>8 ديسمبر 2026</small></div></Panel></>}
 {tab==='chat'&&<><PageTitle eyebrow="التواصل" title="الشات" desc="رسائل الطلاب ومتابعة استفساراتهم."/><Chat messages={messages} setMessages={setMessages} message={message} setMessage={setMessage}/></>}
 </AppShell>
}
function StudentRow({name,level,progress}:{name:string;level:string;progress:string}){return <div className="student-row"><div className="user-avatar">{name.slice(0,1)}</div><div><b>{name}</b><small>{level}</small></div><div className="student-progress"><i style={{width:progress}}/></div><strong>{progress}</strong><button className="plain-link">عرض السجل</button></div>}

function AdminPage({user,onLogout}:{user:User;onLogout:()=>void}) {
 const [tab,setTab]=useState(new URLSearchParams(location.search).get('tab')||'home')
 const [people,setPeople]=useState([{name:'يوسف محمد',role:'طالب',email:'youssef@ward.demo'},{name:'الشيخ أحمد عبد الرحمن',role:'معلم',email:'ahmed@ward.demo'}])
 const [name,setName]=useState(''),[email,setEmail]=useState(''),[role,setRole]=useState('طالب')
 const [sessionTitle,setSessionTitle]=useState(''),[sessionStudent,setSessionStudent]=useState('يوسف محمد'),[sessionDate,setSessionDate]=useState('2026-12-14')
 const [requests,setRequests]=useState([{id:1,name:'يوسف محمد',date:'الأحد 14 ديسمبر',reason:'ارتباط عائلي'}])
 const [chats]=useState([{name:'يوسف محمد',last:'هل يمكن توضيح واجب المراجعة؟',count:1},{name:'مريم علي',last:'شكرًا على المتابعة.',count:0}])
 const [selectedChat,setSelectedChat]=useState('يوسف محمد')
 const nav=[['home','لوحة التحكم'],['people','المستخدمون'],['sessions','الحصص'],['postponements','طلبات التأجيل'],['chats','الشات']]
 function addPerson(e:FormEvent){e.preventDefault();if(name.trim()&&email.trim()){setPeople([...people,{name,email,role}]);setName('');setEmail('')}}
 return <AppShell user={user} onLogout={onLogout} active={nav.find(x=>x[0]===tab)?.[1]||'لوحة التحكم'}>
 {tab==='home'&&<><PageTitle eyebrow="إدارة الأكاديمية" title="لوحة تحكم وِرد" desc="إدارة الحسابات والحصص والطلبات ومتابعة التواصل."/><div className="stats-grid"><Stat icon={Users} label="إجمالي المستخدمين" value={String(people.length+19)} sub="طلاب ومعلمون"/><Stat icon={GraduationCap} label="المعلمون" value="4" sub="حسابات نشطة"/><Stat icon={CalendarDays} label="الحصص هذا الأسبوع" value="26" sub="مجدولة"/><Stat icon={CalendarClock} label="طلبات التأجيل" value={String(requests.length)} sub="تحتاج قرارًا" tone="gold"/></div><div className="dash-grid"><Panel title="إجراءات سريعة"><div className="quick-actions"><button onClick={()=>setTab('people')}><UserPlus/><b>إضافة مستخدم</b><small>إنشاء حساب طالب أو معلم</small></button><button onClick={()=>setTab('sessions')}><CalendarDays/><b>إنشاء حصة</b><small>تحديد الطالب والمعلم والموعد</small></button><button onClick={()=>setTab('postponements')}><CalendarClock/><b>طلبات التأجيل</b><small>مراجعة الطلبات واتخاذ القرار</small></button></div></Panel><Panel title="طلبات التأجيل المعلقة">{requests.length?requests.map(r=><div className="request-row" key={r.id}><div><b>{r.name}</b><small>{r.date} · {r.reason}</small></div><span className="status pending">بانتظار القرار</span></div>):<Empty title="لا توجد طلبات" desc="كل طلبات التأجيل تمت مراجعتها."/>}</Panel></div></>}
 {tab==='people'&&<><PageTitle eyebrow="إدارة الحسابات" title="المستخدمون" desc="أنشئ حسابات المعلمين والطلاب؛ لا يوجد تسجيل ذاتي."/><div className="admin-two"><form className="panel admin-form" onSubmit={addPerson}><h3><UserPlus size={18}/> إضافة معلم أو طالب</h3><label>الاسم<input required value={name} onChange={e=>setName(e.target.value)} placeholder="الاسم بالكامل"/></label><label>البريد الإلكتروني<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/></label><label>نوع الحساب<select value={role} onChange={e=>setRole(e.target.value)}><option>طالب</option><option>معلم</option></select></label><Button type="submit">إنشاء الحساب <Plus size={16}/></Button><small className="form-hint">سيتم إنشاء الحساب في بيانات العرض التجريبي فقط.</small></form><Panel title={`الحسابات الحالية (${people.length})`}>{people.map((p,i)=><div className="person-row" key={p.email}><div className="user-avatar">{p.name.slice(0,1)}</div><div><b>{p.name}</b><small>{p.email}</small></div><span className="role-tag">{p.role}</span><button className="more-btn"><MoreHorizontal/></button></div>)}</Panel></div></>}
 {tab==='sessions'&&<><PageTitle eyebrow="جدولة التعليم" title="إنشاء وإدارة الحصص" desc="الأدمن ينشئ الحصة ويربطها بالطالب والمعلم."/><div className="admin-two"><form className="panel admin-form" onSubmit={e=>{e.preventDefault();alert(`تم إنشاء الحصة التجريبية: ${sessionTitle} للطالب ${sessionStudent} بتاريخ ${sessionDate}`);setSessionTitle('')}}><h3><Plus size={18}/> إنشاء حصة جديدة</h3><label>عنوان الحصة<input required value={sessionTitle} onChange={e=>setSessionTitle(e.target.value)} placeholder="مثال: حفظ سورة البقرة"/></label><label>الطالب<select value={sessionStudent} onChange={e=>setSessionStudent(e.target.value)}><option>يوسف محمد</option><option>مريم علي</option><option>عمر خالد</option></select></label><label>المعلم<select><option>الشيخ أحمد عبد الرحمن</option><option>الأستاذة مريم خالد</option></select></label><label>التاريخ<input type="date" value={sessionDate} onChange={e=>setSessionDate(e.target.value)}/></label><label>الوقت<input type="time" defaultValue="19:00"/></label><Button type="submit">إنشاء الحصة <CalendarDays size={16}/></Button></form><Panel title="الحصص المجدولة"><ClassRow day="14 ديسمبر · 7:00 م" title="يوسف — حفظ سورة البقرة" time="45 دقيقة" status="مؤكدة"/><ClassRow day="15 ديسمبر · 5:30 م" title="مريم — مراجعة جزء عمّ" time="30 دقيقة" status="مؤكدة"/><ClassRow day="16 ديسمبر · 6:00 م" title="عمر — تصحيح التلاوة" time="45 دقيقة" status="مؤكدة"/></Panel></div></>}
 {tab==='postponements'&&<><PageTitle eyebrow="إدارة الطلبات" title="الموافقة على التأجيل" desc="راجع سبب الطلب وقرر الموافقة أو الرفض. القرار من صلاحيات الأدمن."/><Panel title="طلبات التأجيل"><div className="request-list">{requests.map(r=><div className="request-card" key={r.id}><div className="request-main"><span className="status pending">طلب جديد</span><h3>{r.name}</h3><p>موعد الحصة: {r.date}</p><small>السبب: {r.reason}</small></div><div className="request-actions"><Button kind="primary" onClick={()=>setRequests(requests.filter(x=>x.id!==r.id))}><Check size={15}/> موافقة</Button><Button kind="outline" onClick={()=>setRequests(requests.filter(x=>x.id!==r.id))}><X size={15}/> رفض</Button></div></div>)}{!requests.length&&<Empty title="تمت مراجعة جميع الطلبات" desc="لا توجد طلبات تأجيل معلقة حاليًا."/>}</div></Panel></>}
 {tab==='chats'&&<><PageTitle eyebrow="الإشراف والتواصل" title="الشات" desc="عرض محادثات الأكاديمية ومتابعة التواصل بين الطلاب والمعلمين."/><div className="admin-chat-list">{chats.map((c,i)=><button className={`admin-chat-row ${selectedChat===c.name?'active-chat':''}`} key={c.name} onClick={()=>setSelectedChat(c.name)}><div className="user-avatar">{c.name.slice(0,1)}</div><div><b>{c.name}</b><small>{c.last}</small></div>{c.count>0&&<span className="unread">{c.count}</span>}<Eye size={17}/></button>)}</div><div className="panel admin-chat-preview"><div className="panel-head"><h3>محادثة {selectedChat}</h3><span className="status">عرض إداري</span></div><div className="chat-messages admin-preview-messages"><div className="bubble mine">السلام عليكم، هل يمكن توضيح واجب المراجعة؟<small>{selectedChat} · 7:20 م</small></div><div className="bubble">وعليكم السلام، راجع الآيات المحددة مع التركيز على أحكام المد.<small>المعلم · 7:24 م</small></div></div></div><div className="admin-chat-note"><ShieldCheck size={17}/> الاطلاع الإداري على المحادثات مخصص للإشراف وحماية سير العملية التعليمية.</div></>}
 </AppShell>
}

function Protected({user,role,children}:{user:User|null;role:Role;children:ReactNode}){if(!user)return <Navigate to="/login" replace/>;if(user.role!==role)return <Navigate to={roleHomes[user.role]} replace/>;return <>{children}</>}
export default function App(){
 const [user,setUser]=useState<User|null>(()=>{try{return JSON.parse(sessionStorage.getItem('ward-user')||'null')}catch{return null}})
 function login(u:User){setUser(u);sessionStorage.setItem('ward-user',JSON.stringify(u))}
 function logout(){setUser(null);sessionStorage.removeItem('ward-user')}
 return <Routes><Route path="/" element={<HomePage/>}/><Route path="/login" element={<LoginPage onLogin={login}/>}/>
 <Route path="/student/*" element={<Protected user={user} role="student"><StudentPage user={user!} onLogout={logout}/></Protected>}/>
 <Route path="/teacher/*" element={<Protected user={user} role="teacher"><TeacherPage user={user!} onLogout={logout}/></Protected>}/>
 <Route path="/admin/*" element={<Protected user={user} role="admin"><AdminPage user={user!} onLogout={logout}/></Protected>}/>
 <Route path="*" element={<Navigate to="/" replace/>}/></Routes>
}
