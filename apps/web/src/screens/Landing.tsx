import { tokens } from '../tokens';

// Design 3 reference: simple app bar, mushaf image, large white space, login only.
export default function Landing() {
  return (
    <main dir="rtl" style={{ minHeight: '100dvh', background: '#fff', fontFamily: tokens.font.ui, color: '#173F3A', boxSizing: 'border-box', overflowX: 'hidden' }}>
      <header style={{ height: 72, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', borderBottom: '1px solid #EEF2F1' }}>
        <strong style={{ fontSize: 24, color: '#17665E' }}>وِرد أكاديمي</strong>
        <a href="?login" style={{ background: '#17665E', color: '#fff', padding: '12px 28px', borderRadius: 8, textDecoration: 'none', fontWeight: 700 }}>تسجيل الدخول</a>
      </header>
      <section style={{ maxWidth: 1180, margin: '0 auto', padding: '48px 24px 80px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 48, alignItems: 'center' }}>
        <div>
          <p style={{ color: '#17665E', fontWeight: 700, margin: 0 }}>منصة تعليم القرآن الكريم</p>
          <h1 style={{ fontSize: 44, lineHeight: 1.35, margin: '12px 0' }}>تعلّم القرآن، فهو نور لا ينطفئ</h1>
          <p style={{ color: '#5B6B68', fontSize: 18, lineHeight: 1.9 }}>تحفيظ وتسميع وتصحيح تلاوة وأحكام ومخارج ونور البيان وعربي لغير الناطقين، مع تحديد مستوى وحصص فردية وجماعية ومتابعة واضحة.</p>
          <a href="?login" style={{ display: 'inline-block', marginTop: 20, background: '#17665E', color: '#fff', padding: '16px 40px', borderRadius: 8, textDecoration: 'none', fontWeight: 700 }}>ابدأ الآن</a>
        </div>
        <img src="/cover.jpg" alt="مصحف وسبحة" style={{ width: '100%', height: 480, objectFit: 'cover', borderRadius: 24 }} />
      </section>
    </main>
  );
}
