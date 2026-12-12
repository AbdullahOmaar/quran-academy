import { useState } from 'react';
import { tokens } from '../tokens';
import { signIn, sendPhoneOtp, verifyPhoneOtp } from '../data/auth';
import { getAppContext } from '../data/learning';

export default function Login() {
  const [identifier,setIdentifier]=useState('');
  const [password,setPassword]=useState('');
  const [code,setCode]=useState('');
  const [otpSent,setOtpSent]=useState(false);
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const isPhone=/^\+[1-9]\d{7,14}$/.test(identifier.trim());
  async function submit() {
    setBusy(true);setError('');
    try {
      if(isPhone&&otpSent) {
        if(!/^\d{4,8}$/.test(code.trim()))throw new Error('اكتب رمز التحقق المرسل إلى هاتفك.');
        const session=await verifyPhoneOtp(identifier,code);
        sessionStorage.setItem('wird-token',session.access_token);
        localStorage.setItem('werd_access_token',session.access_token);
        const context=await getAppContext();
        window.location.href=context.role==='owner'||context.role==='admin'?'?admin-operations':context.role==='teacher'?'?profiles&role=teacher':context.role==='student'?'?student-home':context.role==='guardian'?'?guardian':'?account';
        return;
      }
      if(!identifier.trim())throw new Error('اكتب رقم الهاتف أو البريد الإلكتروني.');
      if(isPhone&&!password) {
        await sendPhoneOtp(identifier);setOtpSent(true);return;
      }
      if(password.length<6)throw new Error('كلمة المرور يجب ألا تقل عن ٦ أحرف.');
      const session=await signIn(identifier,password);
      sessionStorage.setItem('wird-token',session.access_token);
      localStorage.setItem('werd_access_token',session.access_token);
      const context=await getAppContext();
      window.location.href=context.role==='owner'||context.role==='admin'?'?admin-operations':context.role==='teacher'?'?profiles&role=teacher':context.role==='student'?'?student-home':context.role==='guardian'?'?guardian':'?account';
    } catch(e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }
  return (
    <main dir="rtl" style={{minHeight:'100dvh',background:tokens.color.canvas,fontFamily:tokens.font.ui,display:'grid',placeItems:'center',padding:16}}>
      <section style={{width:'100%',maxWidth:400,background:tokens.color.surface,border:'1px solid '+tokens.color.border,borderRadius:tokens.radius.card,padding:28}}>
        <div style={{fontSize:34,fontWeight:700,color:tokens.color.primary}}>وِرد<span style={{color:tokens.color.gold}}>.</span></div>
        <p style={{color:tokens.color.muted,fontSize:14}}>ادخل برقم الهاتف أو البريد الإلكتروني — لا يوجد تسجيل ذاتي.</p>
        <label style={{display:'block',fontSize:14,marginTop:18}}>رقم الهاتف أو البريد الإلكتروني
          <input value={identifier} onChange={e=>{setIdentifier(e.target.value);setOtpSent(false);setCode('');}} dir="ltr" autoComplete="username" style={{display:'block',width:'100%',height:44,marginTop:6,borderRadius:tokens.radius.button,border:'1px solid '+tokens.color.border,padding:'0 12px',fontSize:15,boxSizing:'border-box'}}/>
        </label>
        {isPhone&&otpSent?<label style={{display:'block',fontSize:14,marginTop:14}}>رمز التحقق
          <input value={code} onChange={e=>setCode(e.target.value)} inputMode="numeric" autoComplete="one-time-code" dir="ltr" style={{display:'block',width:'100%',height:44,marginTop:6,borderRadius:tokens.radius.button,border:'1px solid '+tokens.color.border,padding:'0 12px',fontSize:15,boxSizing:'border-box'}}/>
        </label>:!isPhone?<label style={{display:'block',fontSize:14,marginTop:14}}>كلمة المرور
          <input type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" style={{display:'block',width:'100%',height:44,marginTop:6,borderRadius:tokens.radius.button,border:'1px solid '+tokens.color.border,padding:'0 12px',fontSize:15,boxSizing:'border-box'}}/>
        </label>:null}
        {error&&<p role="alert" style={{color:tokens.color.danger,fontSize:14}}>{error}</p>}
        <button onClick={submit} disabled={busy} style={{width:'100%',height:48,marginTop:20,border:0,borderRadius:tokens.radius.button,background:tokens.color.interactive,color:'#fff',fontSize:16,fontWeight:600,cursor:'pointer'}}>{busy?'جارٍ التحقق…':isPhone&&otpSent?'تأكيد الرمز':isPhone?'إرسال رمز الهاتف':'تسجيل الدخول'}</button>
        {isPhone&&otpSent&&<button onClick={()=>{setOtpSent(false);setCode('');}} style={{width:'100%',height:42,marginTop:8,border:'1px solid '+tokens.color.border,borderRadius:10,background:'transparent',color:tokens.color.text}}>تغيير الرقم</button>}
      </section>
    </main>
  );
}
