import { useMemo, useState } from 'react';
import { tokens } from '../tokens';
import { ADMIN_KPIS, ADMIN_SECTIONS, type AdminSectionId } from './data';

// Werd admin — light Hafiz-style (owner decision 2026-12-10 20:00):
// ivory ground, white cards, thin gold hairlines, calm green accents,
// big quiet numbers, one visual progress bar. No heavy dark hero.
const C = tokens.color;
const hairline = '1px solid #eee5cf';
const card: React.CSSProperties = { background: '#fff', border: hairline, borderRadius: 20, padding: 20, boxShadow: '0 6px 24px rgba(16,47,42,.05)' };
const muted: React.CSSProperties = { color: C.interactive, fontSize: 14 };
const toneStyle: Record<string, React.CSSProperties> = {
  ok: { background: '#e7f2ec', color: C.interactive },
  warn: { background: '#fbf3dd', color: '#8a6d2f' },
  bad: { background: '#fdecea', color: '#b3261e' },
  info: { background: '#f0ead8', color: C.primary },
};
const pill = (tone: string): React.CSSProperties => ({ ...toneStyle[tone], borderRadius: 999, padding: '4px 12px', fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap' });

export default function Admin() {
  const [section, setSection] = useState<AdminSectionId>('overview');
  const [academy, setAcademy] = useState('أكاديمية أ');
  const [query, setQuery] = useState('');
  const [added, setAdded] = useState<Record<string, string[]>>({});
  const [draft, setDraft] = useState('');
  const [notice, setNotice] = useState('');
  const current = ADMIN_SECTIONS.find((s) => s.id === section)!;
  const rows = useMemo(() => {
    const extra = (added[section] ?? []).map((name) => ({ name, detail: 'أُضيف الآن — بانتظار الحفظ في قاعدة البيانات', status: 'جديد', tone: 'info' as const }));
    return [...extra, ...current.rows].filter((r) => r.name.includes(query) || r.detail.includes(query));
  }, [added, section, current, query]);

  const go = (id: AdminSectionId) => { setSection(id); setQuery(''); setDraft(''); setNotice(''); };

  return (
    <main dir="rtl" style={{ minHeight: '100dvh', background: C.ivory, color: C.primary, fontFamily: 'Cairo, system-ui, sans-serif' }}>
      <header style={{ background: '#fff', borderBottom: hairline, padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, position: 'sticky', top: 0, zIndex: 5 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
          <span style={{ fontSize: 30, fontWeight: 800 }}>وِرد</span>
          <span style={{ color: C.gold, fontSize: 14, fontWeight: 700 }}>لوحة الأدمن</span>
        </div>
        <label style={{ fontSize: 14, color: C.interactive }}>
          الأكاديمية{' '}
          <select value={academy} onChange={(e) => setAcademy(e.target.value)} aria-label="مبدّل الأكاديميات"
            style={{ padding: '8px 12px', borderRadius: 10, border: hairline, fontSize: 15, background: C.ivory, color: C.primary }}>
            <option>أكاديمية أ</option><option>أكاديمية ب</option><option>كل الأكاديميات</option>
          </select>
        </label>
      </header>

      <div className="admin-shell" style={{ display: 'flex', gap: 16, maxWidth: 1180, margin: '0 auto', padding: 16, alignItems: 'flex-start' }}>
        <nav aria-label="أقسام لوحة الأدمن" className="admin-nav"
          style={{ ...card, padding: 10, minWidth: 210, position: 'sticky', top: 84, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {ADMIN_SECTIONS.map((s) => (
            <button key={s.id} onClick={() => go(s.id)} aria-pressed={section === s.id}
              style={{ display: 'flex', gap: 10, alignItems: 'center', textAlign: 'right', padding: '10px 12px', borderRadius: 12, border: 0, cursor: 'pointer', fontSize: 15,
                background: section === s.id ? '#e7f2ec' : 'transparent', color: C.primary, fontWeight: section === s.id ? 800 : 500 }}>
              <span aria-hidden style={{ color: C.gold, width: 18, textAlign: 'center' }}>{s.icon}</span>{s.label}
            </button>
          ))}
        </nav>

        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {section === 'overview' ? (
            <>
              <section style={{ ...card, padding: '28px 24px' }}>
                <div style={{ color: C.gold, fontSize: 14, fontWeight: 700 }}>الخميس · {academy} · الفرع الرئيسي</div>
                <h1 style={{ margin: '8px 0 4px', fontSize: 'clamp(28px,6vw,38px)', lineHeight: 1.25, fontWeight: 800 }}>أهلًا بودي — حلقات اليوم <span style={{ whiteSpace: 'nowrap' }}>٤:٣٠ م</span></h1>
                <p style={{ margin: 0, ...muted, fontSize: 16 }}>٣ حلقات · ٣٠ طالبًا · مسودة تسميع واحدة بانتظار المزامنة · ٥ متأخرات اشتراك</p>
                <div aria-label="تقدم حلقات اليوم" style={{ marginTop: 20, height: 10, background: '#f0ead8', borderRadius: 999, position: 'relative', overflow: 'hidden' }}>
                  <div style={{ width: '25%', height: '100%', background: C.interactive, borderRadius: 999, position: 'absolute', insetInlineStart: 0, top: 0 }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 14, color: C.interactive }}>
                  <span>تقدم حلقة الفجر</span><strong>٢٥٪ · سمّع ٢ من ٨</strong>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 18 }}>
                  <button onClick={() => go('halaqat')} style={{ padding: '12px 24px', border: 0, borderRadius: 999, background: C.interactive, color: '#fff', fontSize: 15, fontWeight: 800, cursor: 'pointer' }}>حلقات اليوم</button>
                  <button onClick={() => go('live')} style={{ padding: '12px 24px', borderRadius: 999, background: '#fff', color: C.primary, border: `1px solid ${C.interactive}`, fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>إشراف الحصة الحية</button>
                  <button onClick={() => go('finance')} style={{ padding: '12px 24px', borderRadius: 999, background: '#fff', color: C.primary, border: hairline, fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>المتأخرات (٥)</button>
                </div>
              </section>

              <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 12 }}>
                {ADMIN_KPIS.map((k) => (
                  <div key={k.label} style={{ ...card, borderTop: `4px solid ${C.gold}` }}>
                    <div style={muted}>{k.label}</div>
                    <div style={{ fontSize: 44, fontWeight: 800, lineHeight: 1.2 }}>{k.value}</div>
                    <div style={{ color: '#8a6d2f', fontSize: 13, fontWeight: 700 }}>{k.hint}</div>
                  </div>
                ))}
              </section>

              <section style={card}>
                <h2 style={{ marginTop: 0, fontSize: 20 }}>يحتاج انتباهك اليوم</h2>
                {[
                  ['عمر سامي — حضور ٧١٪', 'حلقة الفجر · يحتاج متابعة مع ولي الأمر', 'bad', 'يحتاج متابعة', 'students'],
                  ['٥ أسر متأخرة في اشتراك ديسمبر', 'آخر تذكير واتساب أمس', 'warn', 'تذكير', 'finance'],
                  ['حلقة النور مكتملة العدد ١٢/١٢', 'طالبان على قائمة الانتظار', 'info', 'السعة', 'halaqat'],
                  ['٣ إثباتات دفع بانتظار التأكيد', '٩٠٠ ج.م · رفعها أولياء أمور اليوم', 'warn', 'مراجعة', 'finance'],
                ].map(([t, d, tone, badge, target]) => (
                  <button key={t} onClick={() => go(target as AdminSectionId)}
                    style={{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '12px 0', border: 0, borderBottom: '1px solid #f0ead8', background: 'transparent', cursor: 'pointer', textAlign: 'right', color: C.primary }}>
                    <span><strong style={{ fontSize: 16 }}>{t}</strong><span style={{ display: 'block', ...muted }}>{d}</span></span>
                    <span style={pill(tone)}>{badge}</span>
                  </button>
                ))}
              </section>

              <section style={card}>
                <h2 style={{ marginTop: 0, fontSize: 20 }}>حلقات اليوم</h2>
                {ADMIN_SECTIONS.find((s) => s.id === 'halaqat')!.rows.map((r) => (
                  <div key={r.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid #f0ead8' }}>
                    <span><strong>{r.name}</strong><span style={{ display: 'block', ...muted }}>{r.detail}</span></span>
                    <span style={pill(r.tone)}>{r.status}</span>
                  </div>
                ))}
              </section>
            </>
          ) : (
            <section style={card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>{current.label}</h1>
                  <p style={{ margin: '4px 0 0', ...muted }}>{current.hint} · {academy}</p>
                </div>
                <span style={pill('info')}>{rows.length} بند</span>
              </div>

              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`ابحث في ${current.label}`} aria-label={`بحث ${current.label}`}
                style={{ width: '100%', padding: 12, marginTop: 16, borderRadius: 12, border: '1px solid #ddd2b8', fontSize: 16, boxSizing: 'border-box', background: C.ivory }} />

              <div style={{ marginTop: 8 }}>
                {rows.map((r) => (
                  <article key={r.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '13px 0', borderBottom: '1px solid #f0ead8' }}>
                    <span><strong style={{ fontSize: 16 }}>{r.name}</strong><span style={{ display: 'block', ...muted }}>{r.detail}</span></span>
                    <span style={pill(r.tone)}>{r.status}</span>
                  </article>
                ))}
                {rows.length === 0 && <p style={muted}>لا نتائج مطابقة — جرّب كلمة أخرى، أو أضف بندًا جديدًا من الأسفل.</p>}
              </div>

              <form onSubmit={(e) => { e.preventDefault(); if (!draft.trim()) return;
                  setAdded((p) => ({ ...p, [section]: [draft.trim(), ...(p[section] ?? [])] }));
                  setNotice(`اتضاف «${draft.trim()}» في ${current.label} — هيتحفظ في قاعدة البيانات عند ربط القسم.`); setDraft(''); }}
                style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 18 }}>
                <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={`اسم جديد في ${current.label}`} aria-label={`إضافة في ${current.label}`}
                  style={{ flex: 1, minWidth: 200, padding: 12, borderRadius: 12, border: '1px solid #ddd2b8', fontSize: 15, boxSizing: 'border-box' }} />
                <button type="submit" style={{ padding: '12px 22px', border: 0, borderRadius: 999, background: C.interactive, color: '#fff', fontSize: 15, fontWeight: 800, cursor: 'pointer' }}>{current.action}</button>
              </form>
              {notice && <p role="status" style={{ margin: '12px 0 0', color: C.interactive, fontWeight: 700 }}>✓ {notice}</p>}
            </section>
          )}

          <footer style={{ textAlign: 'center', fontSize: 12, color: C.interactive }}>
            وِرد · لوحة الأدمن · الإصدار {__APP_VERSION__} · بُني {__BUILD_TIME__} · بيانات تجريبية لحين ربط كل قسم بجدوله
          </footer>
        </div>
      </div>
      <style>{`@media (max-width: 760px){.admin-shell{flex-direction:column}.admin-nav{flex-direction:row!important;overflow-x:auto;width:100%;box-sizing:border-box;position:static!important}.admin-nav button{white-space:nowrap}}`}</style>
    </main>
  );
}
