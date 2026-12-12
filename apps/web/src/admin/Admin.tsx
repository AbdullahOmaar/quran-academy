import { useEffect, useMemo, useState } from 'react';
import { tokens } from '../tokens';
import { ADMIN_KPIS, ADMIN_SECTIONS, type AdminSectionId } from './data';
import { fetchAdminSection, type AdminRow } from './service';
import { getAppContext, type AppContext } from '../data/learning';
import MediaReview from './MediaReview';
import { PackagesPayment, TeacherDues, Safeguarding, ReportsPanel, BalancePanel, CertificatesPanel, SupervisionPanel } from './OpsPanels';

// Werd admin — Gee design literally (owner order 2026-12-10 21:26:
// source is Gee, all his designs approved, change nothing, Gee completes
// what is missing). Gee detailed spec 21:05: Calm Premium Islamic SaaS,
// sidebar right 248 collapsible to 76 in brand950 #102F2A, topbar 72,
// canvas #F7F8F6, border #E4EAE5, IBM Plex Sans Arabic, cards radius 16,
// buttons radius 10, fields 44, gold for achievement only, real tables
// on web; mobile header 56 + bottom nav 68 + bottom sheet, no shrunk web.
const C = tokens.color;
const hairline = `1px solid ${C.border}`;
const card: React.CSSProperties = { background: C.surface, border: hairline, borderRadius: 16, padding: 20, boxShadow: '0 1px 2px rgba(16,47,42,.04)' };
const muted: React.CSSProperties = { color: C.muted, fontSize: 13 };
const btn: React.CSSProperties = { height: 44, padding: '0 18px', borderRadius: 10, fontSize: 15, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' };
const toneStyle: Record<string, React.CSSProperties> = {
  ok: { background: '#e9f4ee', color: C.success },
  warn: { background: '#faf1e2', color: C.warning },
  bad: { background: '#faeaea', color: C.danger },
  info: { background: '#eef2ef', color: C.interactive },
};
const badge = (tone: string): React.CSSProperties => ({ ...toneStyle[tone], borderRadius: 6, padding: '3px 10px', fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' });
const BOTTOM: AdminSectionId[] = ['overview', 'halaqat', 'students', 'finance'];

export default function Admin() {
  const [section, setSection] = useState<AdminSectionId>(() => { const q = new URLSearchParams(location.search).get('section'); return ADMIN_SECTIONS.some((x) => x.id === q) ? (q as AdminSectionId) : 'overview'; });
  const [academy, setAcademy] = useState('أكاديمية أ');
  const [query, setQuery] = useState('');
  const [added, setAdded] = useState<Record<string, string[]>>({});
  const [draft, setDraft] = useState('');
  const [notice, setNotice] = useState('');
  const [collapsed, setCollapsed] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [liveRows, setLiveRows] = useState<AdminRow[] | null>(null);
  const [conn, setConn] = useState('بيانات تجريبية');
  const [context,setContext] = useState<AppContext|null>(null);
  const [authLoading,setAuthLoading] = useState(true);
  const [authError,setAuthError] = useState('');
  useEffect(() => { let alive=true; getAppContext().then(value=>{if(alive)setContext(value);}).catch(e=>{if(alive)setAuthError((e as Error).message);}).finally(()=>{if(alive)setAuthLoading(false);}); return()=>{alive=false;}; },[]);
  useEffect(() => {
    if (!context) return;
    let alive = true;
    setLiveRows(null); setConn('جارٍ تحميل البيانات…');
    const access = sessionStorage.getItem('wird-token') || localStorage.getItem('werd_access_token');
    fetchAdminSection(section, access, fetch, context.tenantId).then((r) => {
      if (!alive) return;
      if (r.state === 'live') { setLiveRows(r.rows); setConn('متصل بقاعدة البيانات'); }
      else { setLiveRows(null); setConn(r.reason); }
    });
    return () => { alive = false; };
  }, [section, context?.tenantId]);
  const current = ADMIN_SECTIONS.find((s) => s.id === section)!;
  const rows = useMemo(() => {
    const extra = (added[section] ?? []).map((name) => ({ name, detail: 'أُضيف الآن — بانتظار الحفظ في قاعدة البيانات', status: 'جديد', tone: 'info' as const }));
    return [...extra, ...(liveRows ?? current.rows)].filter((r) => r.name.includes(query) || r.detail.includes(query));
  }, [added, section, current, query, liveRows]);
  const go = (id: AdminSectionId) => { setSection(id); setQuery(''); setDraft(''); setNotice(''); setSheet(false); const params=new URLSearchParams(window.location.search);params.set('admin','');params.set('section',id);window.history.replaceState({},'',`${window.location.pathname}?${params.toString()}`); };

  if(authLoading)return <main dir="rtl" style={{minHeight:'100dvh',background:C.canvas,padding:32,fontFamily:tokens.font.ui}}><p role="status">جارٍ التحقق من صلاحيات الإدارة…</p></main>;
  if(authError||!context)return <main dir="rtl" style={{minHeight:'100dvh',background:C.canvas,padding:32,fontFamily:tokens.font.ui}}><section style={{...card,maxWidth:560,margin:'40px auto'}}><h1>تعذر فتح لوحة الإدارة</h1><p role="alert" style={{color:C.danger}}>{authError||'يلزم تسجيل الدخول.'}</p><a href="?login" style={{color:C.interactive}}>تسجيل الدخول</a></section></main>;
  if(!['owner','admin'].includes(context.role))return <main dir="rtl" style={{minHeight:'100dvh',background:C.canvas,padding:32,fontFamily:tokens.font.ui}}><section style={{...card,maxWidth:560,margin:'40px auto'}}><h1>غير مصرح</h1><p>لوحة الإدارة متاحة للمالك والأدمن فقط.</p><a href="?account" style={{color:C.interactive}}>العودة إلى الحساب</a></section></main>;
  return (
    <main dir="rtl" style={{ minHeight: '100dvh', background: C.canvas, color: C.text, fontFamily: tokens.font.ui, display: 'flex' }}>
      <aside className="admin-sidebar" aria-label="أقسام لوحة الأدمن"
        style={{ width: collapsed ? 76 : 248, flexShrink: 0, background: C.primary, color: '#fff', position: 'sticky', top: 0, height: '100dvh', overflowY: 'auto', padding: '20px 12px', boxSizing: 'border-box', transition: 'width 200ms ease-out' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, padding: '0 10px 18px' }}>
          <span style={{ fontSize: 26, fontWeight: 700 }}>وِرد</span>
          {!collapsed && <span style={{ fontSize: 13, color: '#b9cdc4' }}>لوحة الأدمن</span>}
        </div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {ADMIN_SECTIONS.map((s) => (
            <button key={s.id} onClick={() => go(s.id)} aria-pressed={section === s.id} title={s.label}
              style={{ display: 'flex', gap: 10, alignItems: 'center', textAlign: 'right', minHeight: 44, padding: '10px 12px', borderRadius: 10, border: 0, cursor: 'pointer', fontSize: 15, fontFamily: 'inherit',
                background: section === s.id ? C.interactive : 'transparent', color: section === s.id ? '#fff' : '#cfe0d8', fontWeight: section === s.id ? 600 : 400 }}>
              <span aria-hidden style={{ width: 20, textAlign: 'center', flexShrink: 0 }}>{s.icon}</span>
              {!collapsed && s.label}
            </button>
          ))}
        </nav>
        <button onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? 'توسيع القائمة' : 'طي القائمة'}
          style={{ marginTop: 16, width: '100%', minHeight: 44, borderRadius: 10, border: '1px solid rgba(255,255,255,.18)', background: 'transparent', color: '#cfe0d8', cursor: 'pointer', fontFamily: 'inherit', fontSize: 14 }}>
          {collapsed ? '»' : 'طي القائمة'}
        </button>
      </aside>

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <header className="admin-topbar" style={{ height: 72, background: C.surface, borderBottom: hairline, padding: '0 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, position: 'sticky', top: 0, zIndex: 5, boxSizing: 'border-box' }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>{current.label}</h2>
          <label style={{ fontSize: 14, color: C.muted }}>
            الأكاديمية{' '}
            <select value={academy} onChange={(e) => setAcademy(e.target.value)} aria-label="مبدّل الأكاديميات"
              style={{ height: 44, padding: '0 12px', borderRadius: 10, border: hairline, fontSize: 15, background: C.surface, color: C.text, fontFamily: 'inherit' }}>
              <option>أكاديمية أ</option><option>أكاديمية ب</option><option>كل الأكاديميات</option>
            </select>
          </label>
          <a href="?admin&section=users" style={{height:44,display:'inline-flex',alignItems:'center',padding:'0 14px',borderRadius:10,border:hairline,background:C.surface,color:C.text,textDecoration:'none',fontWeight:600,whiteSpace:'nowrap'}}>قائمة المستخدمين</a>
          <a href="?admin-operations" style={{height:44,display:'inline-flex',alignItems:'center',padding:'0 14px',borderRadius:10,background:C.interactive,color:'#fff',textDecoration:'none',fontWeight:600,whiteSpace:'nowrap'}}>إضافة مستخدم / حصة</a>
</header>

        <div className="admin-content" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 1240, width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
          {section === 'overview' ? (
            <>
              <section style={card}>
                <div style={muted}>الخميس · {academy} · الفرع الرئيسي</div>
                <h1 style={{ margin: '8px 0 4px', fontSize: 30, lineHeight: 1.3, fontWeight: 600 }}>أهلًا بودي — حلقات اليوم <span style={{ whiteSpace: 'nowrap' }}>٤:٣٠ م</span></h1>
                <p style={{ margin: 0, color: C.muted, fontSize: 15 }}>٣ حلقات · ٣٠ طالبًا · مسودة تسميع واحدة بانتظار المزامنة · ٥ متأخرات اشتراك</p>
                <div aria-label="تقدم حلقات اليوم" style={{ marginTop: 20, height: 8, background: '#e9edea', borderRadius: 999, position: 'relative', overflow: 'hidden' }}>
                  <div style={{ width: '25%', height: '100%', background: C.interactive, borderRadius: 999, position: 'absolute', insetInlineStart: 0, top: 0 }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 13, color: C.muted }}>
                  <span>تقدم حلقة الفجر</span><strong style={{ color: C.text }}>٢٥٪ · سمّع ٢ من ٨</strong>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 18 }}>
                  <button onClick={() => go('halaqat')} style={{ ...btn, border: 0, background: C.interactive, color: '#fff' }}>حلقات اليوم</button>
                  <button onClick={() => go('live')} style={{ ...btn, background: C.surface, color: C.text, border: hairline }}>إشراف الحصة الحية</button>
                  <button onClick={() => go('finance')} style={{ ...btn, background: C.surface, color: C.text, border: hairline }}>المتأخرات (٥)</button>
                </div>
              </section>

              <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 16 }}>
                {ADMIN_KPIS.map((k) => (
                  <div key={k.label} style={card}>
                    <div style={muted}>{k.label}</div>
                    <div style={{ fontSize: 30, fontWeight: 600, lineHeight: 1.3 }}>{k.value}</div>
                    <div style={{ color: C.muted, fontSize: 13 }}>{k.hint}</div>
                  </div>
                ))}
              </section>

              <section style={card}>
                <h2 style={{ marginTop: 0, fontSize: 19, fontWeight: 600 }}>يحتاج انتباهك اليوم</h2>
                {[
                  ['عمر سامي — حضور ٧١٪', 'حلقة الفجر · يحتاج متابعة مع ولي الأمر', 'bad', 'يحتاج متابعة', 'students'],
                  ['٥ أسر متأخرة في اشتراك ديسمبر', 'آخر تذكير واتساب أمس', 'warn', 'تذكير', 'finance'],
                  ['حلقة النور مكتملة العدد ١٢/١٢', 'طالبان على قائمة الانتظار', 'info', 'السعة', 'halaqat'],
                  ['٣ إثباتات دفع بانتظار التأكيد', '٩٠٠ ج.م · رفعها أولياء أمور اليوم', 'warn', 'مراجعة', 'finance'],
                ].map(([t, d, tone, b, target]) => (
                  <button key={t} onClick={() => go(target as AdminSectionId)}
                    style={{ display: 'flex', width: '100%', minHeight: 44, justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '12px 0', border: 0, borderBottom: `1px solid ${C.border}`, background: 'transparent', cursor: 'pointer', textAlign: 'right', color: C.text, fontFamily: 'inherit' }}>
                    <span><strong style={{ fontSize: 15, fontWeight: 600 }}>{t}</strong><span style={{ display: 'block', ...muted }}>{d}</span></span>
                    <span style={badge(tone)}>{b}</span>
                  </button>
                ))}
              </section>

              <section style={card}>
                <h2 style={{ marginTop: 0, fontSize: 19, fontWeight: 600 }}>حلقات اليوم</h2>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
                  <thead><tr style={{ color: C.muted, fontSize: 13, textAlign: 'right' }}>
                    <th style={{ padding: '8px 0', fontWeight: 500 }}>الحلقة</th><th style={{ fontWeight: 500 }}>المحفّظ والموعد</th><th style={{ fontWeight: 500 }}>الحالة</th>
                  </tr></thead>
                  <tbody>
                    {ADMIN_SECTIONS.find((s) => s.id === 'halaqat')!.rows.map((r) => (
                      <tr key={r.name} style={{ borderTop: `1px solid ${C.border}` }}>
                        <td style={{ padding: '12px 0', fontWeight: 600 }}>{r.name}</td>
                        <td style={{ color: C.muted }}>{r.detail}</td>
                        <td><span style={badge(r.tone)}>{r.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </>
          ) : (
            <>
            {section === 'teachers' && <MediaReview />}
            {section === 'finance' && <><PackagesPayment /><BalancePanel /><TeacherDues /></>}
            {section === 'live' && <><SupervisionPanel /><Safeguarding /></>}
            {section === 'reports' && <><ReportsPanel /><CertificatesPanel /></>}
            <section style={card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <h1 style={{ margin: 0, fontSize: 28, fontWeight: 600 }}>{current.label}</h1>
                  <p style={{ margin: '4px 0 0', ...muted }}>{current.hint} · {academy}</p>
                </div>
                <span style={badge('info')}>{rows.length} بند</span>
              </div>
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`ابحث في ${current.label}`} aria-label={`بحث ${current.label}`}
                style={{ width: '100%', height: 44, padding: '0 14px', marginTop: 16, borderRadius: 10, border: hairline, fontSize: 15, boxSizing: 'border-box', background: C.surface, fontFamily: 'inherit' }} />
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15, minWidth: 520 }}>
                  <thead><tr style={{ color: C.muted, fontSize: 13, textAlign: 'right' }}>
                    {current.columns.map((c) => <th key={c} style={{ padding: '14px 0 8px', fontWeight: 500 }}>{c}</th>)}
                  </tr></thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.name} style={{ borderTop: `1px solid ${C.border}` }}>
                        <td style={{ padding: '13px 0', fontWeight: 600 }}>{r.name}</td>
                        <td style={{ color: C.muted }}>{r.detail}</td>
                        <td><span style={badge(r.tone)}>{r.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {rows.length === 0 && <p style={muted}>{section === 'users' ? (liveRows === null ? conn : 'لا يوجد مستخدمون مطابقون للبحث.') : 'لا نتائج مطابقة — جرّب كلمة أخرى، أو أضف بندًا جديدًا من الأسفل.'}</p>}
              </div>
              {section === 'users' ? <div style={{marginTop:18,display:'flex',justifyContent:'flex-start'}}><a href="?admin-operations" style={{...btn,display:'inline-flex',alignItems:'center',background:C.interactive,color:'#fff',textDecoration:'none'}}>إضافة مستخدم برقم الهاتف</a></div> : <form onSubmit={(e) => { e.preventDefault(); if (!draft.trim()) return;
                  setAdded((p) => ({ ...p, [section]: [draft.trim(), ...(p[section] ?? [])] }));
                  setNotice(`اتضاف «${draft.trim()}» في ${current.label} — هيتحفظ في قاعدة البيانات عند ربط القسم.`); setDraft(''); }}
                style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 18 }}>
                <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={`اسم جديد في ${current.label}`} aria-label={`إضافة في ${current.label}`}
                  style={{ flex: 1, minWidth: 200, height: 44, padding: '0 14px', borderRadius: 10, border: hairline, fontSize: 15, boxSizing: 'border-box', fontFamily: 'inherit' }} />
                <button type="submit" style={{ ...btn, border: 0, background: C.interactive, color: '#fff' }}>{current.action}</button>
              </form>}
              {notice && <p role="status" style={{ margin: '12px 0 0', color: C.success, fontWeight: 600 }}>✓ {notice}</p>}
            </section>
            </>
          )}

          <footer style={{ textAlign: 'center', fontSize: 12, color: C.muted }}>
            وِرد · لوحة الأدمن على تصميم جي · الإصدار {__APP_VERSION__} · بُني {__BUILD_TIME__} · {conn}
          </footer>
        </div>
      </div>

      <nav className="admin-bottomnav" aria-label="تنقل الأدمن" style={{ display: 'none' }}>
        {BOTTOM.map((id) => { const s = ADMIN_SECTIONS.find((x) => x.id === id)!; return (
          <button key={id} onClick={() => go(id)} aria-pressed={section === id}
            style={{ flex: 1, border: 0, background: 'transparent', cursor: 'pointer', fontFamily: 'inherit', fontSize: 12, color: section === id ? C.interactive : C.muted, fontWeight: section === id ? 600 : 400 }}>
            <span aria-hidden style={{ display: 'block', fontSize: 20 }}>{s.icon}</span>{s.label}
          </button>); })}
        <button onClick={() => setSheet(true)} style={{ flex: 1, border: 0, background: 'transparent', cursor: 'pointer', fontFamily: 'inherit', fontSize: 12, color: C.muted }}>
          <span aria-hidden style={{ display: 'block', fontSize: 20 }}>☰</span>المزيد
        </button>
      </nav>

      {sheet && (
        <div role="dialog" aria-label="كل أقسام الأدمن" onClick={() => setSheet(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(16,47,42,.35)', zIndex: 20, display: 'flex', alignItems: 'flex-end' }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: C.surface, width: '100%', borderRadius: '16px 16px 0 0', padding: 20, maxHeight: '75dvh', overflowY: 'auto', boxSizing: 'border-box' }}>
            <h2 style={{ marginTop: 0, fontSize: 19, fontWeight: 600 }}>كل الأقسام</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {ADMIN_SECTIONS.map((s) => (
                <button key={s.id} onClick={() => go(s.id)} aria-pressed={section === s.id}
                  style={{ minHeight: 44, borderRadius: 10, border: hairline, background: section === s.id ? '#e9f4ee' : C.surface, color: C.text, cursor: 'pointer', fontFamily: 'inherit', fontSize: 15, textAlign: 'right', padding: '10px 14px' }}>
                  {s.icon} {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <style>{`@media (max-width: 760px){
        .admin-sidebar{display:none}
        .admin-topbar{height:56px!important;padding:0 16px!important}
        .admin-content{padding:16px 16px 92px!important;gap:16px!important}
        .admin-bottomnav{display:flex!important;position:fixed;bottom:0;inset-inline:0;height:68px;background:#fff;border-top:1px solid ${C.border};z-index:15;padding-bottom:env(safe-area-inset-bottom)}
      }`}</style>
    </main>
  );
}
