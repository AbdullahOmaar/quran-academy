const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
function config() { if (!url || !anon) throw new Error('إعدادات تسجيل الدخول غير مكتملة.'); return { url: url.replace(/\/$/, ''), anon }; }
export async function signIn(identifier: string, password: string) {
  const c=config(); const isPhone=/^\+[1-9]\d{7,14}$/.test(identifier.trim());
  const response=await fetch(c.url+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:c.anon,'Content-Type':'application/json'},body:JSON.stringify(isPhone?{phone:identifier.trim(),password}:{email:identifier.trim(),password})});
  const data=await response.json(); if(!response.ok)throw new Error(data.msg||data.message||'بيانات الدخول غير صحيحة.'); return data as {access_token:string;refresh_token:string};
}
export async function sendPhoneOtp(phone:string) {
  const c=config(); if(!/^\+[1-9]\d{7,14}$/.test(phone.trim()))throw new Error('اكتب رقم الهاتف بالصيغة الدولية.');
  const response=await fetch(c.url+'/auth/v1/otp',{method:'POST',headers:{apikey:c.anon,'Content-Type':'application/json'},body:JSON.stringify({phone:phone.trim(),create_user:false})});
  if(!response.ok){const data=await response.json();throw new Error(data.msg||data.message||'تعذر إرسال رمز التحقق.');}
}
export async function verifyPhoneOtp(phone:string,code:string) {
  const c=config();const response=await fetch(c.url+'/auth/v1/verify',{method:'POST',headers:{apikey:c.anon,'Content-Type':'application/json'},body:JSON.stringify({phone:phone.trim(),token:code.trim(),type:'sms'})});
  const data=await response.json();if(!response.ok)throw new Error(data.msg||data.message||'رمز التحقق غير صحيح.');return data as {access_token:string;refresh_token:string};
}
