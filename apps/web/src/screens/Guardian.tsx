import { useState } from 'react';
import { tokens } from '../tokens';
import Shell from './Shell';

export default function Guardian() {
  const [consent, setConsent] = useState(localStorage.getItem('wird-guardian-consent') === 'yes');
  const booked = JSON.parse(localStorage.getItem('wird-booked') || '[]');
  const attendance = localStorage.getItem('wird-attendance') || 'غير مسجل';
  const card: React.CSSProperties = { background: '#fff', border: `1px solid ${tokens.color.border}`, borderRadius: 16, padding: 20, maxWidth: 720, marginBottom: 16 };
  return (
    <main dir="rtl" style={{ minHeight: '100dvh', background: tokens.color.canvas, fontFamily: tokens.font.ui, color: tokens.color.text, padding: '88px 16px 110px', boxSizing: 'border-box' }}>
      <Shell />
      <h1 style={{ fontSize: 28, margin: 0 }}>تقرير ولي الأمر</h1>
      <p style={{ color: tokens.color.muted }}>عبدالرحمن أحمد · ابن مرتبط بحسابك فقط</p>
      <section style={card}>
        <strong>التقدم والواجب</strong>
        <p>محفوظ ١٢.٥ جزء · تقدم الخطة ٦٥٪ · آخر تسميع البقرة ١–٥ جيد جدًا</p>
        <p>الواجب القادم: مراجعة الآيات ١–٥</p>
        <p>الحضور الأخير: {attendance}</p>
        <p>الحصص القادمة: {booked.length ? booked.join('، ') : 'لا توجد حصة محجوزة بعد'}</p>
        <a href="?wird-record" style={{ color: tokens.color.interactive, fontWeight: 700 }}>فتح سجل الورد ←</a>
      </section>
      <section style={card}>
        <strong>موافقة ولي الأمر</strong>
        <p style={{ color: tokens.color.muted }}>موافقة على حجز الحلقات والتجربة للطالب القاصر.</p>
        <button onClick={() => { setConsent(!consent); localStorage.setItem('wird-guardian-consent', consent ? 'no' : 'yes'); }} aria-pressed={consent} style={{ height: 48, padding: '0 24px', border: 0, borderRadius: 10, background: consent ? tokens.color.success : tokens.color.interactive, color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
          {consent ? 'الموافقة مسجلة ✓ اضغط للسحب' : 'أوافق على الحجز'}
        </button>
      </section>
    </main>
  );
}
