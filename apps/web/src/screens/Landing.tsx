import { useEffect, useState } from 'react';
import { tokens } from '../tokens';
import Shell from './Shell';

// Public landing: full-width cover shrinks on scroll into app bar logo area.
export default function Landing() {
  const [shrunk, setShrunk] = useState(false);
  useEffect(() => {
    const onScroll = () => setShrunk(window.scrollY > 120);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const card: React.CSSProperties = { background: '#fff', border: `1px solid ${tokens.color.border}`, borderRadius: 16, padding: 20 };
  return (
    <main dir="rtl" style={{ minHeight: '100dvh', background: tokens.color.canvas, fontFamily: tokens.font.ui, color: tokens.color.text, paddingBottom: 110, boxSizing: 'border-box', overflowX: 'hidden' }}>
      <Shell />
      <section style={{ position: 'relative', marginTop: 64 }}>
        <img src="/cover.jpg" alt="وِرد أكاديمي" style={{ width: '100%', height: shrunk ? 120 : 340, objectFit: 'cover', display: 'block', transition: 'height .45s cubic-bezier(.22,1,.36,1)' }} />
        <img src="/profile.jpg" alt="لوجو وِرد" style={{ position: 'absolute', bottom: shrunk ? 8 : -36, insetInlineStart: shrunk ? 16 : 24, width: shrunk ? 40 : 88, height: shrunk ? 40 : 88, borderRadius: '50%', objectFit: 'cover', border: '4px solid #fff', transition: 'all .45s cubic-bezier(.22,1,.36,1)' }} />
      </section>
      <section style={{ maxWidth: 1120, margin: '0 auto', padding: '56px 16px 0', display: 'grid', gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 34, margin: 0, lineHeight: 1.3 }}>وِرد أكاديمي</h1>
          <p style={{ color: tokens.color.muted, margin: '6px 0 0', fontSize: 17 }}>أكاديمية تحفيظ قرآن أونلاين مع محفّظين معتمدين بالإجازة: تحفيظ وتسميع وتصحيح تلاوة وأحكام ومخارج ونور البيان وعربي لغير الناطقين.</p>
        </div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <a href="?login" style={{ background: tokens.color.interactive, color: '#fff', padding: '14px 32px', borderRadius: 10, textDecoration: 'none', fontWeight: 700 }}>دخول الطلاب والمعلمين</a>
          <a href="?login" style={{ background: '#fff', border: `1px solid ${tokens.color.border}`, color: tokens.color.text, padding: '14px 32px', borderRadius: 10, textDecoration: 'none', fontWeight: 700 }}>تسجيل الدخول</a>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 12 }}>
          <a href="?demo" style={{ ...card, color: tokens.color.text, textDecoration: 'none', padding: 0, overflow: 'hidden' }}>
            <img src="/welcome.jpg" alt="" style={{ width: '100%', height: 140, objectFit: 'cover', display: 'block' }} />
            <div style={{ padding: 20 }}><strong>محفّظون معتمدون</strong><p style={{ color: tokens.color.muted, margin: '6px 0 0' }}>ابحث وفلتر حسب الخدمة والإجازة واعرض البروفايل قبل الحجز.</p></div>
          </a>
          <div style={card}><strong>خدماتنا</strong><p style={{ color: tokens.color.muted, margin: '6px 0 0' }}>تحفيظ · أحكام تجويد · مخارج وصفات · تطبيق عملي · نور البيان · عربي للأعاجم.</p></div>
          <div style={card}><strong>حلقات فردية وجماعية</strong><p style={{ color: tokens.color.muted, margin: '6px 0 0' }}>حصة ساعة، كاليندر أسبوعي وشهري وقائمة، ولينك زوم وميت قبل الحصة بـ١٥ دقيقة.</p></div>
          <div style={card}><strong>الأسعار والباقات</strong><p style={{ color: tokens.color.muted, margin: '6px 0 0' }}>باقة ٨ حصص · باقة ١٢ حصة · باقة شهرية — الأسعار النهائية تعلن عند الإطلاق، والدفع بعد الديمو.</p></div>
        </div>
      </section>
    </main>
  );
}
