import { tokens } from '../tokens';
import { PHASE1_SCREENS, type ScreenSpec } from './catalog';

// Figma capture gallery: every Phase 1 screen as web + mobile frames,
// Gee design system tokens, editable layers when captured.
function Frame({ s, platform }: { s: ScreenSpec; platform: 'ويب' | 'موبايل' }) {
  return (
    <figure data-screen={s.id} data-platform={platform} style={{ margin: 0, width: 375 }}>
      <figcaption style={{ textAlign: 'center', fontSize: 13, color: tokens.color.interactive, marginBottom: 6 }}>
        {s.id} · {platform}
      </figcaption>
      <div style={{ border: '10px solid #1c1c1c', borderRadius: 36, overflow: 'hidden', background: tokens.color.ivory, minHeight: 640 }}>
        <header style={{ background: tokens.color.primary, color: tokens.color.ivory, padding: '18px 20px' }}>
          <div style={{ fontSize: 12, color: tokens.color.gold }}>وِرد · {s.role}</div>
          <h3 style={{ margin: '4px 0 0', fontSize: 24 }}>{s.title}</h3>
        </header>
        <div style={{ padding: 16 }}>
          {s.rows.map(([k, v]) => (
            <div key={k} style={{ background: '#fff', borderRadius: tokens.radius.card, padding: 16, marginBottom: 12 }}>
              <strong>{k}</strong>
              <div style={{ color: tokens.color.interactive, fontSize: 14, marginTop: 4 }}>{v}</div>
            </div>
          ))}
          <button style={{ width: '100%', padding: 14, border: 0, borderRadius: tokens.radius.button, background: tokens.color.interactive, color: '#fff', fontSize: 16 }}>
            {s.action}
          </button>
          <nav style={{ display: 'flex', justifyContent: 'space-around', marginTop: 20, fontSize: 13, color: tokens.color.interactive }}>
            <span>الرئيسية</span><span>الحلقات</span><span>التسميع</span><span>حسابي</span>
          </nav>
        </div>
      </div>
    </figure>
  );
}

export default function Gallery() {
  return (
    <main style={{ background: '#EDE8DA', fontFamily: 'Cairo, system-ui, sans-serif', padding: 32, color: tokens.color.primary }}>
      <h1 style={{ textAlign: 'center' }}>وِرد — شاشات فيز ١ ({PHASE1_SCREENS.length} شاشة) ويب وموبايل</h1>
      <p style={{ textAlign: 'center', color: tokens.color.interactive }}>جاهزة لالتقاط فيجما طبقات قابلة للتعديل · نظام تصميم جي · مرتبة بأولوية الاستخدام</p>
      {PHASE1_SCREENS.map((s) => (
        <section key={s.id} style={{ display: 'flex', gap: 32, justifyContent: 'center', flexWrap: 'wrap', margin: '48px 0' }}>
          <Frame s={s} platform="ويب" />
          <Frame s={s} platform="موبايل" />
        </section>
      ))}
    </main>
  );
}
