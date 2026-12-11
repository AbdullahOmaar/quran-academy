import { tokens } from '../tokens';

export default function Shell({ role = 'طالب' }: { role?: string }) {
  const tabs = role === 'أدمن'
    ? ['الرئيسية', 'المحفظون', 'الطلاب', 'الحلقات', 'المزيد']
    : role === 'محفظ'
      ? ['الرئيسية', 'طلابي', 'حلقاتي', 'الجدول', 'المزيد']
      : ['الرئيسية', 'اكتشف المحفظين', 'حلقاتي', 'رحلتي التعليمية', 'المزيد'];
  return (
    <div dir="rtl" style={{ fontFamily: tokens.font.ui }}>
      <header style={{ position: 'fixed', top: 0, insetInline: 0, height: 64, background: '#fff', borderBottom: `1px solid ${tokens.color.border}`, display: 'flex', alignItems: 'center', gap: 24, padding: '0 24px', zIndex: 10 }}>
        <strong style={{ color: tokens.color.text, fontSize: 20 }}>وِرد أكاديمي</strong>
        <nav style={{ display: 'flex', gap: 18, overflowX: 'auto' }}>
          {tabs.map((t, i) => (
            <a key={t} href="#" style={{ color: i === 0 ? tokens.color.interactive : tokens.color.muted, textDecoration: 'none', fontWeight: i === 0 ? 700 : 400, borderBottom: i === 0 ? `2px solid ${tokens.color.interactive}` : 'none', paddingBottom: 4, whiteSpace: 'nowrap' }}>{t}</a>
          ))}
        </nav>
      </header>
      <footer style={{ position: 'fixed', bottom: 0, insetInline: 0, height: 64, background: '#fff', borderTop: `1px solid ${tokens.color.border}`, display: 'flex', alignItems: 'center', gap: 16, padding: '0 24px', zIndex: 10 }}>
        <button aria-label="تشغيل" style={{ width: 44, height: 44, borderRadius: '50%', border: 0, background: tokens.color.interactive, color: '#fff' }}>▶</button>
        <div>
          <div style={{ fontWeight: 600, color: tokens.color.text }}>مشغل القرآن</div>
          <div style={{ color: tokens.color.muted, fontSize: 13 }}>سورة البقرة · اختر القارئ</div>
        </div>
      </footer>
    </div>
  );
}
