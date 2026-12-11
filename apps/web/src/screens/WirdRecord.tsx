import { useState } from 'react';
import { tokens } from '../tokens';
import Shell from './Shell';

const entries = [
  { date: 'اليوم', range: 'البقرة 1–5', type: 'حفظ جديد', grade: 'جيد جدًا', note: 'مراجعة المدود وضبط الغنة', homework: 'مراجعة الآيات 1–5' },
  { date: 'أمس', range: 'الفاتحة كاملة', type: 'تصحيح تلاوة', grade: 'ممتاز', note: 'مخارج سليمة', homework: 'تسميع البقرة 1–3' },
];

export default function WirdRecord() {
  const [tab, setTab] = useState('الكل');
  const [extra, setExtra] = useState<any[]>(() => JSON.parse(localStorage.getItem('wird-entries') || '[]'));
  const all = [...extra, ...entries];
  const progress = Math.min(100, 65 + extra.length * 5);
  const shown = tab === 'الكل' ? all : all.filter((e) => e.type === tab);
  return (
    <main dir="rtl" style={{ minHeight: '100dvh', background: tokens.color.canvas, fontFamily: tokens.font.ui, padding: '88px 16px 110px', boxSizing: 'border-box', overflowX: 'hidden' }}>
      <Shell />
      <h1 style={{ fontSize: 28, color: tokens.color.text, margin: 0 }}>سجل الورد</h1>
      <p style={{ color: tokens.color.muted }}>رحلة عبدالرحمن أحمد التعليمية</p>
      <section style={{ background: '#fff', border: `1px solid ${tokens.color.border}`, borderRadius: tokens.radius.card, padding: 24, maxWidth: 720, marginBottom: 24 }}>
        <div style={{ fontSize: 36, fontWeight: 700, color: tokens.color.text }}>12.5 جزء</div>
        <div style={{ color: tokens.color.muted }}>محفوظ وفق آخر سجل معتمد · تقدم الخطة {progress}%</div>
        <div style={{ height: 8, background: tokens.color.border, borderRadius: 999, marginTop: 16 }}>
          <div style={{ width: `${progress}%`, height: 8, background: tokens.color.interactive, borderRadius: 999 }} />
        </div>
      </section>
      <button onClick={() => { const entry = { date: 'الآن', range: 'البقرة 6–10', type: 'حفظ جديد', grade: 'جيد جدًا', note: 'تسميع مسجل من المحفّظ', homework: 'مراجعة البقرة 6–10' }; const next = [entry, ...extra]; setExtra(next); localStorage.setItem('wird-entries', JSON.stringify(next)); }} style={{ height: 48, padding: '0 24px', marginBottom: 16, border: 0, borderRadius: 10, background: tokens.color.interactive, color: '#fff', fontWeight: 700, cursor: 'pointer' }}>تسجيل تسميع جديد</button>
      <div role="tablist" style={{ display: 'flex', gap: 4, background: '#F0F2F5', borderRadius: 999, padding: 4, maxWidth: 720, marginBottom: 16, overflowX: 'auto' }}>
        {['الكل', 'حفظ جديد', 'تصحيح تلاوة'].map((t) => <button key={t} onClick={() => setTab(t)} aria-pressed={tab === t} style={{ flex: 1, height: 44, borderRadius: 999, border: 0, cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all .25s', background: tab === t ? tokens.color.interactive : 'transparent', color: tab === t ? '#fff' : tokens.color.text, fontWeight: 600 }}>{t}</button>)}
      </div>
      {shown.map((e) => (
        <section key={e.range} style={{ background: '#fff', border: `1px solid ${tokens.color.border}`, borderRadius: tokens.radius.card, padding: 24, maxWidth: 720, marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <strong>{e.range} · {e.type}</strong><span style={{ color: tokens.color.gold, fontWeight: 700 }}>{e.grade}</span>
          </div>
          <p style={{ color: tokens.color.muted }}>{e.date} · {e.note}</p>
          <p>الواجب القادم: {e.homework}</p>
        </section>
      ))}
    </main>
  );
}
