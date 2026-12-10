import { useState } from 'react';
import { tokens } from './tokens';

// Owner preview — وِرد identity, membership switcher, design preview,
// designed «قريبًا» states for unlaunched features (no raw errors).
const memberships = [
  { id: 'm-a', tenant: 'أكاديمية أ', role: 'محفّظ', branch: 'فرع أ1' },
  { id: 'm-b', tenant: 'أكاديمية ب', role: 'محفّظ', branch: 'كل الفروع' },
];

const card: React.CSSProperties = {
  background: '#fff', borderRadius: tokens.radius.card, padding: tokens.spacing.md,
  marginTop: tokens.spacing.md, boxShadow: '0 4px 20px rgba(16,47,42,.08)',
};

export default function App() {
  const [active, setActive] = useState(memberships[0].id);
  const current = memberships.find((m) => m.id === active)!;
  return (
    <main style={{ minHeight: '100dvh', background: tokens.color.ivory, color: tokens.color.primary, fontFamily: 'Cairo, system-ui, sans-serif', padding: tokens.spacing.md }}>
      <div style={{ maxWidth: 430, margin: '0 auto' }}>
        <header style={{ background: tokens.color.primary, color: tokens.color.ivory, borderRadius: tokens.radius.card, padding: tokens.spacing.lg, textAlign: 'center' }}>
          <div style={{ fontSize: 40, fontWeight: 800 }}>وِرد</div>
          <div style={{ color: tokens.color.gold, fontSize: 14 }}>أكاديمية تحفيظ قرآن — معاينة تصميم</div>
          <div style={{ fontSize: 12, marginTop: 8, opacity: 0.85 }}>الإصدار {__APP_VERSION__} · بُني {__BUILD_TIME__}</div>
        </header>

        <section style={card}>
          <h2 style={{ margin: '0 0 4px', fontSize: 20 }}>عضوياتي</h2>
          <p style={{ color: tokens.color.interactive, fontSize: 14, margin: 0 }}>كل عضوية معزولة داخل مركزها</p>
          {memberships.map((m) => (
            <button key={m.id} onClick={() => setActive(m.id)} aria-pressed={active === m.id}
              style={{ display: 'block', width: '100%', marginTop: tokens.spacing.sm, padding: tokens.spacing.md, borderRadius: tokens.radius.button, border: `2px solid ${active === m.id ? tokens.color.gold : '#e5e0d0'}`, background: active === m.id ? tokens.color.primary : '#fff', color: active === m.id ? tokens.color.ivory : tokens.color.primary, fontSize: 16, textAlign: 'right', cursor: 'pointer' }}>
              {m.tenant} — {m.role} · {m.branch}
            </button>
          ))}
        </section>

        <section style={card}>
          <h2 style={{ margin: '0 0 8px', fontSize: 20 }}>حلقات النهاردة — {current.tenant}</h2>
          {[
            ['حلقة الفجر', 'سورة الملك · ٨ طلاب', '٤:٣٠ م'],
            ['حلقة النور', 'جزء عمّ · ١٢ طالبًا', '٦:٠٠ م'],
          ].map(([name, detail, time]) => (
            <div key={name} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f0ead8' }}>
              <span><strong>{name}</strong><br /><small style={{ color: tokens.color.interactive }}>{detail}</small></span>
              <span style={{ color: tokens.color.gold, fontWeight: 700 }}>{time}</span>
            </div>
          ))}
          <button style={{ width: '100%', marginTop: tokens.spacing.md, padding: 14, border: 0, borderRadius: tokens.radius.button, background: tokens.color.interactive, color: '#fff', fontSize: 16, cursor: 'pointer' }}>
            تسجيل تسميع سريع
          </button>
        </section>

        <section style={card}>
          <h2 style={{ margin: '0 0 8px', fontSize: 20 }}>خريطة تقدم الحفظ</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10,1fr)', gap: 4 }} aria-label="خريطة أجزاء القرآن">
            {Array.from({ length: 30 }, (_, i) => (
              <span key={i} style={{ aspectRatio: '1', borderRadius: 4, background: i < 9 ? tokens.color.interactive : i < 12 ? tokens.color.gold : '#e9e2cf' }} />
            ))}
          </div>
          <p style={{ fontSize: 13, color: tokens.color.interactive }}>٩ أجزاء متقنة · ٣ جارية · الباقي لم يبدأ</p>
        </section>

        <section style={card}>
          <h2 style={{ margin: '0 0 8px', fontSize: 20 }}>قريبًا</h2>
          {['الحصص الحية أونلاين', 'تقرير ولي الأمر على واتساب', 'شهادات وإنجازات'].map((f) => (
            <div key={f} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
              <span>{f}</span>
              <span style={{ background: tokens.color.ivory, color: tokens.color.interactive, borderRadius: 999, padding: '2px 10px', fontSize: 12 }}>قريبًا</span>
            </div>
          ))}
        </section>

        <p style={{ textAlign: 'center', fontSize: 12, color: tokens.color.interactive }}>
          معاينة هيكل وهوية — البيانات وهمية، واسم «وِرد» بانتظار اعتماد المالك
        </p>
      </div>
    </main>
  );
}
