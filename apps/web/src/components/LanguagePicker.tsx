import { useEffect, useState } from 'react'
import { Languages } from 'lucide-react'
import type { Language } from '../i18n'

export default function LanguagePicker({language,setLanguage}:{language:Language;setLanguage:(value:Language)=>void}){
 const [open,setOpen]=useState(false)
 useEffect(()=>{const close=()=>setOpen(false);window.addEventListener('ward-close-language-picker',close);return()=>window.removeEventListener('ward-close-language-picker',close)},[])
 useEffect(()=>{if(!open)return;const onKey=(event:KeyboardEvent)=>{if(event.key==='Escape')setOpen(false)};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey)},[open])
 return <><button className="top-translate-toggle" type="button" aria-label={language==='ar'?'Switch language to English':'تغيير اللغة إلى العربية'} title={language==='ar'?'Switch language to English':'تغيير اللغة إلى العربية'} aria-expanded={open} onClick={()=>setOpen(value=>!value)}><Languages size={20} strokeWidth={1.7}/></button>{open&&<div className="notification-popover language-popover" role="group" aria-label={language==='ar'?'اختيار اللغة':'Choose language'}><b>{language==='ar'?'لغة التطبيق':'App language'}</b><button type="button" aria-pressed={language==='ar'} onClick={()=>{setLanguage('ar');setOpen(false)}}>العربية</button><button type="button" aria-pressed={language==='en'} onClick={()=>{setLanguage('en');setOpen(false)}}>English</button></div>}</>
}
