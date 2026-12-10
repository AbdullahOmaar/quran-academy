import { tokens } from '../tokens';

const profiles = [
  { role: 'صاحب الأكاديمية', name: 'بودي', detail: 'مالك واحد · كل الفروع · الصلاحيات الكاملة', stat: 'أكاديمية أ وب' },
  { role: 'المدير', name: 'مدير المركز', detail: 'إدارة يومية · حلقات وطلاب وماليات بلا ملكية', stat: '٧ حلقات نشطة' },
  { role: 'المحفّظ', name: 'الشيخ محمود حسن', detail: 'حلقاته فقط · تسميع واعتماد داخل نطاقه', stat: '٣ حلقات · ٢٦ طالبًا' },
  { role: 'الطالب', name: 'يوسف أحمد', detail: 'حلقة الفجر · الملك ١-١٥ · حضور ٩٤٪', stat: 'أتم ٩ أجزاء' },
  { role: 'ولي الأمر', name: 'ولي أمر يوسف ومريم', detail: 'أبناؤه عبر أكاديميتين · تقارير واشتراكات', stat: 'طفلان' },
];

export default function Profiles() {
  return (
    <main dir="rtl" style={{ minHeight: '100dvh', background: tokens.color.canvas, fontFamily: tokens.font.ui, padding: 24 }}>
      <h1 style={{ fontSize: 28, color: tokens.color.primary, margin: '0 0 4px' }}>بروفايلات وِرد</h1>
      <p style={{ color: tokens.color.muted, fontSize: 14 }}>مالك واحد والباقي مستخدمون بأدوار</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 24, marginTop: 24 }}>
        {profiles.map((p) => (
          <section key={p.role} style={{ background: tokens.color.surface, border: `1px solid ${tokens.color.border}`, borderRadius: tokens.radius.card, padding: 24 }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#EAF3ED', color: tokens.color.interactive, display: 'grid', placeItems: 'center', fontSize: 26, fontWeight: 700 }}>{p.name[0]}</div>
            <div style={{ color: tokens.color.gold, fontWeight: 600, fontSize: 13, marginTop: 14 }}>{p.role}</div>
            <h2 style={{ fontSize: 20, color: tokens.color.text, margin: '4px 0' }}>{p.name}</h2>
            <p style={{ color: tokens.color.muted, fontSize: 14 }}>{p.detail}</p>
            <div style={{ color: tokens.color.interactive, fontWeight: 600 }}>{p.stat}</div>
          </section>
        ))}
      </div>
    </main>
  );
}
