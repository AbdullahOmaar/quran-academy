import { useState } from 'react';
import { tokens } from '../tokens';
import Shell from './Shell';

export const SERVICES = ['تحفيظ', 'أحكام', 'مخارج', 'تطبيق عملي', 'نور البيان', 'عربية للأعاجم'];
const services = SERVICES;
const teachers = [
  { name: 'الشيخ محمود حسن', services: ['تحفيظ', 'تطبيق عملي'], ijaza: 'إجازة حفص عن عاصم', mode: 'فردي وجماعي' },
  { name: 'الأستاذة سارة علي', services: ['نور البيان', 'أحكام', 'مخارج'], ijaza: 'إجازة شعبة', mode: 'فردي' },
  { name: 'الشيخ كريم سامي', services: ['عربية للأعاجم', 'تحفيظ'], ijaza: 'إجازة ورش', mode: 'جماعي' },
];

export default function Demo() {
  const [filter, setFilter] = useState('الكل');
  const shown = teachers.filter((t) => filter === 'الكل' || t.services.includes(filter));
  return (
    <main dir="rtl" style={{ minHeight: '100dvh', background: tokens.color.canvas, fontFamily: tokens.font.ui, padding: '88px 24px 88px' }}>
      <Shell />
      <h1 style={{ fontSize: 28, color: tokens.color.primary, margin: 0 }}>ابحث عن محفّظك</h1>
      <p style={{ color: tokens.color.muted }}>محفّظون معتمدون من إدارة الأكاديمية فقط</p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '18px 0' }}>
        {['الكل', ...services].map((s) => (
          <button key={s} onClick={() => setFilter(s)} aria-pressed={filter === s}
            style={{ padding: '10px 16px', borderRadius: 999, border: `1px solid ${tokens.color.border}`, cursor: 'pointer',
              background: filter === s ? tokens.color.interactive : '#fff', color: filter === s ? '#fff' : tokens.color.text }}>{s}</button>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 24 }}>
        {shown.map((t) => (
          <section key={t.name} style={{ background: '#fff', border: `1px solid ${tokens.color.border}`, borderRadius: tokens.radius.card, padding: 24 }}>
            <div style={{ height: 150, borderRadius: 12, background: tokens.color.primary, color: tokens.color.gold, display: 'grid', placeItems: 'center', fontSize: 18 }}>▶ فيديو تعريفي</div>
            <h2 style={{ fontSize: 20, color: tokens.color.text }}>{t.name}</h2>
            <div style={{ color: tokens.color.gold, fontWeight: 600, fontSize: 13 }}>{t.ijaza} · محفّظ معتمد</div>
            <p style={{ color: tokens.color.muted, fontSize: 14 }}>{t.services.join(' · ')} · حلقات {t.mode}</p>
            <p style={{ color: tokens.color.muted, fontSize: 14 }}>مقطع صوتي يوضح القراءة والأحكام وطريقة الشرح</p>
            <button style={{ width: '100%', height: 44, border: 0, borderRadius: tokens.radius.button, background: tokens.color.interactive, color: '#fff', fontWeight: 600 }}>احجز جلسة</button>
          </section>
        ))}
      </div>
    </main>
  );
}
