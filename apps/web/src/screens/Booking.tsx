import { useState } from 'react';
import { tokens } from '../tokens';
import Shell from './Shell';

export default function Booking() {
  const [mode, setMode] = useState<'فردي' | 'جماعي'>('فردي');
  const [slot, setSlot] = useState('');
  const [done, setDone] = useState(false);
  const [booked, setBooked] = useState<string[]>(() => JSON.parse(localStorage.getItem('wird-booked') || '[]'));
  const [error, setError] = useState('');
  const slots = mode === 'فردي' ? ['اليوم 16:00', 'اليوم 18:30', 'غدًا 10:00'] : ['السبت 12:00 · 3/6', 'الاثنين 17:00 · 5/6'];
  return (
    <main dir="rtl" style={{ minHeight: '100dvh', background: tokens.color.canvas, fontFamily: tokens.font.ui, padding: '88px 16px 110px', boxSizing: 'border-box', overflowX: 'hidden' }}>
      <Shell />
      <h1 style={{ fontSize: 28, color: tokens.color.text, margin: 0 }}>احجز مع الشيخ محمود حسن</h1>
      <p style={{ color: tokens.color.muted }}>تحفيظ · الحجز بانتظار قبول المحفّظ</p>
      <section style={{ background: '#fff', border: `1px solid ${tokens.color.border}`, borderRadius: tokens.radius.card, padding: 24, maxWidth: 640 }}>
        <div role="tablist" style={{ display: 'flex', gap: 4, background: '#F0F2F5', borderRadius: 999, padding: 4 }}>
          {(['فردي', 'جماعي'] as const).map((m) => (
            <button key={m} onClick={() => { setMode(m); setSlot(''); }} aria-pressed={mode === m}
              style={{ flex: 1, height: 44, borderRadius: 999, border: 0, cursor: 'pointer', transition: 'all .25s',
                background: mode === m ? tokens.color.interactive : '#fff', color: mode === m ? '#fff' : tokens.color.text, fontWeight: 600 }}>
              حلقة {m}ة
            </button>
          ))}
        </div>
        <h2 style={{ fontSize: 16 }}>المواعيد المتاحة</h2>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {slots.map((s) => (
            <button key={s} onClick={() => { if (booked.includes(s)) { setError('هذا الموعد محجوز بالفعل، اختر موعدًا آخر'); } else { setError(''); setSlot(s); } }} aria-pressed={slot === s}
              style={{ padding: '10px 16px', borderRadius: tokens.radius.button, border: `1px solid ${tokens.color.border}`, cursor: 'pointer',
                background: slot === s ? tokens.color.interactive : '#fff', color: slot === s ? '#fff' : tokens.color.text }}>{s}</button>
          ))}
        </div>
        <p style={{ color: tokens.color.muted, fontSize: 14 }}>سياسة الإلغاء: قبل ١٢ ساعة يرجع رصيد الحصة، والإلغاء المتأخر حسب سياسة الأكاديمية المعلنة.</p>
        {error && <p role="alert" style={{ color: tokens.color.danger }}>{error}</p>}
        {slot && <p role="status">الملخص: حلقة {mode}ة · {slot} · تحفيظ مع الشيخ محمود حسن</p>}
        {done
          ? <div role="status"><p style={{ color: tokens.color.success, fontWeight: 600 }}>تم إرسال طلب الحجز {mode} {slot} وبانتظار قبول المحفّظ · حجز تجربة وتحديد مستوى</p><button onClick={() => { const next = booked.filter((b) => b !== slot); setBooked(next); localStorage.setItem('wird-booked', JSON.stringify(next)); setDone(false); setSlot(''); }} style={{ height: 44, padding: '0 20px', borderRadius: 10, border: `1px solid ${tokens.color.border}`, background: '#fff', cursor: 'pointer' }}>إلغاء الحجز قبل ١٢ ساعة واسترداد الرصيد</button></div>
          : <button disabled={!slot} onClick={() => { if (booked.includes(slot)) { setError('هذا الموعد محجوز بالفعل، اختر موعدًا آخر'); return; } const next = [...booked, slot]; setBooked(next); localStorage.setItem('wird-booked', JSON.stringify(next)); setDone(true); }}
              style={{ width: '100%', height: 48, marginTop: 20, border: 0, borderRadius: tokens.radius.button, background: tokens.color.interactive, color: '#fff', fontWeight: 700, opacity: slot ? 1 : 0.5 }}>
              تأكيد طلب الحجز
            </button>}
      </section>
    </main>
  );
}
