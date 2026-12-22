import { useEffect, useState } from 'react'
import { readLanguage } from '../i18n'

export default function ReleaseHealth({enabled}:{enabled:boolean}){
 const [release,setRelease]=useState({version:'…',sha:'…'});
 useEffect(()=>{
  if(!enabled)return;
  let active=true;
  fetch('/version.json',{cache:'no-store'}).then(response=>response.ok?response.json():Promise.reject()).then(data=>{if(active)setRelease({version:String(data.version||'unknown'),sha:String(data.sha||'unknown')})}).catch(()=>{if(active)setRelease({version:'unknown',sha:'unavailable'})});
  return()=>{active=false};
 },[enabled]);
 if(!enabled)return null;
 const en=readLanguage()==='en';
 return <aside className="drawer-release-status" aria-label={en?'Release status':'حالة الإصدار'} style={{position:'static',display:'block',margin:'8px 0 4px',padding:'7px 9px',borderRadius:9,background:'var(--ui-surface,#fffefa)',border:'1px solid var(--ui-border,#e6e8df)',color:'var(--card-text,#263b34)',fontSize:12,direction:'ltr',maxWidth:'100%',overflowWrap:'anywhere'}}>{en?'Release':'الإصدار'} v{release.version} · {release.sha.slice(0,8)} · {en?'Static app OK':'الواجهة سليمة'}</aside>;
}
