import { useEffect, useState } from 'react';
import { tokens } from '../tokens';
import { getAppContext, type AppContext } from '../data/learning';
import { profileEntryRoute } from '../domain/profile-routing';
export const SURAHS = ['الفاتحة', 'البقرة', 'الكهف', 'يس', 'الملك'];
const ITEMS = [['⌂','الرئيسية','./'],['◉','المحفّظون','?demo'],['▤','سجل الورد','?wird-record'],['◎','حسابي','?account']];
const TOP_LINKS = [['التقويم','?calendar'],['التقييمات','?evaluations'],['المحادثات','?chat']];
export default function Shell({profileTheme}:{profileTheme?:'light'|'dark'}={}) {
  const [context,setContext]=useState<AppContext|null>(null);
  const [identityState,setIdentityState]=useState<'loading'|'ready'|'signed-out'|'unavailable'>('loading');
  useEffect(()=>{
    let active=true;
    const access=sessionStorage.getItem('wird-token')||localStorage.getItem('werd_access_token');
    if(!access){setIdentityState('signed-out');return;}
    getAppContext().then(value=>{if(!active)return;setContext(value);setIdentityState('ready');})
      .catch(()=>{if(active)setIdentityState('unavailable');});
    return()=>{active=false;};
  },[]);
  const dark=profileTheme==='dark';
  const shellSurface=profileTheme?(dark?'#242526':'#FFFFFF'):'#fff';
  const shellText=profileTheme?(dark?'#E4E6EB':'#050505'):tokens.color.text;
  const shellMuted=profileTheme?(dark?'#B0B3B8':'#65676B'):tokens.color.muted;
  const shellBorder=profileTheme?(dark?'#3E4042':'#CED0D4'):tokens.color.border;
  const shellBlue=profileTheme?(dark?'#7CB7FF':'#0866FF'):tokens.color.interactive;
  const shellPrimary=profileTheme?'#0866FF':tokens.color.interactive;
  const shellSubtle=profileTheme?(dark?'#3A3B3C':'#E4E6EB'):tokens.color.ivory;
  const initials=(context?.displayName||'').trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('')||'و';
  const openProfile=()=>{
    const destination=profileEntryRoute(identityState,context?.role);
    if(destination)window.location.href=destination;
  };
  const profileLabel=identityState==='loading'?'جارٍ تحميل الحساب':identityState==='signed-out'||identityState==='unavailable'?'تسجيل الدخول':context?.role==='student'?'الملف الشخصي للطالب':context?.role==='teacher'?'الملف الشخصي للمعلم':'حسابي';
  return (
    <div className="wird-shell" dir="rtl" style={{ fontFamily: tokens.font.ui }}>
      <header style={{ position: 'fixed', top: 0, insetInline: 0, minHeight: 64, background: shellSurface, color:shellText, borderBottom: '1px solid '+shellBorder, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', zIndex: 20, boxSizing: 'border-box', gap: 12 }}>
        <a href="./" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', color: shellText, flexShrink: 0 }}>
          <img src="/profile.jpg" alt="" aria-hidden="true" style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }} />
          <strong>وِرد أكاديمي</strong>
        </a>
        <style>{'@media (max-width:820px){.wird-top-links{display:none!important}}'}</style>
        <nav aria-label="التنقل الرئيسي" style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          {TOP_LINKS.filter(([label])=>!((context?.role==='student'||context?.role==='teacher')&&label==='التقويم')).map(([label,href])=><a key={label} href={href} className="wird-top-links" style={{color:shellMuted,textDecoration:'none',fontWeight:600}}>{label}</a>)}
          {ITEMS.slice(0,3).map(([,label,href])=><a key={label} href={href} className="wird-top-links" style={{color:shellMuted,textDecoration:'none',fontWeight:600}}>{label}</a>)}
          <a href="?notifications" aria-label="الإشعارات" style={{ textDecoration: 'none',display:'grid',placeItems:'center',minWidth:44,minHeight:44,color:shellText }}>🔔</a>
          <button type="button" onClick={openProfile} disabled={identityState==='loading'} aria-label={profileLabel} title={profileLabel}
            style={{display:'inline-flex',alignItems:'center',gap:8,minHeight:44,minWidth:44,padding:'3px 8px',borderRadius:999,border:'1px solid '+shellBorder,background:shellSurface,color:shellBlue,fontFamily:'inherit',fontWeight:700,cursor:identityState==='loading'?'wait':'pointer',opacity:identityState==='loading' ? 0.65 : 1}}>
            {context?.avatarUrl?<img src={context.avatarUrl} alt="" style={{width:36,height:36,borderRadius:'50%',objectFit:'cover'}}/>:<span aria-hidden="true" style={{width:36,height:36,borderRadius:'50%',display:'grid',placeItems:'center',background:shellSubtle,color:shellBlue,fontSize:13}}>{identityState==='loading'?'…':initials}</span>}
            <span className="wird-avatar-label" style={{fontSize:13}}>{identityState==='loading'?'الحساب':'حسابي'}</span>
          </button>
          <style>{'@media(max-width:480px){.wird-avatar-label{display:none!important}}'}</style>
        </nav>
      </header>
      <nav aria-label="التنقل السفلي" style={{ position: 'fixed', bottom: 0, insetInline: 0, background: shellSurface, borderTop: '1px solid '+shellBorder, display: 'flex', justifyContent: 'space-around', padding: '12px 8px calc(12px + env(safe-area-inset-bottom))', zIndex: 20 }}>
        {ITEMS.map(([icon,label,href],i)=><a key={label} href={href} style={{ color: i===0?'#fff':shellMuted, background: i===0?shellPrimary:'transparent', borderRadius: 999, padding: '6px 14px', textDecoration: 'none', fontWeight: i===0?700:500, display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: 12, transition: 'all .25s' }}><span style={{ fontSize: 18 }}>{icon}</span>{label}</a>)}
      </nav>
    </div>
  );
}
