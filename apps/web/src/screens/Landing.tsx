import { tokens } from '../tokens';
import Shell from './Shell';

// Public landing for visitors: what Wird is, services, approved teachers, trial, login.
export default function Landing() {
  const card: React.CSSProperties = { background: '#fff', border: `1px solid ${tokens.color.border}`, borderRadius: 16, padding: 20 };
  return (
    <main dir="rtl" style={{ minHeight: '100dvh', background: tokens.color.canvas, fontFamily: tokens.font.ui, color: tokens.color.text, padding: '88px 0 110px', boxSizing: 'border-box', overflowX: 'hidden' }}>
      <Shell />
      <section style={{ maxWidth: 1120, margin: '0 auto', padding: '0 16px', display: 'grid', gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 32, margin: 0, lineHeight: 1.3 }}>وِرد أكاديمي</h1>
          <p style={{ color: tokens.color.muted, margin: '6px 0 0', fontSize: 17 }}>أكاديمية تحفيظ قرآن أونلاين: تحفيظ وتسميع وتصحيح تلاوة وأحكام ومخارج ونور البيان وعربي لغير الناطقين، مع محفّظين معتمدين بالإجازة.</p>
        </div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <a href="?booking" style={{ background: tokens.color.interactive, color: '#fff', padding: '14px 32px', borderRadius: 10, textDecoration: 'none', fontWeight: 700 }}>احجز حصة تجريبية</a>
          <a href="?login" style={{ background: '#fff', border: `1px solid ${tokens.color.border}`, color: tokens.color.text, padding: '14px 32px', borderRadius: 10, textDecoration: 'none', fontWeight: 700 }}>تسجيل الدخول</a>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 12 }}>
          <a href="?demo" style={{ ...card, color: tokens.color.text, textDecoration: 'none' }}>
            <strong>محفّظون معتمدون</strong>
            <p style={{ color: tokens.color.muted, margin: '6px 0 0' }}>ابحث وفلتر حسب الخدمة والإجازة، واعرض البروفايل وفيديو القراءة قبل الحجز.</p>
          </a>
          <div style={card}>
            <strong>خدماتنا</strong>
            <p style={{ color: tokens.color.muted, margin: '6px 0 0' }}>تحفيظ · أحكام تجويد · مخارج وصفات · تطبيق عملي · نور البيان · عربي للأعاجم.</p>
          </div>
          <div style={card}>
            <strong>حلقات فردية وجماعية</strong>
            <p style={{ color: tokens.color.muted, margin: '6px 0 0' }}>الأساس واحد لواحد، ومتابعة ولي الأمر وسجل ورد بعد كل حصة.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
