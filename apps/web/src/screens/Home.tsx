import { tokens } from '../tokens';
import Shell from './Shell';
// Gee compact design: one goal, one-two screens. Home = start.
export default function Home() {
  const card: React.CSSProperties = { background: '#fff', border: `1px solid ${tokens.color.border}`, borderRadius: 16, padding: 20 };
  return (
    <main dir="rtl" style={{ minHeight: '100dvh', background: tokens.color.canvas, fontFamily: tokens.font.ui, color: tokens.color.text, padding: '88px 0 110px', boxSizing: 'border-box', overflowX: 'hidden' }}>
      <Shell />
      <section style={{ maxWidth: 1120, margin: '0 auto', padding: 20, display: 'grid', gap: 16 }}>
        <h1 style={{ fontSize: 28, margin: 0 }}>أهلاً بك في وِرد</h1>
        <div style={{ ...card, minHeight: 160 }}>
          <h2 style={{ marginTop: 0 }}>ورد اليوم</h2>
          <p style={{ color: tokens.color.muted }}>سورة الملك ١–١٥ · مراجعة الجزء ٢٩</p>
          <div style={{ height: 10, background: tokens.color.canvas, borderRadius: 999 }}><div style={{ width: '60%', height: 10, background: tokens.color.interactive, borderRadius: 999 }} /></div>
          <a href="?session" style={{ display: 'inline-block', marginTop: 16, background: tokens.color.interactive, color: '#fff', padding: '12px 32px', borderRadius: 10, textDecoration: 'none', fontWeight: 700 }}>ابدأ وردك</a>
        </div>
        <div style={card}>
          <strong>محفّظك الحالي:</strong> الشيخ محمود حسن · الحصة القادمة اليوم ٧ مساءً
          <div style={{ marginTop: 8 }}><a href="?profiles" style={{ color: tokens.color.interactive, fontWeight: 700, textDecoration: 'none' }}>عرض البروفايل ←</a></div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 12 }}>
          {[['اكتشف المحفّظين','?demo'],['سجل الورد','?wird-record'],['احجز تجربة','?booking']].map(([l,h])=>(
            <a key={l} href={h} style={{ ...card, textAlign: 'center', color: tokens.color.text, textDecoration: 'none', fontWeight: 700 }}>{l}</a>
          ))}
        </div>
      </section>
    </main>
  );
}
