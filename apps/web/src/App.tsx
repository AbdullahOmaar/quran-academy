import { useState } from 'react';
import { tokens } from './tokens';

// Membership switcher screen — mirrored pixel-for-pixel in Flutter (OS-173).
const memberships = [
  { id: 'm-a', tenant: 'أكاديمية أ', role: 'محفّظ', branch: 'فرع أ1' },
  { id: 'm-b', tenant: 'أكاديمية ب', role: 'محفّظ', branch: 'كل الفروع' },
];

export default function App() {
  const [active, setActive] = useState(memberships[0].id);
  return (
    <main style={{ minHeight: '100dvh', background: tokens.color.ivory, color: tokens.color.primary, fontFamily: 'Cairo, system-ui, sans-serif', display: 'grid', placeItems: 'center', padding: tokens.spacing.lg }}>
      <section style={{ background: '#fff', borderRadius: tokens.radius.card, padding: tokens.spacing.lg, maxWidth: 375, width: '100%', boxShadow: '0 8px 32px rgba(16,47,42,.12)' }}>
        <h1 style={{ margin: 0, fontSize: 24, textAlign: 'center' }}>عضوياتي</h1>
        <p style={{ color: tokens.color.interactive, textAlign: 'center', fontSize: 14 }}>كل عضوية معزولة داخل مركزها</p>
        {memberships.map((m) => (
          <button key={m.id} onClick={() => setActive(m.id)} aria-pressed={active === m.id}
            style={{ display: 'block', width: '100%', marginTop: tokens.spacing.sm, padding: tokens.spacing.md, borderRadius: tokens.radius.button, border: `2px solid ${active === m.id ? tokens.color.gold : '#e5e0d0'}`, background: active === m.id ? tokens.color.primary : '#fff', color: active === m.id ? tokens.color.ivory : tokens.color.primary, fontSize: 16, textAlign: 'right', cursor: 'pointer' }}>
            {m.tenant} — {m.role} · {m.branch}
          </button>
        ))}
        <p style={{ color: tokens.color.gold, fontSize: 13, textAlign: 'center' }}>الإصدار {__APP_VERSION__} — بُني {__BUILD_TIME__}</p>
      </section>
    </main>
  );
}
