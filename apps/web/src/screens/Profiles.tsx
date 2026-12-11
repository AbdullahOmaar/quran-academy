import { useState } from 'react';
import { tokens } from '../tokens';
import Shell from './Shell';

// Real muhaffiz profile — cover, avatar, ijazah, services, intro, booking.
export default function Profiles() {
  const [tab, setTab] = useState('نبذة');
  const card: React.CSSProperties = { background: '#fff', border: `1px solid ${tokens.color.border}`, borderRadius: tokens.radius.card, padding: 24 };
  return (
    <main dir="rtl" style={{ minHeight: '100dvh', background: tokens.color.canvas, fontFamily: tokens.font.ui, color: tokens.color.text }}>
      <Shell />
      <img src="/cover.jpg" alt="" style={{ width: '100%', height: 260, objectFit: 'cover', display: 'block' }} />
      <section style={{ maxWidth: 900, margin: '-64px auto 0', padding: '0 16px 110px', position: 'relative' }}>
        <div style={{ ...card, textAlign: 'center' }}>
          <img src="/profile.jpg" alt="الشيخ محمود حسن" style={{ width: 128, height: 128, borderRadius: '50%', objectFit: 'cover', border: '4px solid #fff', marginTop: -88 }} />
          <h1 style={{ fontSize: 30, margin: '12px 0 4px' }}>الشيخ محمود حسن</h1>
          <p style={{ color: tokens.color.muted, margin: 0 }}>محفّظ معتمد من إدارة وِرد أكاديمي · إجازة حفص عن عاصم</p>
          <p style={{ color: tokens.color.muted }}>حلقات فردية وجماعية أونلاين · عربي · كل المستويات</p>
          <a href="?booking" style={{ display: 'inline-block', background: tokens.color.interactive, color: '#fff', padding: '14px 36px', borderRadius: tokens.radius.button, textDecoration: 'none', fontWeight: 700 }}>احجز حصة تجريبية</a>
        </div>
        <div role="tablist" style={{ display: 'flex', gap: 4, background: '#F0F2F5', borderRadius: 999, padding: 4, marginTop: 16, overflowX: 'auto' }}>
          {['نبذة', 'الإجازات والخدمات', 'المواعيد'].map((t) => <button key={t} onClick={() => setTab(t)} aria-pressed={tab === t} style={{ flex: 1, height: 44, borderRadius: 999, border: 0, cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all .25s', background: tab === t ? tokens.color.interactive : 'transparent', color: tab === t ? '#fff' : tokens.color.text, fontWeight: 600 }}>{t}</button>)}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 16, marginTop: 16 }}>
          <div style={card}><h2 style={{ marginTop: 0 }}>نبذة وفيديو تعريفي</h2><p style={{ color: tokens.color.muted }}>طريقة شرحي: تسميع قصير، تصحيح مخارج فوري، ومتابعة في سجل الورد بعد كل حصة.</p><div style={{ background: tokens.color.canvas, borderRadius: 12, padding: 32, textAlign: 'center' }}>▶ فيديو تعريفي ومقطع قراءة</div></div>
          <div style={card}><h2 style={{ marginTop: 0 }}>الإجازات والخدمات</h2><ul style={{ color: tokens.color.muted, lineHeight: 2 }}><li>إجازة حفص عن عاصم — موثقة من الإدارة</li><li>تحفيظ القرآن وتسميع</li><li>أحكام التجويد والمخارج والصفات</li><li>التطبيق العملي وتصحيح التلاوة</li></ul></div>
          <div style={card}><h2 style={{ marginTop: 0 }}>المواعيد المتاحة</h2><p style={{ color: tokens.color.muted }}>السبت إلى الخميس · صباحًا ومساءً بتوقيت القاهرة</p><a href="?booking" style={{ color: tokens.color.interactive, fontWeight: 700, textDecoration: 'none' }}>شاهد المواعيد واحجز ←</a></div>
          <div style={card}><h2 style={{ marginTop: 0 }}>آراء الطلاب</h2><p style={{ color: tokens.color.muted }}>لا توجد تقييمات بعد</p></div>
        </div>
      </section>
    </main>
  );
}
