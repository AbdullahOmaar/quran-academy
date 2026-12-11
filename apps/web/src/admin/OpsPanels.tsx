import { useState } from 'react';
import { tokens } from '../tokens';
import {
  PACKAGES, PAYMENT_METHODS, SAFEGUARDING_RULES, REPORT_ROWS,
  dueAmount, duesOutstanding, initialDues, initialReports, reportsCsv,
  type Due, type SafeguardReport,
} from './ops';

const C = tokens.color;
const hairline = `1px solid ${C.border}`;
const card: React.CSSProperties = { background: C.surface, border: hairline, borderRadius: 16, padding: 20, marginBottom: 24 };
const btn: React.CSSProperties = { height: 44, padding: '0 16px', borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' };
const chip = (bg: string, fg: string): React.CSSProperties => ({ background: bg, color: fg, borderRadius: 6, padding: '3px 10px', fontSize: 12, fontWeight: 600 });
const row: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', padding: '12px 0', borderTop: hairline };
const egp = (n: number) => `${n.toLocaleString('ar-EG')} ج.م`;

export function PackagesPayment() {
  const [proofs, setProofs] = useState(3);
  const [notice, setNotice] = useState('');
  return (
    <section aria-label="باقات ودفع" style={card}>
      <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>باقات ودفع</h2>
      <p style={{ margin: '4px 0 8px', color: C.muted, fontSize: 14 }}>رصيد الحصص ينقص بالحصة المعتمدة فقط، والإلغاء قبل ١٢ ساعة يسترد الرصيد.</p>
      {PACKAGES.map((p) => (
        <div key={p.id} style={row}>
          <span><strong>{p.name}</strong><span style={{ display: 'block', color: C.muted, fontSize: 13 }}>{p.sessions} حصة · {p.mode} · {egp(Math.round(p.priceEgp / p.sessions))} للحصة</span></span>
          <strong style={{ color: C.text }}>{egp(p.priceEgp)}</strong>
        </div>
      ))}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
        {PAYMENT_METHODS.map((m) => (
          <span key={m.id} style={chip(m.state === 'قريبًا' ? '#eef2ef' : '#e9f4ee', m.state === 'قريبًا' ? C.muted : C.success)}>
            {m.label} · {m.state}
          </span>
        ))}
      </div>
      <div style={{ ...row, marginTop: 8 }}>
        <span>إثباتات دفع بانتظار التأكيد: <strong>{proofs}</strong></span>
        <button disabled={proofs === 0} onClick={() => { setProofs(proofs - 1); setNotice('تم تأكيد إثبات دفع وتفعيل رصيد الحصص.'); }}
          style={{ ...btn, border: 0, background: C.interactive, color: '#fff', opacity: proofs ? 1 : 0.5 }}>تأكيد إثبات دفع</button>
      </div>
      {notice && <p role="status" style={{ color: C.success, fontWeight: 600, margin: '10px 0 0' }}>✓ {notice}</p>}
    </section>
  );
}

export function TeacherDues() {
  const [dues, setDues] = useState<Due[]>(initialDues);
  return (
    <section aria-label="مستحقات المحفظين" style={card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>مستحقات المحفّظين</h2>
        <span style={chip('#faf1e2', C.warning)}>المستحق الآن {egp(duesOutstanding(dues))}</span>
      </div>
      <p style={{ margin: '4px 0 8px', color: C.muted, fontSize: 14 }}>الاستحقاق = حصص معتمدة × سعر الحصة، والصرف باعتماد الأدمن وموثق.</p>
      {dues.map((d, i) => (
        <div key={d.teacher} style={row}>
          <span><strong>{d.teacher}</strong><span style={{ display: 'block', color: C.muted, fontSize: 13 }}>{d.sessions} حصة معتمدة × {egp(d.rateEgp)}</span></span>
          <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <strong>{egp(dueAmount(d))}</strong>
            {d.paid
              ? <span style={chip('#e9f4ee', C.success)}>تم الصرف ✓</span>
              : <button onClick={() => setDues(dues.map((x, j) => (j === i ? { ...x, paid: true } : x)))}
                  style={{ ...btn, border: 0, background: C.interactive, color: '#fff' }}>اعتماد الصرف</button>}
          </span>
        </div>
      ))}
    </section>
  );
}

export function Safeguarding() {
  const [reports, setReports] = useState<SafeguardReport[]>(initialReports);
  const advance = (r: SafeguardReport) =>
    setReports(reports.map((x) => x.id === r.id
      ? { ...x, status: x.status === 'جديد' ? 'قيد المراجعة' : 'مغلق' } : x));
  return (
    <section aria-label="حماية القاصرين والجودة" style={card}>
      <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>حماية القاصرين وإشراف الجودة</h2>
      <p style={{ margin: '4px 0 8px', color: C.muted, fontSize: 14 }}>أولوية قصوى قبل تشغيل أطفال حقيقيين — القواعد ملزمة لا إرشادية.</p>
      {SAFEGUARDING_RULES.map((r) => (
        <div key={r} style={row}><span>🛡 {r}</span><span style={chip('#e9f4ee', C.success)}>مفعلة</span></div>
      ))}
      <h3 style={{ fontSize: 17, margin: '18px 0 0' }}>بلاغات وملاحظات جودة</h3>
      {reports.map((r) => (
        <div key={r.id} style={row}>
          <span>{r.about}</span>
          <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={chip(r.status === 'مغلق' ? '#e9f4ee' : '#faf1e2', r.status === 'مغلق' ? C.success : C.warning)}>{r.status}</span>
            {r.status !== 'مغلق' && (
              <button onClick={() => advance(r)} style={{ ...btn, border: hairline, background: C.surface, color: C.text }}>
                {r.status === 'جديد' ? 'بدء المراجعة' : 'إغلاق بعد المعالجة'}
              </button>
            )}
          </span>
        </div>
      ))}
    </section>
  );
}

export function ReportsPanel() {
  const download = () => {
    const url = URL.createObjectURL(new Blob(['\ufeff' + reportsCsv()], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'werd-reports.csv'; a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <section aria-label="تقارير" style={card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>تقارير تقدم وحضور وماليات</h2>
        <button onClick={download} style={{ ...btn, border: 0, background: C.interactive, color: '#fff' }}>تصدير CSV</button>
      </div>
      {REPORT_ROWS.map(([name, metric, detail]) => (
        <div key={name} style={row}>
          <span><strong>{name}</strong><span style={{ display: 'block', color: C.muted, fontSize: 13 }}>{detail}</span></span>
          <strong style={{ color: C.interactive }}>{metric}</strong>
        </div>
      ))}
    </section>
  );
}

import {
  ONLINE_HALAQAT, absenceMovement, balanceOf, cancelMovement, certificateText,
  initialCertificates, initialMovements, type Certificate, type Movement,
} from './balance';

export function BalancePanel() {
  const [moves, setMoves] = useState<Movement[]>(initialMovements);
  const add = (m: Movement) => setMoves([m, ...moves]);
  const nextId = moves.length + 100;
  return (
    <section aria-label="رصيد الحصص والإلغاء والغياب" style={card}>
      <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>رصيد الحصص والإلغاء والغياب</h2>
      <p style={{ margin: '4px 0 8px', color: C.muted, fontSize: 14 }}>
        الرصيد سجل حركات لا يُعدل مباشرة. إلغاء قبل ١٢ ساعة يسترد، والمتأخر والغياب بلا عذر يخصمان، والغياب بعذر له تعويض.
      </p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
        <span style={chip('#eef2ef', C.text)}>يوسف أحمد: {balanceOf(moves, 'يوسف أحمد')} حصة متبقية</span>
        <span style={chip('#eef2ef', C.text)}>مريم خالد: {balanceOf(moves, 'مريم خالد')} حصة متبقية</span>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button onClick={() => add(cancelMovement('يوسف أحمد', 24, nextId))} style={{ ...btn, border: hairline, background: C.surface }}>محاكاة إلغاء مبكر</button>
        <button onClick={() => add(cancelMovement('يوسف أحمد', 3, nextId))} style={{ ...btn, border: hairline, background: C.surface }}>محاكاة إلغاء متأخر</button>
        <button onClick={() => add(absenceMovement('مريم خالد', true, nextId))} style={{ ...btn, border: hairline, background: C.surface }}>غياب بعذر</button>
        <button onClick={() => add(absenceMovement('مريم خالد', false, nextId))} style={{ ...btn, border: hairline, background: C.surface }}>غياب بلا عذر</button>
      </div>
      {moves.slice(0, 8).map((m) => (
        <div key={m.id} style={row}>
          <span><strong>{m.student} — {m.kind}</strong><span style={{ display: 'block', color: C.muted, fontSize: 13 }}>{m.note}</span></span>
          <strong style={{ color: m.delta < 0 ? C.danger : C.success }}>{m.delta > 0 ? `+${m.delta}` : m.delta}</strong>
        </div>
      ))}
    </section>
  );
}

export function CertificatesPanel() {
  const [certs, setCerts] = useState<Certificate[]>(initialCertificates);
  const issue = (i: number) => {
    const c = { ...certs[i], issued: true };
    setCerts(certs.map((x, j) => (j === i ? c : x)));
    const url = URL.createObjectURL(new Blob([certificateText(c)], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = `certificate-${c.student}.txt`; a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <section aria-label="شهادات واختبارات أجزاء" style={card}>
      <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>اختبارات أجزاء وشهادات</h2>
      {certs.map((c, i) => (
        <div key={c.student + c.scope} style={row}>
          <span><strong>{c.student}</strong><span style={{ display: 'block', color: C.muted, fontSize: 13 }}>{c.scope} · {c.grade}</span></span>
          {c.issued
            ? <span style={chip('#f7ecd2', '#8a6d2f')}>شهادة صادرة ✓</span>
            : <button onClick={() => issue(i)} style={{ ...btn, border: 0, background: C.interactive, color: '#fff' }}>إصدار الشهادة</button>}
        </div>
      ))}
    </section>
  );
}

export function SupervisionPanel() {
  const [audit, setAudit] = useState<string[]>(['أمس: دخول مشرف لحلقة الضحى — موثق']);
  return (
    <section aria-label="إشراف الحلقات الأونلاين" style={card}>
      <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>إشراف الحلقات الأونلاين</h2>
      <p style={{ margin: '4px 0 8px', color: C.muted, fontSize: 14 }}>
        رابط المحفّظ الثابت بوابة دخول لا إذن دخول — الدخول بتوكن Daily مؤقت بعد التحقق من الحساب والدور، ودخول المشرف موثق في سجل التدقيق.
      </p>
      {ONLINE_HALAQAT.map((h) => (
        <div key={h.name} style={row}>
          <span><strong>{h.name}</strong><span style={{ display: 'block', color: C.muted, fontSize: 13 }}>{h.teacher} · {h.time} · {h.present}</span></span>
          <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={chip(h.state === 'حية الآن' ? '#e9f4ee' : '#eef2ef', h.state === 'حية الآن' ? C.success : C.muted)}>{h.state}</span>
            <button onClick={() => setAudit([`الآن: دخول مشرف إلى ${h.name} بتوكن مؤقت — موثق`, ...audit])}
              style={{ ...btn, border: 0, background: C.interactive, color: '#fff' }}>دخول مشرف</button>
          </span>
        </div>
      ))}
      <h3 style={{ fontSize: 17, margin: '18px 0 0' }}>سجل تدقيق الإشراف</h3>
      {audit.map((a) => <div key={a} style={row}><span>{a}</span></div>)}
    </section>
  );
}
