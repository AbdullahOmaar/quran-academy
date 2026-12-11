import { tokens } from '../tokens';
import Shell from './Shell';

// Tasks 32-40 short focused pages, Gee/Framer style.
export const TASK_PAGES: Record<string, { title: string; items: string[] }> = {
  task32: { title: 'تقويم المواعيد والمناطق الزمنية', items: ['القاهرة 16:00 · الرياض 17:00 · لندن 14:00', 'تحويل تلقائي حسب منطقة الطالب', 'تذكير قبل الحلقة بساعة'] },
  task33: { title: 'غرفة الحلقة التفاعلية', items: ['سبورة مشتركة أثناء التسميع', 'مشاركة ملفات وواجبات', 'رابط ثابت للمحفّظ وإشراف أدمن ظاهر'] },
  task34: { title: 'اختبار تحديد المستوى', items: ['أسئلة حفظ وتجويد قصيرة', 'تقرير مستوى فوري', 'ترشيح خطة ومحفّظ مناسب'] },
  task35: { title: 'الحضور والغياب والتعويض', items: ['حضور تلقائي من دخول الغرفة', 'غياب بعذر يعيد رصيد الحصة', 'حصة تعويضية مجدولة تلقائيًا'] },
  task36: { title: 'المحفظة والمدفوعات والفواتير', items: ['رصيد حصص بسجل حركات', 'دفع مصري وعالمي', 'فاتورة لكل عملية'] },
  task37: { title: 'تجربة ولي الأمر', items: ['متابعة لحظية للحلقة والتقدم', 'إشعارات واتساب بعد كل حصة', 'تقارير وشهادات الابن'] },
  task38: { title: 'مراجعة الجودة وتقييم التلاوة', items: ['تسجيلات بموافقة وسياسة احتفاظ', 'تقييم مخارج وأحكام', 'مراجعة أدمن وتصعيد'] },
  task39: { title: 'الإحالات والكوبونات والتسويق', items: ['رابط إحالة لكل طالب', 'كوبون خصم بحملة', 'قياس مصدر التسجيل'] },
  task40: { title: 'الأمان والنسخ والإطلاق', items: ['نسخ احتياطي ومراقبة أعطال', 'صلاحيات ومراجعة أمان', 'إطلاق متاجر التطبيقات'] },
};

export default function Tasks({ page }: { page: string }) {
  const p = TASK_PAGES[page];
  if (!p) return null;
  return (
    <main dir="rtl" style={{ minHeight: '100dvh', background: tokens.color.canvas, fontFamily: tokens.font.ui, color: tokens.color.text, padding: '88px 16px 110px', boxSizing: 'border-box', overflowX: 'hidden' }}>
      <Shell />
      <h1 style={{ fontSize: 28, margin: '0 0 16px' }}>{p.title}</h1>
      <div style={{ maxWidth: 640, display: 'grid', gap: 8 }}>
        {p.items.map((item) => (
          <section key={item} style={{ background: '#fff', border: `1px solid ${tokens.color.border}`, borderRadius: 14, padding: '16px 20px' }}>{item}</section>
        ))}
      </div>
    </main>
  );
}
