import { useState } from 'react';
import { tokens } from '../tokens';
import Shell from './Shell';

type Move = { label: string; amount: number };
export default function Wallet() {
  const [moves, setMoves] = useState<Move[]>(() => JSON.parse(localStorage.getItem('wird-credit-moves') || '[{"label":"رصيد افتتاحي","amount":2}]'));
  const balance = moves.reduce((sum, m) => sum + m.amount, 0);
  const add = (move: Move) => { const next = [move, ...moves]; setMoves(next); localStorage.setItem('wird-credit-moves', JSON.stringify(next)); };
  const card: React.CSSProperties = { background: '#fff', border: `1px solid ${tokens.color.border}`, borderRadius: 16, padding: 20, maxWidth: 720, marginBottom: 16 };
  const btn: React.CSSProperties = { height: 48, padding: '0 20px', border: 0, borderRadius: 10, background: tokens.color.interactive, color: '#fff', fontWeight: 700, cursor: 'pointer' };
  return (
    <main dir="rtl" style={{ minHeight: '100dvh', background: tokens.color.canvas, fontFamily: tokens.font.ui, color: tokens.color.text, padding: '88px 16px 110px', boxSizing: 'border-box' }}>
      <Shell />
      <h1 style={{ fontSize: 28, margin: 0 }}>الباقات ورصيد الحصص</h1>
      <p style={{ color: tokens.color.muted }}>دفع يدوي للـPilot بتأكيد الأدمن، من غير دفع أونلاين</p>
      <section style={card}>
        <div style={{ fontSize: 36, fontWeight: 700 }}>{balance} حصة</div>
        <p style={{ color: tokens.color.muted }}>رصيدك الحالي · ظاهر لك ولولي أمرك وللأدمن</p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button style={btn} onClick={() => add({ label: 'تفعيل باقة ٨ حصص — دفع يدوي مؤكد من الأدمن', amount: 8 })}>تفعيل باقة ٨ حصص بدفع يدوي</button>
          <button style={{ ...btn, background: tokens.color.primary }} onClick={() => balance > 0 ? add({ label: 'خصم حجز حصة', amount: -1 }) : add({ label: 'محاولة حجز بلا رصيد — مرفوضة', amount: 0 })}>حجز حصة من الرصيد</button>
          <button style={{ ...btn, background: tokens.color.success }} onClick={() => add({ label: 'استرداد إلغاء قبل ١٢ ساعة', amount: 1 })}>إلغاء قبل ١٢ ساعة واسترداد</button>
        </div>
        {balance <= 0 && <p role="alert" style={{ color: tokens.color.danger }}>لا يوجد رصيد كافٍ للحجز، فعّل باقة أولًا.</p>}
      </section>
      <section style={card}>
        <strong>سجل الحركات</strong>
        {moves.map((m, i) => <p key={i} style={{ display: 'flex', justifyContent: 'space-between', borderTop: `1px solid ${tokens.color.border}`, paddingTop: 10 }}><span>{m.label}</span><strong>{m.amount > 0 ? '+' : ''}{m.amount}</strong></p>)}
      </section>
    </main>
  );
}
