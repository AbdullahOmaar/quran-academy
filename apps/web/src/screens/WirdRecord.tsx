import { tokens } from '../tokens';

const entries = [
  { date: 'اليوم', range: 'البقرة 1–5', type: 'حفظ جديد', grade: 'جيد جدًا', note: 'مراجعة المدود وضبط الغنة', homework: 'مراجعة الآيات 1–5' },
  { date: 'أمس', range: 'الفاتحة كاملة', type: 'تصحيح تلاوة', grade: 'ممتاز', note: 'مخارج سليمة', homework: 'تسميع البقرة 1–3' },
];

export default function WirdRecord() {
  return (
    <main dir="rtl" style={{ minHeight: '100dvh', background: tokens.color.canvas, fontFamily: tokens.font.ui, padding: 24 }}>
      <h1 style={{ fontSize: 28, color: tokens.color.text, margin: 0 }}>سجل الورد</h1>
      <p style={{ color: tokens.color.muted }}>رحلة عبدالرحمن أحمد التعليمية</p>
      <section style={{ background: '#fff', border: `1px solid ${tokens.color.border}`, borderRadius: tokens.radius.card, padding: 24, maxWidth: 720, marginBottom: 24 }}>
        <div style={{ fontSize: 36, fontWeight: 700, color: tokens.color.text }}>12.5 جزء</div>
        <div style={{ color: tokens.color.muted }}>محفوظ وفق آخر سجل معتمد · تقدم الخطة 65%</div>
        <div style={{ height: 8, background: tokens.color.border, borderRadius: 999, marginTop: 16 }}>
          <div style={{ width: '65%', height: 8, background: tokens.color.interactive, borderRadius: 999 }} />
        </div>
      </section>
      {entries.map((e) => (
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
