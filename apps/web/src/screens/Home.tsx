import { useEffect, useRef } from 'react';
import { animate } from 'motion/mini';
import { tokens } from '../tokens';

const services = ['تحفيظ القرآن', 'تعليم أحكام التجويد', 'المخارج والصفات', 'التطبيق العملي', 'نور البيان', 'العربية للأعاجم'];
const teachers = [
  ['الشيخ محمود حسن', 'إجازة حفص عن عاصم', 'تحفيظ · تطبيق عملي'],
  ['الأستاذة سارة علي', 'إجازة شعبة', 'نور البيان · أحكام ومخارج'],
  ['الشيخ كريم سامي', 'إجازة ورش', 'عربية للأعاجم · تحفيظ'],
];

export default function Home() {
  const coverRef = useRef<HTMLImageElement>(null);
  const logoRef = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (!coverRef.current || !logoRef.current) return;
    const a1 = animate(coverRef.current, { height: ['420px', '0px'], x: ['0%', '-100%'], opacity: [1, 0.2] }, { duration: 1, ease: 'linear' });
    const a2 = animate(logoRef.current, { opacity: [0, 1], scale: [0.6, 1] }, { duration: 1, ease: 'linear' });
    a1.pause(); a2.pause();
    const onScroll = () => {
      a1.time = Math.min(1, window.scrollY / 260);
      a2.time = Math.max(0, Math.min(1, (window.scrollY - 160) / 100));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const card: React.CSSProperties = { background: '#fff', border: `1px solid ${tokens.color.border}`, borderRadius: tokens.radius.card, padding: 24 };
  return (
    <main dir="rtl" style={{ minHeight: '100dvh', background: tokens.color.canvas, fontFamily: tokens.font.ui, color: tokens.color.text }}>
      <header style={{ position: 'sticky', top: 0, zIndex: 10, background: '#fff', borderBottom: `1px solid ${tokens.color.border}`, padding: '10px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <img ref={logoRef} src="/profile.jpg" alt="وِرد أكاديمي" style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover', opacity: 0 }} />
          <strong style={{ fontSize: 20 }}>وِرد أكاديمي</strong>
        </span>
        <nav style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <a href="?demo" style={{ color: tokens.color.interactive, textDecoration: 'none', fontWeight: 600 }}>المحفّظون</a>
          <a href="?booking" style={{ color: tokens.color.interactive, textDecoration: 'none', fontWeight: 600 }}>احجز تجربة</a>
          <a href="?login" style={{ color: tokens.color.interactive, textDecoration: 'none', fontWeight: 600 }}>تسجيل الدخول</a>
        </nav>
      </header>

      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '20px 24px 0' }}>
        <img ref={coverRef} src="/cover.jpg" alt="وِرد أكاديمي لتحفيظ القرآن أونلاين"
          style={{ height: 420, width: '100vw', maxWidth: 'none', objectFit: 'cover', display: 'block', marginInline: 'calc(50% - 50vw)' }} />
        <div style={{ textAlign: 'center', padding: '28px 12px 8px' }}>
          <h1 style={{ fontSize: 38, margin: 0 }}>رحلتك مع القرآن تبدأ بمُعلّم مناسب ليك</h1>
          <p style={{ color: tokens.color.muted, fontSize: 18, maxWidth: 720, margin: '12px auto' }}>
            اختار محفظك، واتعلم على منهج واضح، وتابع حفظك ومراجعتك خطوة بخطوة.
          </p>
          <a href="?booking" style={{ display: 'inline-block', background: tokens.color.interactive, color: '#fff', padding: '14px 32px', borderRadius: tokens.radius.button, textDecoration: 'none', fontWeight: 700 }}>احجز حصة تجريبية</a>
        </div>
      </section>

      <section style={{ maxWidth: 1100, margin: '0 auto', padding: 24 }}>
        <h2 style={{ fontSize: 24 }}>خدماتنا</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 16 }}>
          {services.map((s) => <div key={s} style={card}><strong>{s}</strong><p style={{ color: tokens.color.muted }}>حلقات فردية وجماعية أونلاين مع متابعة وتقييم.</p></div>)}
        </div>
      </section>

      <section style={{ maxWidth: 1100, margin: '0 auto', padding: 24 }}>
        <h2 style={{ fontSize: 24 }}>محفّظون معتمدون</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 16 }}>
          {teachers.map(([name, ijaza, svc]) => (
            <div key={name} style={card}>
              <strong style={{ fontSize: 18 }}>{name}</strong>
              <p style={{ color: tokens.color.gold, fontWeight: 600 }}>{ijaza} · معتمد من الإدارة</p>
              <p style={{ color: tokens.color.muted }}>{svc}</p>
              <a href="?demo" style={{ color: tokens.color.interactive, fontWeight: 700, textDecoration: 'none' }}>شاهد بروفايله واحجز</a>
            </div>
          ))}
        </div>
      </section>

      <section style={{ maxWidth: 1200, margin: '0 auto', padding: 24 }}>
        <h2 style={{ fontSize: 24 }}>اختار المحفظ المناسب ليك</h2>
        <input placeholder="ابحث باسم المحفظ أو الخدمة" style={{ width: '100%', height: 56, borderRadius: 12, border: `1px solid ${tokens.color.border}`, padding: '0 16px', fontSize: 16, boxSizing: 'border-box' }} />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
          {services.map((x) => <a key={x} href="?demo" style={{ background: '#fff', border: `1px solid ${tokens.color.border}`, borderRadius: 999, padding: '8px 16px', color: tokens.color.text, textDecoration: 'none' }}>{x}</a>)}
        </div>
        <h2 style={{ fontSize: 24, marginTop: 40 }}>كيف تعمل وِرد؟</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 16 }}>
          {['١ اختار المحفظ والخدمة','٢ احجز حلقة فردية أو جماعية','٣ تابع حفظك من سجل الورد'].map((x)=><div key={x} style={card}><strong>{x}</strong></div>)}
        </div>
        <h2 style={{ fontSize: 24, marginTop: 40 }}>أسئلة شائعة</h2>
        {['كيف يتم اعتماد المحفظين؟','هل توجد حلقات فردية وجماعية؟','كيف يتابع ولي الأمر الطالب؟','كيف تتم الحصة الأونلاين؟'].map((q)=><details key={q} style={{ ...card, marginBottom: 8 }}><summary style={{ fontWeight: 700, cursor: 'pointer' }}>{q}</summary><p style={{ color: tokens.color.muted }}>الإدارة تراجع الإجازات والميديا قبل ظهور المحفظ، والحلقات فردية أو جماعية أونلاين، وولي الأمر يتابع من سجل الورد وتقارير الحصص.</p></details>)}
      </section>

      <section style={{ maxWidth: 1100, margin: '0 auto', padding: 24 }}>
        <h2 style={{ fontSize: 24 }}>رحلة الطالب في وِرد</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 16 }}>
          {[['١ سجل الورد','?wird-record'],['٢ حلقة أونلاين برابط ثابت','?session'],['٣ احجز تجربة وحدد مستواك','?booking'],['٤ باقات ودفع','?admin'],['٥ رصيد حصص وإلغاء وغياب','?admin'],['٦ مستحقات المحفّظين','?admin'],['٧ حماية القاصرين والجودة','?admin'],['٨ إشعارات ولي الأمر','?profiles'],['٩ تقارير وشهادات','?admin'],['١٠ تطبيق الجوال','?demo']].map(([label, href]) => (
            <a key={label} href={href} style={{ ...card, color: tokens.color.text, textDecoration: 'none', textAlign: 'center' }}>
              <strong style={{ fontSize: 16 }}>{label}</strong>
            </a>
          ))}
        </div>
      </section>

      <section style={{ maxWidth: 1100, margin: '0 auto', padding: 24 }}>
        <h2 style={{ fontSize: 24 }}>دخول حسب الدور</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 16 }}>
          {[['طالب', '?demo'], ['ولي أمر', '?profiles'], ['محفّظ', '?session'], ['إدارة الأكاديمية', '?admin-teachers']].map(([role, href]) => (
            <a key={role} href={href} style={{ ...card, color: tokens.color.text, textDecoration: 'none', textAlign: 'center' }}>
              <strong style={{ fontSize: 18 }}>دخول {role}</strong>
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}
