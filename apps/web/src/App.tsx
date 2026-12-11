import { useMemo, useState } from 'react';
import { tokens } from './tokens';
import { halaqat, kpis, students, teachers } from './data/demo';
import Gallery from './screens/Gallery';
import Admin from './admin/Admin';
import Login from './screens/Login';
import Profiles from './screens/Profiles';
import Demo from './screens/Demo';
import AdminTeachers from './screens/AdminTeachers';
import Shell from './screens/Shell';
import Booking from './screens/Booking';
import WirdRecord from './screens/WirdRecord';
import SessionRoom from './screens/SessionRoom';
import Home from './screens/Home';
import Landing from './screens/Landing';
import Guardian from './screens/Guardian';
import Wallet from './screens/Wallet';
import Account from './screens/Account';
import Secondary from './screens/Secondary';
import Tasks, { TASK_PAGES } from './screens/Tasks';

type Screen = 'dashboard' | 'today' | 'students' | 'teachers' | 'recitation' | 'progress' | 'guardian' | 'finance';
const NAV: { id: Screen; label: string }[] = [
  { id: 'dashboard', label: 'لوحة التحكم' },
  { id: 'today', label: 'حلقات اليوم' },
  { id: 'students', label: 'الطلاب' },
  { id: 'teachers', label: 'المحفّظون' },
  { id: 'recitation', label: 'التسميع' },
  { id: 'progress', label: 'التقدم' },
  { id: 'guardian', label: 'بوابة ولي الأمر' },
  { id: 'finance', label: 'الاشتراكات' },
];

const card: React.CSSProperties = { background: '#fff', borderRadius: tokens.radius.card, padding: tokens.spacing.md, marginTop: tokens.spacing.md, boxShadow: '0 4px 20px rgba(16,47,42,.08)' };
const muted: React.CSSProperties = { color: tokens.color.interactive, fontSize: 14 };

export default function App() {
  const params = new URLSearchParams(location.search);
  if (params.has('figma')) return <Gallery />;
  if (params.has('login')) return <Login />;
  if (params.has('profiles')) return <Profiles />;
  if (params.has('demo')) return <Demo />;
  if (params.has('admin-teachers')) return <AdminTeachers />;
  if (params.has('shell')) return <Shell />;
  const taskPage = Object.keys(TASK_PAGES).find((k) => params.has(k));
  if (taskPage) return <Tasks page={taskPage} />;
  if (params.has('account')) return <Account />;
  if (params.has('notifications')) return <Secondary page="notifications" />;
  if (params.has('settings')) return <Secondary page="settings" />;
  if (params.has('help')) return <Secondary page="help" />;
  if (params.has('booking')) return <Booking />;
  if (params.has('wird-record')) return <WirdRecord />;
  if (params.has('session')) return <SessionRoom />;
  if (params.has('admin')) return localStorage.getItem('wird-role') === 'أدمن' ? <Admin /> : <Login />;
  if (params.has('wallet')) return <Wallet />;
  if (params.has('guardian')) return <Guardian />;
  if (params.has('student-home')) return <Home />;
  if (!params.has('app')) return <Landing />;
  const [screen, setScreen] = useState<Screen>('dashboard');
  const [tenant, setTenant] = useState('أكاديمية أ');
  const [query, setQuery] = useState('');
  const [recStudent, setRecStudent] = useState(students[0].id);
  const [grade, setGrade] = useState('ممتاز');
  const [saved, setSaved] = useState<string[]>([]);
  const [present, setPresent] = useState<Set<string>>(new Set());
  const filtered = useMemo(() => students.filter((s) => s.name.includes(query) || s.halaqa.includes(query)), [query]);

  return (
    <main style={{ minHeight: '100dvh', background: tokens.color.canvas, color: tokens.color.primary, fontFamily: tokens.font.ui }}>
      <header style={{ background: tokens.color.primary, color: tokens.color.ivory, padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <span style={{ fontSize: 30, fontWeight: 800 }}>وِرد</span>
          <span style={{ color: tokens.color.gold, marginInlineStart: 10, fontSize: 14 }}>أكاديمية تحفيظ قرآن</span>
        </div>
        <label style={{ fontSize: 14 }}>
          العضوية{' '}
          <select value={tenant} onChange={(e) => setTenant(e.target.value)} aria-label="مبدّل العضويات"
            style={{ padding: '8px 12px', borderRadius: 10, border: 0, fontSize: 15 }}>
            <option>أكاديمية أ</option>
            <option>أكاديمية ب</option>
          </select>
        </label>
      </header>

      <nav aria-label="شاشات الأكاديمية" style={{ display: 'flex', gap: 8, overflowX: 'auto', padding: '12px 16px 0', maxWidth: 980, margin: '0 auto' }}>
        {NAV.map((n) => (
          <button key={n.id} onClick={() => setScreen(n.id)} aria-pressed={screen === n.id}
            style={{ whiteSpace: 'nowrap', padding: '10px 16px', borderRadius: 999, border: 0, cursor: 'pointer', fontSize: 15, background: screen === n.id ? tokens.color.interactive : '#fff', color: screen === n.id ? '#fff' : tokens.color.primary }}>
            {n.label}
          </button>
        ))}
      </nav>

      <div style={{ maxWidth: 980, margin: '0 auto', padding: '0 16px 24px' }}>
        {screen === 'dashboard' && (
          <>
            <section style={{ marginTop: 16, borderRadius: 24, padding: '28px 24px', color: tokens.color.primary,
              background: '#fff', border: '1px solid #eee5cf', boxShadow: '0 8px 30px rgba(16,47,42,.06)' }}>
              <div style={{ color: tokens.color.gold, fontSize: 14, fontWeight: 700 }}>السبت · أكاديمية أ · فرع رئيسي</div>
              <h1 style={{ margin: '8px 0 4px', fontSize: 40, lineHeight: 1.25, fontWeight: 800 }}>حلقات اليوم ٤:٣٠ م</h1>
              <p style={{ margin: 0, color: tokens.color.interactive, fontSize: 16 }}>٣ حلقات · ٣٠ طالبًا · مسودة تسميع واحدة بانتظار المزامنة</p>
              <div aria-label="تقدم حلقات اليوم" style={{ marginTop: 20, height: 10, background: '#f0ead8', borderRadius: 999 }}>
                <div style={{ width: '25%', height: '100%', background: tokens.color.interactive, borderRadius: 999 }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 14, color: tokens.color.interactive }}>
                <span>تقدم الحلقة</span><strong>٢٥٪ · سمّع ٢ من ٨</strong>
              </div>
              <button onClick={() => setScreen('today')} style={{ marginTop: 18, padding: '13px 26px', border: 0, borderRadius: 999, background: tokens.color.interactive, color: '#fff', fontSize: 16, fontWeight: 800, cursor: 'pointer' }}>افتح حلقات اليوم</button>
            </section>
            <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 12 }}>
              {kpis.map((k) => (
                <div key={k.label} style={{ ...card, borderTop: `4px solid ${tokens.color.gold}` }}>
                  <div style={muted}>{k.label}</div>
                  <div style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.2 }}>{k.value}</div>
                  <div style={{ color: tokens.color.gold, fontSize: 13, fontWeight: 700 }}>{k.hint}</div>
                </div>
              ))}
            </section>
            <section style={card}>
              <h2 style={{ marginTop: 0, fontSize: 22 }}>يحتاج متابعة اليوم</h2>
              {students.filter((st) => st.status === 'متابعة' || st.attendance < 85).map((st) => (
                <div key={st.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f0ead8' }}>
                  <div><strong style={{ fontSize: 17 }}>{st.name}</strong><div style={muted}>{st.halaqa} · خطة {st.plan}</div></div>
                  <span style={{ background: '#fdecea', color: '#b3261e', borderRadius: 999, padding: '5px 12px', fontSize: 13, fontWeight: 700 }}>حضور {st.attendance}٪</span>
                </div>
              ))}
            </section>
          </>
        )}

        {screen === 'today' && (
          <section style={card}>
            <h2 style={{ marginTop: 0 }}>حلقات اليوم — {tenant}</h2>
            {halaqat.map((h) => (
              <article key={h.id} style={{ borderBottom: '1px solid #f0ead8', padding: '14px 0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: 18 }}>{h.name}</strong>
                  <span style={{ color: tokens.color.gold, fontWeight: 700 }}>{h.time} · {h.room}</span>
                </div>
                <div style={muted}>{h.teacher} · {h.surah} · {h.students} طالبًا</div>
                <div style={{ marginTop: 8, height: 10, background: '#e9e2cf', borderRadius: 999 }}>
                  <div style={{ width: `${(h.attendanceDone / h.students) * 100}%`, height: '100%', background: tokens.color.interactive, borderRadius: 999 }} />
                </div>
                <small style={muted}>حضور مسجل {h.attendanceDone} من {h.students}</small>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                  {students.filter((st) => st.halaqa === h.name).map((st) => (
                    <button key={st.id} aria-pressed={present.has(st.id)}
                      onClick={() => setPresent((prev) => { const n = new Set(prev); if (n.has(st.id)) n.delete(st.id); else n.add(st.id); return n; })}
                      style={{ padding: '8px 14px', borderRadius: 999, cursor: 'pointer', fontSize: 14,
                        border: `1px solid ${tokens.color.interactive}`,
                        background: present.has(st.id) ? tokens.color.interactive : '#fff',
                        color: present.has(st.id) ? '#fff' : tokens.color.primary }}>
                      {present.has(st.id) ? '✓ ' : ''}{st.name}
                    </button>
                  ))}
                </div>
              </article>
            ))}
          </section>
        )}

        {screen === 'students' && (
          <section style={card}>
            <h2 style={{ marginTop: 0 }}>الطلاب</h2>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث بالاسم أو الحلقة" aria-label="بحث الطلاب"
              style={{ width: '100%', padding: 12, borderRadius: 10, border: '1px solid #ddd2b8', fontSize: 16, boxSizing: 'border-box' }} />
            {filtered.map((s) => (
              <article key={s.id} style={{ borderBottom: '1px solid #f0ead8', padding: '12px 0' }}>
                <strong>{s.name}</strong> <span style={{ color: s.status === 'نشط' ? tokens.color.interactive : '#b3261e', fontSize: 13 }}>{s.status}</span>
                <div style={muted}>{s.halaqa} · خطة {s.plan} · حضور {s.attendance}٪</div>
                <div style={{ marginTop: 6, height: 8, background: '#e9e2cf', borderRadius: 999 }}>
                  <div style={{ width: `${s.progress}%`, height: '100%', background: tokens.color.gold, borderRadius: 999 }} />
                </div>
              </article>
            ))}
            {filtered.length === 0 && <p style={muted}>لا نتائج مطابقة — جرّب اسمًا آخر.</p>}
          </section>
        )}

        {screen === 'teachers' && (
          <section style={card}>
            <h2 style={{ marginTop: 0 }}>المحفّظون</h2>
            {teachers.map((t) => (
              <article key={t.id} style={{ borderBottom: '1px solid #f0ead8', padding: '12px 0' }}>
                <strong style={{ fontSize: 17 }}>{t.name}</strong>
                <div style={muted}>{t.halaqat} حلقات · {t.students} طالبًا · {t.todaySessions} حصة اليوم</div>
              </article>
            ))}
          </section>
        )}

        {screen === 'recitation' && (
          <section style={card}>
            <h2 style={{ marginTop: 0 }}>تسجيل تسميع</h2>
            <label style={muted}>الطالب</label>
            <select value={recStudent} onChange={(e) => setRecStudent(e.target.value)} aria-label="طالب التسميع"
              style={{ display: 'block', width: '100%', padding: 12, margin: '6px 0 14px', borderRadius: 10, fontSize: 16 }}>
              {students.map((s) => <option key={s.id} value={s.id}>{s.name} — {s.plan}</option>)}
            </select>
            <label style={muted}>التقييم</label>
            <div style={{ display: 'flex', gap: 8, margin: '6px 0 14px', flexWrap: 'wrap' }}>
              {['ممتاز', 'جيد جدًا', 'جيد', 'يحتاج إعادة'].map((g) => (
                <button key={g} onClick={() => setGrade(g)} aria-pressed={grade === g}
                  style={{ padding: '10px 16px', borderRadius: 999, border: 0, cursor: 'pointer', fontSize: 15, background: grade === g ? tokens.color.gold : '#f0ead8', color: tokens.color.primary }}>{g}</button>
              ))}
            </div>
            <button onClick={() => setSaved([`${students.find((s) => s.id === recStudent)?.name}: ${grade}`, ...saved])}
              style={{ width: '100%', padding: 14, border: 0, borderRadius: tokens.radius.button, background: tokens.color.interactive, color: '#fff', fontSize: 17, cursor: 'pointer' }}>
              اعتماد التسميع
            </button>
            {saved.map((r, i) => <p key={i} style={{ margin: '10px 0 0' }}>✓ {r}</p>)}
          </section>
        )}

        {screen === 'progress' && (
          <section style={card}>
            <h2 style={{ marginTop: 0 }}>خريطة تقدم الحفظ</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10,1fr)', gap: 5 }} aria-label="خريطة أجزاء القرآن">
              {Array.from({ length: 30 }, (_, i) => (
                <span key={i} title={`الجزء ${i + 1}`} style={{ aspectRatio: '1', borderRadius: 6, background: i < 9 ? tokens.color.interactive : i < 12 ? tokens.color.gold : '#e9e2cf', display: 'grid', placeItems: 'center', color: '#fff', fontSize: 11 }}>{i + 1}</span>
              ))}
            </div>
            <p style={muted}>٩ أجزاء متقنة · ٣ جارية · الباقي لم يبدأ — متوسط الأكاديمية</p>
            {students.map((s) => (
              <div key={s.id} style={{ margin: '10px 0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><strong>{s.name}</strong><span>{s.progress}٪ · حضور {s.attendance}٪</span></div>
                <div style={{ height: 8, background: '#e9e2cf', borderRadius: 999, marginTop: 4 }}>
                  <div style={{ width: `${s.progress}%`, height: '100%', background: tokens.color.gold, borderRadius: 999 }} />
                </div>
                <small style={muted}>الخطة {s.plan}</small>
              </div>
            ))}
          </section>
        )}

        {screen === 'guardian' && (
          <section style={card}>
            <h2 style={{ marginTop: 0 }}>أهلًا بك — متابعة يوسف أحمد</h2>
            <p><strong>تقرير اليوم:</strong> حضر حلقة الفجر وسمّع الملك ١-١٥ بتقدير ممتاز.</p>
            <p><strong>ورد الغد:</strong> حفظ جديد الملك ١٦-٢٠ · مراجعة قريبة الملك ١-١٥.</p>
            <p><strong>تقدم الحفظ:</strong> أتم ٩ أجزاء من ٣٠ — على المسار.</p>
            <p><strong>اشتراك ديسمبر:</strong> ٣٠٠ ج.م مستحق ١٥ ديسمبر — بانتظار الدفع.</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button style={{ padding: '12px 20px', border: 0, borderRadius: tokens.radius.button, background: tokens.color.interactive, color: '#fff', fontSize: 15, cursor: 'pointer' }}>رفع إثبات دفع</button>
              <button style={{ padding: '12px 20px', borderRadius: tokens.radius.button, background: '#fff', color: tokens.color.primary, border: `1px solid ${tokens.color.interactive}`, fontSize: 15, cursor: 'pointer' }}>إرسال ملاحظة للمحفّظ</button>
            </div>
            <p style={muted}>أبنائي: يوسف (أكاديمية أ) · مريم (أكاديمية ب) — كل ابن بسجله المستقل.</p>
          </section>
        )}

        {screen === 'finance' && (
          <section style={card}>
            <h2 style={{ marginTop: 0 }}>الاشتراكات والفواتير — ديسمبر</h2>
            <p style={muted}>٦١ فاتورة مدفوعة · ٥ بانتظار الدفع · إجمالي ١٨٬٣٠٠ ج.م</p>
            {students.map((st, i) => (
              <div key={st.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f0ead8' }}>
                <div><strong>{st.name}</strong><div style={muted}>{st.halaqa} · اشتراك شهري</div></div>
                <div style={{ textAlign: 'left' }}>
                  <strong>٣٠٠ ج.م</strong>
                  <div style={{ fontSize: 13, fontWeight: 700, color: i % 3 === 2 ? '#b3261e' : tokens.color.interactive }}>
                    {i % 3 === 2 ? 'متأخرة — تذكير واتساب' : 'مدفوعة'}
                  </div>
                </div>
              </div>
            ))}
            <button style={{ marginTop: 16, padding: '12px 22px', border: 0, borderRadius: tokens.radius.button, background: tokens.color.interactive, color: '#fff', fontSize: 15, cursor: 'pointer' }}>إصدار فواتير الشهر</button>
          </section>
        )}

        <footer style={{ textAlign: 'center', fontSize: 12, color: tokens.color.interactive, marginTop: 20 }}>
          وِرد · الإصدار {__APP_VERSION__} · بُني {__BUILD_TIME__} · بيانات تجريبية لحين اعتماد السكيما
        </footer>
      </div>
    </main>
  );
}
