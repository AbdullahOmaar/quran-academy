import { tokens } from '../tokens';
import Shell from './Shell';

// Gee compact + Quran.com palette + Framer motion language. One goal: start.
export default function Home() {
  const card: React.CSSProperties = { background: '#fff', border: `1px solid ${tokens.color.border}`, borderRadius: 16, padding: 20 };
  return (
    <main dir="rtl" style={{ minHeight: '100dvh', background: tokens.color.canvas, fontFamily: tokens.font.ui, color: tokens.color.text, padding: '88px 0 110px', boxSizing: 'border-box', overflowX: 'hidden' }}>
      <Shell />
      <section style={{ maxWidth: 1120, margin: '0 auto', padding: '0 16px', display: 'grid', gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 30, margin: 0, lineHeight: 1.3 }}>وِرد أكاديمي</h1>
          <p style={{ color: tokens.color.muted, margin: '6px 0 0', fontSize: 16 }}>تحفيظ وتسميع وتصحيح تلاوة مع محفّظين معتمدين بالإجازة، فردي أو جماعي أونلاين.</p>
        </div>
        <div style={{ ...card, borderTop: `4px solid ${tokens.color.interactive}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontSize: 18 }}>ورد اليوم</h2>
            <span style={{ color: tokens.color.interactive, fontWeight: 700 }}>60%</span>
          </div>
          <p style={{ color: tokens.color.muted }}>سورة الملك ١–١٥ · مراجعة الجزء ٢٩ · الحصة اليوم ٧ مساءً مع الشيخ محمود حسن</p>
          <div style={{ height: 10, background: tokens.color.canvas, borderRadius: 999 }}>
            <div style={{ width: '60%', height: 10, background: tokens.color.interactive, borderRadius: 999, transition: 'width .45s cubic-bezier(.22,1,.36,1)' }} />
          </div>
          <a href="?session" style={{ display: 'inline-block', marginTop: 16, background: tokens.color.interactive, color: '#fff', padding: '12px 32px', borderRadius: 10, textDecoration: 'none', fontWeight: 700 }}>ابدأ وردك</a>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 12 }}>
          <a href="?demo" style={{ ...card, color: tokens.color.text, textDecoration: 'none' }}>
            <strong>محفّظون معتمدون</strong>
            <p style={{ color: tokens.color.muted, margin: '6px 0 0' }}>ابحث وفلتر حسب الخدمة والإجازة واعرض البروفايل قبل الحجز.</p>
          </a>
          <a href="?booking" style={{ ...card, color: tokens.color.text, textDecoration: 'none' }}>
            <strong>احجز حصة تجريبية</strong>
            <p style={{ color: tokens.color.muted, margin: '6px 0 0' }}>اختر فردي أو جماعي وموعدًا متاحًا، والحجز بانتظار قبول المحفّظ.</p>
          </a>
          <a href="?wird-record" style={{ ...card, color: tokens.color.text, textDecoration: 'none' }}>
            <strong>سجل الورد</strong>
            <p style={{ color: tokens.color.muted, margin: '6px 0 0' }}>تقدم الحفظ والمراجعة والتقييم والواجب القادم بعد كل حصة.</p>
          </a>
        </div>
      </section>
    </main>
  );
}
