import { useMemo, useState } from 'react';
import { tokens } from '../tokens';
import Shell from './Shell';
import { loadMediaItems, teacherPublished } from '../admin/media';
import { approvedProfilePosts, loadProfilePosts } from '../admin/profile-posts';

type Role = 'student' | 'teacher';
type Period = 'daily' | 'weekly' | 'monthly';
type Mode = 'list' | 'calendar';
type Session = { id: string; date: Date; title: string; student: string; teacher: string; service: string; status: string; meeting: string };
type CalendarState = { mode: Mode; period: Period; anchor: Date; selected: Date };

const C = tokens.color;
const card: React.CSSProperties = { background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, padding: 20 };
const button: React.CSSProperties = { minHeight: 40, borderRadius: 10, border: `1px solid ${C.border}`, background: C.surface, color: C.text, padding: '0 13px', fontFamily: 'inherit', fontWeight: 600, cursor: 'pointer' };
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const sameDay = (a: Date, b: Date) => key(a) === key(b);
const fmtDate = (d: Date, options: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' }) => new Intl.DateTimeFormat('ar-EG', options).format(d);
const startWeek = (d: Date) => addDays(d, -((d.getDay() + 6) % 7));
const startMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
const endMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth() + 1, 0);

const teacherProfiles: Record<string, { name: string; role: string; bio: string; age: string; country: string; language: string; experience: string; ijazat: string[]; services: string[]; students: string[]; rating: string; reviews: number }> = {
  'الشيخ كريم سامي': { name: 'الشيخ كريم سامي', role: 'معلّم قرآن كريم ومجاز برواية ورش', bio: 'أساعد الطلاب على إتقان التلاوة والحفظ بخطة واضحة ومتابعة هادئة تناسب مستوى كل طالب.', age: '٣٦ سنة', country: 'مصر', language: 'العربية · الإنجليزية', experience: '١٢ سنة', ijazat: ['إجازة برواية ورش عن نافع', 'إجازة حفص عن عاصم'], services: ['تحفيظ', 'أحكام', 'مخارج', 'عربية للأعاجم'], students: ['يوسف أحمد', 'مريم خالد', 'حمزة محمود'], rating: '٤٫٩', reviews: 18 },
  'الشيخ محمود حسن': { name: 'الشيخ محمود حسن', role: 'معلّم تحفيظ وتجويد', bio: 'طريقة شرحي: تسميع قصير، وتصحيح مخارج فوري، ومتابعة في سجل الورد بعد كل حصة.', age: '٤١ سنة', country: 'مصر', language: 'العربية', experience: '١٥ سنة', ijazat: ['إجازة حفص عن عاصم'], services: ['تحفيظ', 'تطبيق عملي', 'أحكام', 'مخارج'], students: ['يوسف أحمد', 'عمر سامي'], rating: '—', reviews: 0 },
  'الأستاذة سارة علي': { name: 'الأستاذة سارة علي', role: 'معلّمة نور البيان والتجويد', bio: 'أقدّم دروسًا متدرجة للأطفال والمبتدئين مع أنشطة عملية ومتابعة مستمرة.', age: '٣٣ سنة', country: 'مصر', language: 'العربية · الإنجليزية', experience: '٩ سنوات', ijazat: ['إجازة شعبة'], services: ['نور البيان', 'أحكام', 'مخارج'], students: ['مريم خالد', 'فاطمة علي'], rating: '٤٫٨', reviews: 12 },
};

const makeSessions = (role: Role): Session[] => {
  const base = today();
  const rows = role === 'student'
    ? [[0, 18, 'حفظ — سورة الكهف', 'الشيخ كريم سامي', 'تحفيظ'], [1, 19, 'تجويد — أحكام النون', 'الشيخ كريم سامي', 'أحكام'], [3, 17, 'مراجعة — سورة الملك', 'الشيخ محمود حسن', 'مراجعة'], [6, 18, 'تطبيق عملي', 'الشيخ كريم سامي', 'تطبيق عملي']] as const
    : [[0, 18, 'حلقة حفظ — سورة الكهف', 'يوسف أحمد', 'تحفيظ'], [1, 19, 'تجويد — أحكام النون', 'مريم خالد', 'أحكام'], [3, 17, 'مراجعة — سورة الملك', 'حمزة محمود', 'مراجعة'], [6, 18, 'تطبيق عملي', 'يوسف أحمد', 'تطبيق عملي']] as const;
  return rows.map(([offset, hour, title, person, service], i) => {
    const date = addDays(base, offset); date.setHours(hour, 0, 0, 0);
    return { id: `${role}-${i}`, date, title, student: role === 'student' ? 'عبدالرحمن أحمد' : person, teacher: role === 'student' ? person : 'الشيخ كريم سامي', service, status: offset === 0 ? 'قادمة' : 'مجدولة', meeting: 'يظهر رابط الاجتماع قبل الموعد بـ١٥ دقيقة' };
  });
};

export default function Profiles() {
  const initialRole: Role = new URLSearchParams(location.search).get('role') === 'student' || location.search.includes('student-home') || new URLSearchParams(location.search).has('student') ? 'student' : 'teacher';
  const requestedTeacher = new URLSearchParams(location.search).get('teacher') || 'الشيخ كريم سامي';
  const [role, setRole] = useState<Role>(initialRole);
  const [tabs, setTabs] = useState<Record<Role, string>>({ student: 'التعريفية', teacher: 'التعريفية' });
  const [views, setViews] = useState<Record<Role, CalendarState>>({
    student: { mode: 'list', period: 'weekly', anchor: today(), selected: today() },
    teacher: { mode: 'list', period: 'weekly', anchor: today(), selected: today() },
  });
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Record<Role, string[]>>({ student: ['أهلًا بك في وِرد أكاديمي، موعدنا القادم بإذن الله.'], teacher: ['السلام عليكم يا شيخ، شكرًا على الحصة.'] });
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const teacher = teacherProfiles[requestedTeacher] ?? teacherProfiles['الشيخ كريم سامي'];
  const sessions = useMemo(() => makeSessions(role), [role]);
  const view = views[role];
  const tab = tabs[role];
  const teacherMedia = loadMediaItems();
  const published = teacherPublished(teacherMedia, teacher.name);
  const approvedVideo = teacherMedia.some((m) => m.teacher === teacher.name && m.kind === 'فيديو تعريفي' && m.status === 'معتمد');
  const posts = approvedProfilePosts(loadProfilePosts(), teacher.name);
  const tabsForRole = role === 'student'
    ? ['التعريفية', 'لوحة الإدارة', 'التقويم', 'التقدم والورد', 'المحادثات']
    : ['التعريفية', 'لوحة الإدارة', 'التقويم', 'الطلاب والحصص', 'التقييمات', 'المحادثات'];
  const setView = (patch: Partial<CalendarState>) => setViews((old) => ({ ...old, [role]: { ...old[role], ...patch } }));
  const setTab = (next: string) => setTabs((old) => ({ ...old, [role]: next }));
  const switchRole = (next: Role) => { setRole(next); setSelectedSession(null); setMessage(''); };
  const moveRange = (direction: number) => {
    const d = new Date(view.anchor);
    if (view.period === 'daily') d.setDate(d.getDate() + direction);
    else if (view.period === 'weekly') d.setDate(d.getDate() + direction * 7);
    else d.setMonth(d.getMonth() + direction);
    setView({ anchor: d, selected: d });
  };
  const range = (() => {
    if (view.period === 'daily') return { from: view.anchor, to: view.anchor };
    if (view.period === 'weekly') { const from = startWeek(view.anchor); return { from, to: addDays(from, 6) }; }
    return { from: startMonth(view.anchor), to: endMonth(view.anchor) };
  })();
  const inRange = (d: Date) => d >= new Date(range.from.getFullYear(), range.from.getMonth(), range.from.getDate()) && d < addDays(new Date(range.to.getFullYear(), range.to.getMonth(), range.to.getDate()), 1);
  const visibleSessions = sessions.filter((s) => inRange(s.date)).sort((a, b) => a.date.getTime() - b.date.getTime());
  const periodLabel = view.period === 'daily' ? fmtDate(view.anchor) : view.period === 'weekly' ? `${fmtDate(range.from, { day: 'numeric', month: 'short' })} – ${fmtDate(range.to, { day: 'numeric', month: 'short' })}` : new Intl.DateTimeFormat('ar-EG', { month: 'long', year: 'numeric' }).format(view.anchor);
  const sessionCard = (s: Session) => <button key={s.id} onClick={() => setSelectedSession(s)} style={{ ...card, width: '100%', textAlign: 'right', cursor: 'pointer', color: C.text, marginBottom: 8 }}><strong>{s.title}</strong><div style={{ color: C.muted, fontSize: 13, marginTop: 5 }}>{fmtDate(s.date, { weekday: 'short', day: 'numeric', month: 'short' })} · {s.date.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })} · {role === 'student' ? s.teacher : s.student}</div><span style={{ color: C.interactive, fontSize: 12, display: 'block', marginTop: 6 }}>{s.status} · التفاصيل ←</span></button>;

  const renderCalendar = () => (
    <section style={card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <div><h2 style={{ margin: 0, fontSize: 21 }}>التقويم والحصص</h2><p style={{ color: C.muted, margin: '4px 0 0', fontSize: 13 }}>{periodLabel}</p></div>
        <div style={{ display: 'flex', gap: 6 }}><button style={button} onClick={() => moveRange(-1)}>السابق</button><button style={button} onClick={() => setView({ anchor: today(), selected: today() })}>اليوم</button><button style={button} onClick={() => moveRange(1)}>التالي</button></div>
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 16 }}>
        {(['list', 'calendar'] as const).map((m) => <button key={m} aria-pressed={view.mode === m} onClick={() => setView({ mode: m })} style={{ ...button, background: view.mode === m ? C.interactive : C.surface, color: view.mode === m ? '#fff' : C.text }}>{m === 'list' ? 'قائمة' : 'تقويم'}</button>)}
        <span style={{ width: 1, background: C.border, margin: '0 4px' }} />
        {(['daily', 'weekly', 'monthly'] as const).map((p) => <button key={p} aria-pressed={view.period === p} onClick={() => setView({ period: p })} style={{ ...button, background: view.period === p ? C.primary : C.surface, color: view.period === p ? '#fff' : C.text }}>{p === 'daily' ? 'يومي' : p === 'weekly' ? 'أسبوعي' : 'شهري'}</button>)}
      </div>
      {view.mode === 'list' ? <div style={{ marginTop: 16 }}>{visibleSessions.length ? visibleSessions.map(sessionCard) : <p style={{ color: C.muted }}>لا توجد حصص في هذه الفترة.</p>}</div> : (
        <div style={{ marginTop: 16 }}>
          {view.period === 'daily' && <div><h3 style={{ fontSize: 16 }}>{fmtDate(view.anchor)}</h3>{visibleSessions.length ? visibleSessions.map(sessionCard) : <p style={{ color: C.muted }}>لا توجد حصص في هذا اليوم.</p>}</div>}
          {view.period === 'weekly' && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,minmax(0,1fr))', gap: 5, overflowX: 'auto' }}>{Array.from({ length: 7 }, (_, i) => addDays(range.from, i)).map((d) => <button key={key(d)} onClick={() => setView({ selected: d, anchor: d, period: 'daily' })} style={{ minWidth: 0, minHeight: 104, padding: 6, border: `1px solid ${sameDay(d, view.selected) ? C.interactive : C.border}`, borderRadius: 10, background: sameDay(d, view.selected) ? '#edf5f2' : '#fff', color: C.text, cursor: 'pointer', fontFamily: 'inherit' }}><strong style={{ fontSize: 12 }}>{fmtDate(d, { weekday: 'short' })}</strong><div>{d.getDate()}</div><small style={{ color: C.interactive }}>{sessions.filter((s) => sameDay(s.date, d)).length} حصة</small></button>)}</div>}
          {view.period === 'monthly' && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,minmax(0,1fr))', gap: 5 }}>{['الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت','الأحد'].map((d) => <strong key={d} style={{ textAlign: 'center', fontSize: 11, color: C.muted }}>{d.slice(0, 2)}</strong>)}{Array.from({ length: 42 }, (_, i) => { const first = startMonth(view.anchor); const offset = (first.getDay() + 6) % 7; const d = addDays(first, i - offset); const count = sessions.filter((s) => sameDay(s.date, d)).length; return <button key={key(d)} onClick={() => setView({ selected: d })} style={{ minHeight: 54, border: `1px solid ${sameDay(d, view.selected) ? C.interactive : C.border}`, borderRadius: 8, background: sameDay(d, view.selected) ? '#edf5f2' : '#fff', color: d.getMonth() === view.anchor.getMonth() ? C.text : '#aab3ae', cursor: 'pointer', fontFamily: 'inherit' }}><span>{d.getDate()}</span>{count > 0 && <small style={{ display: 'block', color: C.interactive }}>{count} حصة</small>}</button>; })}</div>}
          {view.period !== 'daily' && <div style={{ marginTop: 14 }}><strong>حصص {fmtDate(view.selected)}</strong>{sessions.filter((s) => sameDay(s.date, view.selected)).length ? sessions.filter((s) => sameDay(s.date, view.selected)).map(sessionCard) : <p style={{ color: C.muted }}>لا توجد حصص في اليوم المحدد.</p>}</div>}
        </div>
      )}
    </section>
  );

  const renderIntro = () => role === 'teacher' ? <>
    <section style={card}><h2 style={{ marginTop: 0 }}>نبذة ومعلومات عامة</h2><p style={{ color: C.muted, lineHeight: 1.9 }}>{teacher.bio}</p><div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(145px,1fr))', gap: 10 }}>{[['العمر', teacher.age], ['الدولة', teacher.country], ['اللغات', teacher.language], ['الخبرة', teacher.experience]].map(([k, v]) => <div key={k} style={{ background: C.canvas, borderRadius: 12, padding: 12 }}><small style={{ color: C.muted }}>{k}</small><strong style={{ display: 'block', marginTop: 4 }}>{v}</strong></div>)}</div></section>
    <section style={{ ...card, marginTop: 14 }}><h2 style={{ marginTop: 0 }}>الإجازات والمؤهلات</h2>{teacher.ijazat.map((x) => <p key={x} style={{ margin: '8px 0' }}>✓ {x} <span style={{ color: C.success, fontSize: 12 }}>موثّقة</span></p>)}<h3 style={{ fontSize: 16 }}>الخدمات</h3><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{teacher.services.map((x) => <span key={x} style={{ background: '#edf4f0', color: C.interactive, borderRadius: 999, padding: '7px 12px', fontSize: 13 }}>{x}</span>)}</div></section>
    <section style={{ ...card, marginTop: 14 }}><h2 style={{ marginTop: 0 }}>الفيديو التعريفي</h2>{approvedVideo && published ? <div style={{ minHeight: 170, borderRadius: 12, background: C.primary, color: '#fff', display: 'grid', placeItems: 'center', textAlign: 'center', padding: 20 }}><div><div style={{ fontSize: 36 }}>▶</div><strong>فيديو تعريفي معتمد</strong><p style={{ color: '#d4e2dc', fontSize: 13 }}>عنصر معاينة تجريبي — لم يُرفق ملف فيديو فعلي بالمستودع.</p></div></div> : <p style={{ color: C.muted }}>الفيديو التعريفي لم يُعتمد بعد، لذلك لا يظهر للطلاب.</p>}</section>
    <section style={{ ...card, marginTop: 14 }}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}><h2 style={{ margin: 0 }}>منشورات المعلم</h2><small style={{ color: C.muted }}>{posts.length} منشور معتمد</small></div>{posts.length ? posts.map((p) => <article key={p.id} style={{ borderTop: `1px solid ${C.border}`, paddingTop: 12, marginTop: 12 }}><small style={{ color: C.muted }}>{p.createdAt}</small><p style={{ lineHeight: 1.8, marginBottom: 0 }}>{p.body}</p></article>) : <p style={{ color: C.muted }}>لا توجد منشورات معتمدة للعرض حاليًا.</p>}</section>
    <section style={{ ...card, marginTop: 14 }}><h2 style={{ marginTop: 0 }}>التقييمات</h2>{teacher.reviews ? <><strong style={{ fontSize: 28 }}>★ {teacher.rating}</strong><p style={{ color: C.muted }}>{teacher.reviews} تقييمًا معتمدًا من الطلاب</p></> : <p style={{ color: C.muted }}>لا توجد تقييمات معتمدة حتى الآن.</p>}</section>
  </> : <>
    <section style={card}><h2 style={{ marginTop: 0 }}>نبذة عن الطالب</h2><p style={{ color: C.muted, lineHeight: 1.9 }}>طالب في وِرد أكاديمي، يهدف إلى تثبيت الحفظ وتحسين التلاوة بخطة متابعة منتظمة.</p><div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(145px,1fr))', gap: 10 }}>{[['العمر','١٤ سنة'],['الدولة','مصر'],['اللغة','العربية'],['المستوى','متوسط'],['المعلم','الشيخ كريم سامي'],['الهدف','إتمام حفظ القرآن']].map(([k,v]) => <div key={k} style={{ background: C.canvas, borderRadius: 12, padding: 12 }}><small style={{ color: C.muted }}>{k}</small><strong style={{ display: 'block', marginTop: 4 }}>{v}</strong></div>)}</div></section>
    <section style={{ ...card, marginTop: 14 }}><h2 style={{ marginTop: 0 }}>اهتمامات وأهداف التعلم</h2><p style={{ color: C.muted }}>تثبيت المحفوظ · تحسين أحكام التجويد · زيادة المراجعة اليومية</p></section>
    <section style={{ ...card, marginTop: 14 }}><h2 style={{ marginTop: 0 }}>الإنجازات</h2><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{['أتم ١٢ جزءًا', 'انتظام ٤ أسابيع', 'تحسّن التلاوة'].map((x) => <span key={x} style={{ background: '#f7ecd2', color: '#80652f', borderRadius: 999, padding: '8px 12px', fontSize: 13 }}>{x}</span>)}</div></section>
  </>;

  const renderOverview = () => <div style={{ display: 'grid', gap: 14 }}>
    <section style={card}><h2 style={{ marginTop: 0 }}>ملخص {role === 'student' ? 'الطالب' : 'المعلم'}</h2><div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(135px,1fr))', gap: 10 }}>{(role === 'student' ? [['الحضور','٩٤٪'],['الأجزاء المحفوظة','١٢٫٥'],['الحصص القادمة','٤'],['التقدم','٦٥٪']] : [['الطلاب','٣'],['الحصص هذا الأسبوع','٤'],['متوسط التقييم',teacher.rating],['حالة الحساب','معتمد']]).map(([k,v]) => <div key={k} style={{ background: C.canvas, padding: 14, borderRadius: 12 }}><small style={{ color: C.muted }}>{k}</small><strong style={{ display: 'block', fontSize: 23, marginTop: 5 }}>{v}</strong></div>)}</div></section>
    <section style={card}><h2 style={{ marginTop: 0 }}>أقرب الحصص</h2>{sessions.slice(0, 2).map(sessionCard)}</section>
    <section style={card}><h2 style={{ marginTop: 0 }}>آخر نشاط</h2><p style={{ color: C.muted, marginBottom: 0 }}>{role === 'student' ? 'تم اعتماد تسميع سورة الملك، والواجب القادم مراجعة الآيات ١–١٥.' : 'تم تحديث خطة التسميع وإسناد الطلاب للحصص القادمة.'}</p></section>
  </div>;

  const renderStudents = () => <section style={card}><h2 style={{ marginTop: 0 }}>الطلاب والحصص المعيّنة</h2>{teacher.students.map((name, i) => <div key={name} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '13px 0', borderTop: `1px solid ${C.border}` }}><div><strong>{name}</strong><div style={{ color: C.muted, fontSize: 13 }}>حلقة {i === 0 ? 'الفجر' : i === 1 ? 'النور' : 'الضحى'} · {i + 2} حصص أسبوعيًا</div></div><span style={{ color: C.interactive, fontSize: 13 }}>عرض الملف ←</span></div>)}</section>;
  const renderProgress = () => <div style={{ display: 'grid', gap: 14 }}><section style={card}><h2 style={{ marginTop: 0 }}>تقدم الحفظ</h2><strong style={{ fontSize: 30 }}>١٢٫٥ جزء</strong><p style={{ color: C.muted }}>المحفوظ وفق آخر سجل معتمد · تقدم الخطة ٦٥٪</p><div style={{ height: 9, background: C.border, borderRadius: 99 }}><div style={{ width: '65%', height: '100%', borderRadius: 99, background: C.interactive }} /></div></section><section style={card}><h2 style={{ marginTop: 0 }}>سجل الورد الأخير</h2>{[['البقرة ١–٥','حفظ جديد','جيد جدًا'],['الفاتحة كاملة','تصحيح تلاوة','ممتاز'],['الملك ١–١٥','مراجعة','ممتاز']].map(([a,b,c]) => <p key={a} style={{ borderTop: `1px solid ${C.border}`, paddingTop: 10 }}>{a} · {b}<strong style={{ float: 'left', color: C.interactive }}>{c}</strong></p>)}<a href="?wird-record" style={{ color: C.interactive, fontWeight: 700 }}>فتح سجل الورد الكامل ←</a></section></div>;
  const renderReviews = () => <section style={card}><h2 style={{ marginTop: 0 }}>تقييمات الطلاب</h2>{teacher.reviews ? <><strong style={{ fontSize: 34 }}>★ {teacher.rating}</strong><p style={{ color: C.muted }}>{teacher.reviews} تقييمًا</p>{['شرح واضح ومتابعة ممتازة.','ملتزم بالمواعيد ويهتم بتصحيح التلاوة.','أسلوب هادئ ومناسب للمستوى.'].map((x,i) => <p key={i} style={{ borderTop: `1px solid ${C.border}`, paddingTop: 12 }}>★★★★★<br/>{x}</p>)}</> : <p style={{ color: C.muted }}>لا توجد تقييمات بعد. ستظهر هنا بعد اعتمادها من الإدارة.</p>}</section>;
  const renderChat = () => <section style={card}><h2 style={{ marginTop: 0 }}>المحادثات</h2><div aria-live="polite">{messages[role].map((m,i) => <p key={i} style={{ background: C.canvas, padding: 12, borderRadius: 12, maxWidth: '85%' }}>{m}</p>)}</div><form onSubmit={(e) => { e.preventDefault(); if (!message.trim()) return; setMessages((old) => ({ ...old, [role]: [...old[role], message.trim()] })); setMessage(''); }} style={{ display: 'flex', gap: 8, marginTop: 14 }}><input value={message} onChange={(e) => setMessage(e.target.value)} placeholder="اكتب رسالة..." aria-label="نص الرسالة" style={{ flex: 1, minWidth: 0, height: 44, borderRadius: 10, border: `1px solid ${C.border}`, padding: '0 12px', fontFamily: 'inherit' }}/><button type="submit" style={{ ...button, background: C.interactive, color: '#fff' }}>إرسال</button></form><small style={{ color: C.muted }}>محادثة تجريبية محلية؛ متابعة الإدارة الفعلية تحتاج ربط الباك إند.</small></section>;

  const content = tab === 'التعريفية' ? renderIntro() : tab === 'لوحة الإدارة' ? renderOverview() : tab === 'التقويم' ? renderCalendar() : tab === 'التقدم والورد' ? renderProgress() : tab === 'الطلاب والحصص' ? renderStudents() : tab === 'التقييمات' ? renderReviews() : renderChat();

  return (
    <main dir="rtl" style={{ minHeight: '100dvh', background: C.canvas, color: C.text, fontFamily: tokens.font.ui, paddingBottom: 90, overflowX: 'hidden' }}>
      <Shell />
      <div style={{ height: 64 }} />
      <div style={{ height: 220, background: `linear-gradient(110deg, rgba(16,47,42,.12), rgba(16,47,42,.02)), url('/cover.jpg') center/cover` }} />
      <section style={{ maxWidth: 1000, margin: '-66px auto 0', padding: '0 16px', position: 'relative' }}>
        <div style={{ ...card, padding: 18 }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap' }}><img src="/profile.jpg" alt={role === 'student' ? 'صورة الطالب' : `صورة ${teacher.name}`} style={{ width: 116, height: 116, borderRadius: '50%', objectFit: 'cover', border: '5px solid #fff', marginTop: -68, background: '#fff' }}/><div style={{ flex: '1 1 230px' }}><h1 style={{ fontSize: 26, margin: '0 0 4px' }}>{role === 'student' ? 'عبدالرحمن أحمد' : teacher.name}</h1><strong style={{ color: C.interactive, fontSize: 14 }}>{role === 'student' ? 'طالب في وِرد أكاديمي' : teacher.role}</strong><p style={{ margin: '6px 0 0', color: C.muted, fontSize: 14, lineHeight: 1.7 }}>{role === 'student' ? 'رحلة تعلم القرآن والحفظ والمراجعة خطوة بخطوة.' : teacher.bio}</p></div><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button style={{ ...button, background: C.interactive, color: '#fff' }} onClick={() => switchRole(role === 'student' ? 'teacher' : 'student')}>عرض {role === 'student' ? 'المعلم' : 'الطالب'}</button>{role === 'teacher' && <a href="?booking" style={{ ...button, display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>حجز / تحديد مستوى</a>}</div></div>
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', marginTop: 16, color: C.muted, fontSize: 13 }}><span>⌖ {role === 'student' ? 'مصر' : teacher.country}</span><span>◉ {role === 'student' ? 'العربية' : teacher.language}</span>{role === 'teacher' && <span>★ {teacher.reviews ? `${teacher.rating} · ${teacher.reviews} تقييم` : 'لا توجد تقييمات'}</span>}</div>
        </div>
        <div role="tablist" aria-label="أقسام الملف الشخصي" style={{ position: 'sticky', top: 64, zIndex: 10, display: 'flex', gap: 4, background: C.surface, borderBottom: `1px solid ${C.border}`, overflowX: 'auto', marginTop: 12, padding: '4px 6px', boxShadow: '0 2px 8px rgba(16,47,42,.04)' }} onKeyDown={(e) => { if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return; e.preventDefault(); const i = tabsForRole.indexOf(tab); const next = e.key === 'Home' ? 0 : e.key === 'End' ? tabsForRole.length - 1 : (i + (e.key === 'ArrowLeft' ? 1 : -1) + tabsForRole.length) % tabsForRole.length; setTab(tabsForRole[next]); (e.currentTarget.querySelectorAll('[role="tab"]')[next] as HTMLButtonElement | undefined)?.focus(); }}>
          {tabsForRole.map((t) => <button key={t} id={`profile-tab-${role}-${tabsForRole.indexOf(t)}`} role="tab" aria-selected={tab === t} aria-controls={`profile-panel-${role}`} tabIndex={tab === t ? 0 : -1} onClick={() => setTab(t)} style={{ flex: '0 0 auto', minWidth: 96, minHeight: 48, border: 0, borderBottom: tab === t ? `3px solid ${C.interactive}` : '3px solid transparent', background: 'transparent', color: tab === t ? C.interactive : C.muted, fontFamily: 'inherit', fontWeight: tab === t ? 700 : 500, cursor: 'pointer', whiteSpace: 'nowrap' }}>{t}</button>)}
        </div>
        <div id={`profile-panel-${role}`} role="tabpanel" aria-labelledby={`profile-tab-${role}-${tabsForRole.indexOf(tab)}`} tabIndex={0} style={{ marginTop: 16, paddingBottom: 28 }}>{content}</div>
      </section>
      {selectedSession && <div role="dialog" aria-modal="true" aria-label="تفاصيل الحصة" onClick={() => setSelectedSession(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(16,47,42,.45)', zIndex: 50, display: 'grid', placeItems: 'center', padding: 16 }}><section onClick={(e) => e.stopPropagation()} style={{ ...card, width: '100%', maxWidth: 440 }}><div style={{ display: 'flex', justifyContent: 'space-between' }}><h2 style={{ marginTop: 0 }}>تفاصيل الحصة</h2><button style={button} onClick={() => setSelectedSession(null)}>إغلاق</button></div><strong>{selectedSession.title}</strong><p style={{ color: C.muted }}>{fmtDate(selectedSession.date)} · {selectedSession.date.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</p><p>{role === 'student' ? `المعلم: ${selectedSession.teacher}` : `الطالب: ${selectedSession.student}`}</p><p style={{ color: C.muted }}>{selectedSession.meeting}</p><button style={{ ...button, background: C.interactive, color: '#fff' }} onClick={() => setSelectedSession(null)}>حسنًا</button></section></div>}
      <style>{`@media(max-width:600px){.profile-hide-mobile{display:none}}`}</style>
    </main>
  );
}
