import { createPortal } from 'react-dom'
import { useEffect, useRef, useState } from 'react'
import { Languages } from 'lucide-react'
import type { Language } from '../i18n'

export default function LanguagePicker({language,setLanguage}:{language:Language;setLanguage:(value:Language)=>void}){
 const [open,setOpen]=useState(false)
 const [position,setPosition]=useState({left:12,top:64,width:220})
 const triggerRef=useRef<HTMLButtonElement>(null)
 useEffect(()=>{const close=()=>setOpen(false);window.addEventListener('ward-close-language-picker',close);return()=>window.removeEventListener('ward-close-language-picker',close)},[])
 useEffect(()=>{if(!open)return;const rect=triggerRef.current?.getBoundingClientRect();if(rect){const width=Math.min(220,window.innerWidth-24);setPosition({left:Math.min(Math.max(12,rect.left+rect.width/2-width/2),window.innerWidth-width-12),top:window.innerWidth<=640?64:rect.bottom+8,width})}const onKey=(event:KeyboardEvent)=>{if(event.key==='Escape')setOpen(false)};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey)},[open])
 return <><button ref={triggerRef} className="top-translate-toggle" type="button" aria-label={language==='ar'?'Switch language to English':'تغيير اللغة إلى العربية'} title={language==='ar'?'Switch language to English':'تغيير اللغة إلى العربية'} aria-expanded={open} onClick={()=>setOpen(value=>!value)}><Languages size={20} strokeWidth={1.7}/></button>{open&&createPortal(<div className="notification-popover language-popover" role="group" aria-label={language==='ar'?'اختيار اللغة':'Choose language'} style={{position:'fixed',left:position.left,top:position.top,right:'auto',insetInline:'auto',width:position.width,maxWidth:'calc(100vw - 24px)',boxSizing:'border-box',zIndex:1401}}><b>{language==='ar'?'لغة التطبيق':'App language'}</b><button type="button" aria-pressed={language==='ar'} onClick={()=>{setLanguage('ar');setOpen(false)}}>العربية</button><button type="button" aria-pressed={language==='en'} onClick={()=>{setLanguage('en');setOpen(false)}}>English</button></div>,document.body)}</>
}
