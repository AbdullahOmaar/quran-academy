import { useState } from 'react';
import { tokens } from '../tokens';
import { signIn } from '../data/backend';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true); setError('');
    try {
      const session = await signIn(email, password);
      sessionStorage.setItem('wird-token', session.access_token);
      setDone(true);
    } catch {
      setError('بيانات الدخول غير صحيحة، راجع البريد وكلمة السر');
    } finally { setBusy(false); }
  }

  return (
    <main dir="rtl" style={{ minHeight: '100dvh', background: tokens.color.canvas, fontFamily: tokens.font.ui, display: 'grid', placeItems: 'center', padding: 16 }}>
      <section style={{ width: '100%', maxWidth: 400, background: tokens.color.surface, border: `1px solid ${tokens.color.border}`, borderRadius: tokens.radius.card, padding: 28 }}>
        <div style={{ fontSize: 34, fontWeight: 700, color: tokens.color.primary }}>وِرد<span style={{ color: tokens.color.gold }}>.</span></div>
        <p style={{ color: tokens.color.muted, fontSize: 14 }}>ادخل برقم التليفون أو البريد الإلكتروني</p>
        {done ? <p role="status" style={{ color: tokens.color.success, fontWeight: 600 }}>تم تسجيل الدخول بنجاح</p> : <>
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
