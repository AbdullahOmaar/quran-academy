import { tokens } from '../tokens';
import Shell from './Shell';

// Gee My Account hub: profile, sessions, notifications, settings, help, sign out.
const ITEMS = [
  ['الملف الشخصي', '?profiles'],
  ['حلقاتي ومواعيدي', '?booking'],
  ['سجل الورد', '?wird-record'],
  ['الإشعارات', '?notifications'],
  ['إعدادات الحساب', '?settings'],
  ['المساعدة والدعم', '?help'],
] as const;

export default function Account() {
  return (
    <main dir="rtl" style={{ minHeight: '100dvh', background: tokens.color.canvas, fontFamily: tokens.font.ui, color: tokens.color.text, padding: '88px 16px 110px', boxSizing: 'border-box', overflowX: 'hidden' }}>
      <Shell />
      <h1 style={{ fontSize: 28, margin: 0 }}>حسابي</h1>
      <section style={{ background: '#fff', border: `1px solid ${tokens.color.border}`, borderRadius: tokens.radius.card, padding: 20, maxWidth: 640, marginTop: 16, display: 'flex', gap: 16, alignItems: 'center' }}>
        <img src="/profile.jpg" alt="" style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover' }} />
        <div><strong>عبدالرحمن أحمد</strong><div style={{ color: tokens.color.muted }}>طالب · دخول بالتليفون أو الإيميل</div></div>
      </section>
      <nav aria-label="حسابي" style={{ maxWidth: 640, marginTop: 16, display: 'grid', gap: 8 }}>
        {ITEMS.map(([label, href]) => (
          <a key={label} href={href} style={{ background: '#fff', border: `1px solid ${tokens.color.border}`, borderRadius: 14, padding: '16px 20px', color: tokens.color.text, textDecoration: 'none', fontWeight: 600, display: 'flex', justifyContent: 'space-between' }}>
            {label}<span aria-hidden="true">←</span>
          </a>
        ))}
        <a href="?login" style={{ padding: '16px 20px', color: tokens.color.danger, textDecoration: 'none', fontWeight: 700 }}>تسجيل الخروج</a>
      </nav>
    </main>
  );
}
