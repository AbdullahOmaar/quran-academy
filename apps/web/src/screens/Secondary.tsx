import { tokens } from '../tokens';
import Shell from './Shell';

const PAGES = {
  notifications: { title: 'الإشعارات', items: ['تذكير: حلقتك اليوم 16:00 مع الشيخ محمود حسن', 'تم تحديث سجل الورد بعد آخر حصة', 'واجب جديد: مراجعة البقرة 1–5'] },
  settings: { title: 'إعدادات الحساب', items: ['التليفون والإيميل مربوطان بالحساب', 'لغة الواجهة: العربية', 'إشعارات واتساب ولي الأمر: مفعّلة'] },
  help: { title: 'المساعدة والدعم', items: ['كيف أحجز حصة تجريبية؟ من صفحة المحفّظ', 'سياسة الإلغاء: قبل ١٢ ساعة يرجع الرصيد', 'تواصل مع إدارة الأكاديمية من حسابك'] },
} as const;

export default function Secondary({ page }: { page: keyof typeof PAGES }) {
  const p = PAGES[page];
  return (
    <main dir="rtl" style={{ minHeight: '100dvh', background: tokens.color.canvas, fontFamily: tokens.font.ui, color: tokens.color.text, padding: '88px 16px 110px', boxSizing: 'border-box', overflowX: 'hidden' }}>
      <Shell />
      <a href="?account" style={{ color: tokens.color.interactive, textDecoration: 'none', fontWeight: 700 }}>→ حسابي</a>
      <h1 style={{ fontSize: 28, margin: '12px 0 16px' }}>{p.title}</h1>
      <div style={{ maxWidth: 640, display: 'grid', gap: 8 }}>
        {p.items.map((item) => (
          <section key={item} style={{ background: '#fff', border: `1px solid ${tokens.color.border}`, borderRadius: 14, padding: '16px 20px' }}>{item}</section>
        ))}
      </div>
    </main>
  );
}
