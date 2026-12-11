import { useState } from 'react';
import { tokens } from '../tokens';

export default function SessionRoom() {
  const [joined, setJoined] = useState(false);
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
      <p style={{ color: tokens.color.muted, maxWidth: 800 }}>التسجيل مقفل افتراضيًا. غرفة Daily تفعّل عند ربط الحساب، وحتى ذلك الحين هذه حالة مصممة لا خطأ.</p>
    </main>
  );
}
