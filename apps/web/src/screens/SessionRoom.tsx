import { useState } from 'react';
import { tokens } from '../tokens';

export default function SessionRoom() {
  const [joined, setJoined] = useState(false);
  const [attendance, setAttendance] = useState(localStorage.getItem('wird-attendance') || '');
  const [summary, setSummary] = useState(false);
  return (
    <main dir="rtl" style={{ minHeight: '100dvh', background: tokens.color.canvas, fontFamily: tokens.font.ui, padding: 24 }}>
      <h1 style={{ fontSize: 28, color: tokens.color.text, margin: 0 }}>غرفة الحلقة</h1>
      <p style={{ color: tokens.color.muted }}>رابط المحفّظ الثابت بوابة دخول، والدخول بتوكن مؤقت لحجز معتمد فقط</p>
      <section style={{ background: tokens.color.primary, borderRadius: tokens.radius.card, padding: 24, maxWidth: 800, color: '#fff', minHeight: 320, display: 'grid', placeItems: 'center', textAlign: 'center' }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700 }}>حلقة تحفيظ — سورة البقرة</div>
          <p>الشيخ محمود حسن · طالب واحد · إشراف الأدمن ظاهر ومسجل</p>
          {joined
            ? <p role="status">أنت داخل غرفة الانتظار، بانتظار بدء المحفّظ</p>
            : <button onClick={() => setJoined(true)} style={{ height: 48, padding: '0 28px', border: 0, borderRadius: tokens.radius.button, background: tokens.color.interactive, color: '#fff', fontWeight: 700 }}>دخول الحلقة</button>}
        </div>
      </section>
      <section style={{ background: '#fff', border: `1px solid ${tokens.color.border}`, borderRadius: 16, padding: 20, maxWidth: 800, marginTop: 16 }}>
        <strong>الحضور وملخص الحصة</strong>
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          {['حاضر', 'غائب'].map((a) => <button key={a} onClick={() => { setAttendance(a); localStorage.setItem('wird-attendance', a); }} aria-pressed={attendance === a} style={{ height: 44, padding: '0 20px', borderRadius: 10, border: 0, cursor: 'pointer', background: attendance === a ? tokens.color.interactive : '#F0F2F5', color: attendance === a ? '#fff' : tokens.color.text, fontWeight: 700 }}>{a}</button>)}
          <button onClick={() => setSummary(true)} style={{ height: 44, padding: '0 20px', borderRadius: 10, border: 0, cursor: 'pointer', background: tokens.color.primary, color: '#fff', fontWeight: 700 }}>إنهاء وملخص الحصة</button>
        </div>
        {summary && <p role="status">الملخص: اتسمّع البقرة ١–٥ · التقييم جيد جدًا · الواجب القادم مراجعة الآيات ١–٥ · الحضور: {attendance || 'غير مسجل'} · <a href="?wird-record">انعكس في سجل الورد</a></p>}
      </section>
      <p style={{ color: tokens.color.muted, maxWidth: 800 }}>التسجيل مقفل افتراضيًا. غرفة Daily تفعّل عند ربط الحساب، وحتى ذلك الحين هذه حالة مصممة لا خطأ.</p>
    </main>
  );
}
