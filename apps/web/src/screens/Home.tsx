import { tokens } from '../tokens';

const links = [
  ['اكتشف المحفّظين', '?demo'], ['سجل الورد', '?wird-record'], ['احجز حلقة', '?booking'],
  ['غرفة الحلقة', '?session'], ['إدارة المحفّظين', '?admin-teachers'], ['تسجيل الدخول', '?login'],
] as const;
const services = ['تحفيظ', 'تعليم أحكام', 'مخارج', 'تطبيق عملي', 'نور البيان', 'عربية للأعاجم'];

export default function Home() {
  return (
    <main dir="rtl" style={{ minHeight: '100dvh', background: tokens.color.canvas, fontFamily: tokens.font.ui, color: tokens.color.text }}>
      <header style={{ position: 'sticky', top: 0, background: '#fff', borderBottom: `1px solid ${tokens.color.border}`, padding: '14px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 10 }}><img src="/profile.jpg" alt="وِرد أكاديمي" style={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover" }} /><strong style={{ fontSize: 22 }}>وِرد أكاديمي</strong></span>
        <nav style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          {links.map(([label, href]) => <a key={href} href={href} style={{ color: tokens.color.interactive, textDecoration: 'none', fontWeight: 600 }}>{label}</a>)}
        </nav>
      </header>
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 24px 8px' }}><img src="/cover.jpg" alt="أهلا بك في وِرد أكاديمي" style={{ width: '100%', maxHeight: 380, objectFit: 'cover', borderRadius: 20, display: 'block' }} /></section>
      <section style={{ maxWidth: 980, margin: '0 auto', padding: '32px 24px 24px', textAlign: 'center' }}>
        <h1 style={{ fontSize: 40, margin: 0 }}>تعلّم القرآن مع محفّظ معتمد</h1>
        <p style={{ color: tokens.color.muted, fontSize: 18 }}>اختر شيخك، شاهد طريقته قبل الحجز، وتابع سجل وردك جلسة بعد جلسة</p>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginTop: 20 }}>
          {services.map((s) => <span key={s} style={{ background: '#fff', border: `1px solid ${tokens.color.border}`, borderRadius: 999, padding: '8px 16px' }}>{s}</span>)}
        </div>
        <a href="?demo" style={{ display: 'inline-block', marginTop: 28, background: tokens.color.interactive, color: '#fff', padding: '14px 32px', borderRadius: tokens.radius.button, textDecoration: 'none', fontWeight: 700 }}>ابحث عن محفّظك</a>
      </section>
      <section style={{ maxWidth: 980, margin: '0 auto', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 24 }}>
        {links.slice(0, 4).map(([label, href]) => (
          <a key={href} href={href} style={{ background: '#fff', border: `1px solid ${tokens.color.border}`, borderRadius: tokens.radius.card, padding: 24, color: tokens.color.text, textDecoration: 'none' }}>
            <strong style={{ fontSize: 20 }}>{label}</strong>
            <p style={{ color: tokens.color.muted }}>افتح الشاشة الجديدة مباشرة</p>
          </a>
        ))}
      </section>
      <footer style={{ position: 'sticky', bottom: 0, background: '#fff', borderTop: `1px solid ${tokens.color.border}`, padding: '12px 24px' }}>
        ▶ مشغل القرآن · سورة البقرة
      </footer>
    </main>
  );
}
