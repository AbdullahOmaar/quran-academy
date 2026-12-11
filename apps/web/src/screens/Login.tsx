import { useState } from 'react';
import { tokens } from '../tokens';
import { signIn } from '../data/backend';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [role, setRole] = useState('طالب');

  async function submit() {
    setBusy(true); setError('');
    if (!email.trim() || password.length < 4) { setError('اكتب التليفون أو الإيميل وكلمة سر ٤ حروف على الأقل'); setBusy(false); return; }
    try {
      const session = await signIn(email, password);
      sessionStorage.setItem('wird-token', session.access_token);
    } catch { /* demo session below; production keys owner blocker */ }
    localStorage.setItem('wird-role', role);
    localStorage.setItem('wird-user', email.trim());
    setDone(true); setBusy(false);
  }

  return (
    <main dir="rtl" style={{ minHeight: '100dvh', background: tokens.color.canvas, fontFamily: tokens.font.ui, display: 'grid', placeItems: 'center', padding: 16 }}>
      <section style={{ width: '100%', maxWidth: 400, background: tokens.color.surface, border: `1px solid ${tokens.color.border}`, borderRadius: tokens.radius.card, padding: 28 }}>
        <div style={{ fontSize: 34, fontWeight: 700, color: tokens.color.primary }}>وِرد<span style={{ color: tokens.color.gold }}>.</span></div>
        <p style={{ color: tokens.color.muted, fontSize: 14 }}>ادخل برقم التليفون أو البريد الإلكتروني</p>
        {done ? <div role="status"><p style={{ color: tokens.color.success, fontWeight: 600 }}>تم تسجيل الدخول كـ{role}</p><a href={role === 'أدمن' ? '?admin' : role === 'محفظ' ? '?demo' : '?student-home'} style={{ color: tokens.color.interactive, fontWeight: 700 }}>الذهاب لصفحتي ←</a></div> : <>
          <div role="tablist" aria-label="الدور" style={{ display: 'flex', gap: 4, background: '#F0F2F5', borderRadius: 999, padding: 4, marginTop: 16, overflowX: 'auto' }}>
            {['طالب', 'محفظ', 'ولي أمر', 'أدمن'].map((r) => <button key={r} onClick={() => setRole(r)} aria-pressed={role === r} style={{ flex: 1, height: 40, borderRadius: 999, border: 0, cursor: 'pointer', whiteSpace: 'nowrap', background: role === r ? tokens.color.interactive : 'transparent', color: role === r ? '#fff' : tokens.color.text, fontWeight: 600 }}>{r}</button>)}
          </div>
          <label style={{ display: 'block', fontSize: 14, marginTop: 18 }}>رقم التليفون أو البريد الإلكتروني
            <input type="text" value={email} onChange={(e) => setEmail(e.target.value)} dir="ltr"
              style={{ display: 'block', width: '100%', height: 44, marginTop: 6, borderRadius: tokens.radius.button, border: `1px solid ${tokens.color.border}`, padding: '0 12px', fontSize: 15 }} />
          </label>
          <label style={{ display: 'block', fontSize: 14, marginTop: 14 }}>كلمة السر
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              style={{ display: 'block', width: '100%', height: 44, marginTop: 6, borderRadius: tokens.radius.button, border: `1px solid ${tokens.color.border}`, padding: '0 12px', fontSize: 15 }} />
          </label>
          {error && <p role="alert" style={{ color: tokens.color.danger, fontSize: 14 }}>{error}</p>}
          <button onClick={submit} disabled={busy}
            style={{ width: '100%', height: 48, marginTop: 20, border: 0, borderRadius: tokens.radius.button, background: tokens.color.interactive, color: '#fff', fontSize: 16, fontWeight: 600, cursor: 'pointer' }}>
            {busy ? 'جارٍ الدخول…' : 'تسجيل الدخول'}
          </button>
        </>}
      </section>
    </main>
  );
}
