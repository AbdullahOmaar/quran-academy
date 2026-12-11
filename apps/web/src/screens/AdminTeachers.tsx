import { useState } from 'react';
import { tokens } from '../tokens';

type Item = { name: string; kind: string; status: 'بانتظار المراجعة' | 'معتمد' | 'مرفوض' };
const initial: Item[] = [
  { name: 'الشيخ محمود حسن — فيديو تعريفي', kind: 'مقطع', status: 'بانتظار المراجعة' },
  { name: 'الأستاذة سارة علي — إجازة شعبة', kind: 'مستند', status: 'بانتظار المراجعة' },
  { name: 'الشيخ كريم سامي — عينة تلاوة', kind: 'مقطع', status: 'معتمد' },
];

export default function AdminTeachers() {
  const [items, setItems] = useState<Item[]>(() => JSON.parse(localStorage.getItem('wird-admin-teachers') || JSON.stringify(initial)));
  const decide = (i: number, status: Item['status']) => { const next = items.map((x, j) => (j === i ? { ...x, status } : x)); setItems(next); localStorage.setItem('wird-admin-teachers', JSON.stringify(next)); };
  return (
    <main dir="rtl" style={{ minHeight: '100dvh', background: tokens.color.canvas, fontFamily: tokens.font.ui, padding: 24 }}>
      <h1 style={{ fontSize: 28, color: tokens.color.primary, margin: 0 }}>إدارة المحفّظين</h1>
      <p style={{ color: tokens.color.muted }}>الأدمن ينشئ المحفّظ ويراجع إجازاته ومقاطعه قبل نشر صفحته</p>
      <section style={{ background: '#fff', border: `1px solid ${tokens.color.border}`, borderRadius: tokens.radius.card, padding: 24, maxWidth: 720 }}>
        <h2 style={{ fontSize: 20, marginTop: 0 }}>مراجعة المحتوى والإجازات</h2>
        {items.map((x, i) => (
          <div key={x.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '14px 0', borderTop: `1px solid ${tokens.color.border}` }}>
            <div>
              <div style={{ fontWeight: 600 }}>{x.name}</div>
              <div style={{ color: tokens.color.muted, fontSize: 13 }}>{x.kind} · {x.status}</div>
            </div>
            {x.status === 'بانتظار المراجعة' && (
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => decide(i, 'معتمد')} style={{ height: 40, padding: '0 18px', border: 0, borderRadius: tokens.radius.button, background: tokens.color.interactive, color: '#fff', fontWeight: 600 }}>اعتماد ونشر</button>
                <button onClick={() => decide(i, 'مرفوض')} style={{ height: 40, padding: '0 18px', borderRadius: tokens.radius.button, border: `1px solid ${tokens.color.border}`, background: '#fff' }}>رفض</button>
              </div>
            )}
          </div>
        ))}
      </section>
      <section style={{ background: '#fff', border: `1px solid ${tokens.color.border}`, borderRadius: tokens.radius.card, padding: 24, maxWidth: 720, marginTop: 16 }}>
        <h2 style={{ fontSize: 20, marginTop: 0 }}>الطلاب والحجوزات</h2>
        <p>عبدالرحمن أحمد مرتبط بولي أمره · الحجوزات: {(JSON.parse(localStorage.getItem('wird-booked') || '[]')).join('، ') || 'لا حجوزات بعد'}</p>
        <p><a href="?guardian">تقرير ولي الأمر</a> · <a href="?wird-record">سجل الورد</a> · <a href="?demo">دليل المحفّظين المعتمدين</a></p>
      </section>
    </main>
  );
}
