import React, { Component, useEffect, useState, type ErrorInfo, type ReactNode } from 'react'
import ReactDOM from 'react-dom/client'
import { createPortal } from 'react-dom'
import { BrowserRouter, useLocation } from 'react-router-dom'
import App from './App'
import './styles.css'
import './design-system.css'
import './bottom-sheet-standard.css'
import { recordSafeMonitoringEvent } from './lib/safe-monitoring.mjs'

class AppErrorBoundary extends Component<{children:ReactNode},{error:Error|null}> {
  state={error:null as Error|null}
  static getDerivedStateFromError(error:Error){return {error}}
  componentDidCatch(error:Error,info:ErrorInfo){recordSafeMonitoringEvent({kind:'client_error',pathname:window.location.pathname,release:document.documentElement.dataset.release||'unknown'});console.error('[Wird Academy render error]',error,info.componentStack)}
  render(){
    if(this.state.error)return <main dir="rtl" lang="ar" style={{minHeight:'100vh',display:'grid',placeItems:'center',padding:24,background:'#f7f5ee',fontFamily:'Arial,sans-serif',color:'#263b33'}}>
      <section style={{width:'min(560px,100%)',padding:28,border:'1px solid #e5e8e1',borderRadius:18,background:'#fff',textAlign:'center',boxShadow:'0 16px 48px #172b2414'}}>
        <h1 style={{margin:'0 0 12px'}}>وِرد أكاديمي</h1>
        <h2 style={{fontSize:20}}>حصل خطأ أثناء تحميل الصفحة</h2>
        <p style={{lineHeight:1.8,color:'#66736c'}}>لم تختفِ الصفحة بصمت. أعد تحميلها، وإذا استمرت المشكلة أرسل تفاصيل الخطأ للدعم.</p>
        <details style={{textAlign:'right',margin:'18px 0',fontSize:12,color:'#8a4c37'}}><summary>تفاصيل تقنية</summary><pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{this.state.error.message}</pre></details>
        <button onClick={()=>window.location.reload()} style={{border:0,borderRadius:10,padding:'12px 24px',background:'#174f43',color:'#fff',fontSize:15,cursor:'pointer'}}>إعادة تحميل الصفحة</button>
      </section>
    </main>
    return this.props.children
  }
}

function FormPresentationPolicy(){
  useEffect(()=>{
    const selector='details.form-disclosure';
    const previousBodyOverflow=document.body.style.overflow;
    const apply=()=>{
      const sheets=Array.from(document.querySelectorAll<HTMLDetailsElement>(selector));
      sheets.forEach((details)=>{
        const form=details.querySelector<HTMLFormElement>(':scope > form,:scope > .panel form');
        if(form){
          const scrollSurface=(form.parentElement?.classList.contains('panel')?form.parentElement:form) as HTMLElement;
          const controls=form.querySelectorAll('input:not([type="hidden"]),select,textarea,button[type="submit"]');
          // Compact forms use bounded Bottom Sheets; crowded editors become dedicated page surfaces.
          details.dataset.os223Presentation=form.dataset.os223ForceSheet||controls.length<7?'sheet':'page';
          if(details.dataset.os223Bound!=='true'){
            details.dataset.os223Bound='true';
            let touchStartY=0;
            let touchStartScroll=0;
            scrollSurface.addEventListener('touchstart',(event)=>{
              const touch=(event as TouchEvent).touches[0];
              if(!touch)return;
              touchStartY=touch.clientY;
              touchStartScroll=scrollSurface.scrollTop;
            },{passive:true});
            scrollSurface.addEventListener('touchend',(event)=>{
              const touch=(event as TouchEvent).changedTouches[0];
              if(!touch)return;
              const delta=touch.clientY-touchStartY;
              if(details.dataset.os223Presentation==='sheet'&&delta>90&&touchStartScroll<=0&&scrollSurface.scrollTop<=0)details.open=false;
            },{passive:true});
          }
        }
      });
      // Free-form text follows the first strong character; identifiers and numeric/date fields keep their stable LTR direction.
      document.querySelectorAll<HTMLInputElement>('input:not([type="hidden"]):not([type="email"]):not([type="password"]):not([type="number"]):not([type="tel"]):not([type="url"]):not([type="date"]):not([type="time"]):not([type="datetime-local"]):not([type="month"]):not([type="week"]):not([type="color"]):not([type="range"]):not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]):not([type="file"]),textarea,[contenteditable="true"][data-user-content]').forEach((field)=>{
        if(!field.hasAttribute('dir'))field.setAttribute('dir','auto');
      });
      const drawer=document.querySelector('#academy-drawer.sidebar.open');
      const profile=document.querySelector('.profile-edit-bottom-sheet');
      const lesson=document.querySelector('.lesson-bottom-sheet[open]');
      const hasModal=sheets.some(details=>details.open)||Boolean(drawer)||Boolean(profile)||Boolean(lesson);
      document.body.style.overflow=hasModal?'hidden':previousBodyOverflow;
    };
    apply();
    const observer=new MutationObserver(apply);
    observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','class']});
    const onBackdropClick=(event:MouseEvent)=>{
      const target=event.target;
      if(!(target instanceof HTMLDetailsElement)||!target.matches(selector)||!target.open)return;
      const open=Array.from(document.querySelectorAll<HTMLDetailsElement>(selector+'[open]'));
      const top=open[open.length-1];
      if(top===target)target.open=false;
    };
    document.addEventListener('click',onBackdropClick);
    return()=>{
      observer.disconnect();
      document.removeEventListener('click',onBackdropClick);
      document.body.style.overflow=previousBodyOverflow;
    };
  },[]);
  return null;
}

function OverlayFocusPolicy(){
  useEffect(()=>{
    const layerSelector='#academy-drawer.sidebar.open,.notification-popover,details.form-disclosure[open],.profile-edit-bottom-sheet,.lesson-bottom-sheet[open]';
    const modalSelector='#academy-drawer.sidebar.open,details.form-disclosure[open],.profile-edit-bottom-sheet,.lesson-bottom-sheet[open]';
    const focusable='a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])';
    const restoreTargets=new WeakMap<HTMLElement,HTMLElement|null>();
    let activeLayers:HTMLElement[]=[];
    const visible=(element:HTMLElement)=>{
      const rect=element.getBoundingClientRect(),style=getComputedStyle(element);
      return rect.width>0&&rect.height>0&&style.display!=='none'&&style.visibility!=='hidden'&&element.getAttribute('aria-hidden')!=='true';
    };
    const getLayers=()=>Array.from(document.querySelectorAll(layerSelector))
      .filter((element):element is HTMLElement=>element instanceof HTMLElement&&visible(element))
      .sort((a,b)=>(Number.parseInt(getComputedStyle(a).zIndex,10)||0)-(Number.parseInt(getComputedStyle(b).zIndex,10)||0));
    const firstTarget=(layer:HTMLElement)=>{
      const target=Array.from(layer.querySelectorAll(focusable)).find((element):element is HTMLElement=>element instanceof HTMLElement&&visible(element));
      return target||layer;
    };
    const sync=()=>{
      const next=getLayers();
      for(const layer of next){
        if(activeLayers.includes(layer))continue;
        restoreTargets.set(layer,document.activeElement instanceof HTMLElement?document.activeElement:null);
        if(layer.matches('details.form-disclosure[open]')){
          const summary=layer.querySelector('summary');
          layer.setAttribute('role','dialog');
          layer.setAttribute('aria-modal','true');
          if(!layer.hasAttribute('aria-label'))layer.setAttribute('aria-label',summary?.textContent?.trim()||'Form');
          if(!layer.hasAttribute('tabindex'))layer.setAttribute('tabindex','-1');
        }
        if(layer.matches('.profile-edit-bottom-sheet,.lesson-bottom-sheet[open]')){
          if(!layer.hasAttribute('role'))layer.setAttribute('role','dialog');
          if(!layer.hasAttribute('aria-modal'))layer.setAttribute('aria-modal','true');
          if(!layer.hasAttribute('tabindex'))layer.setAttribute('tabindex','-1');
        }
        if(layer.matches('.notification-popover')){
          if(!layer.hasAttribute('role'))layer.setAttribute('role','dialog');
          if(!layer.hasAttribute('aria-modal'))layer.setAttribute('aria-modal','false');
        }
        if(layer.matches(modalSelector)||layer.matches('.notification-popover')){
          requestAnimationFrame(()=>{if(layer.isConnected&&getLayers()[getLayers().length-1]===layer)firstTarget(layer).focus({preventScroll:true})});
        }
      }
      for(const layer of activeLayers){
        if(next.includes(layer))continue;
        const opener=restoreTargets.get(layer);
        const top=next[next.length-1];
        if(opener?.isConnected&&(!top||top.contains(opener)))requestAnimationFrame(()=>opener.focus({preventScroll:true}));
      }
      activeLayers=next;
    };
    const onKeyDown=(event:KeyboardEvent)=>{
      if(event.key!=='Tab')return;
      const layers=getLayers();
      const top=layers[layers.length-1];
      if(!top||!top.matches(modalSelector))return;
      const items=Array.from(top.querySelectorAll(focusable)).filter((element):element is HTMLElement=>element instanceof HTMLElement&&visible(element));
      if(!items.length){event.preventDefault();top.focus();return}
      const first=items[0],last=items[items.length-1],current=document.activeElement;
      if(event.shiftKey&&(current===first||!top.contains(current))){event.preventDefault();last.focus()}
      else if(!event.shiftKey&&(current===last||!top.contains(current))){event.preventDefault();first.focus()}
    };
    const onFocusIn=(event:FocusEvent)=>{
      const layers=getLayers();
      const top=layers[layers.length-1];
      if(top?.matches(modalSelector)&&event.target instanceof Node&&!top.contains(event.target))firstTarget(top).focus({preventScroll:true});
    };
    const observer=new MutationObserver(sync);
    observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','class','style','aria-hidden','aria-expanded']});
    document.addEventListener('keydown',onKeyDown,true);
    document.addEventListener('focusin',onFocusIn,true);
    sync();
    return()=>{
      observer.disconnect();
      document.removeEventListener('keydown',onKeyDown,true);
      document.removeEventListener('focusin',onFocusIn,true);
    };
  },[]);
  return null;
}


function PwaRuntime(){
  useEffect(()=>{
    const release=document.querySelector('meta[name="wird-release"]')?.getAttribute('content')||'unknown';
    const capture=(kind:'client_error'|'unhandled_rejection'|'health_check')=>recordSafeMonitoringEvent({kind,pathname:window.location.pathname,release:document.documentElement.dataset.release||release});
    fetch('/version.json',{cache:'no-store'}).then(response=>response.ok?response.json():Promise.reject()).then(data=>{if(data.sha){document.documentElement.dataset.release=String(data.sha);capture('health_check')}}).catch(()=>{});
    capture('health_check');
    const onError=()=>capture('client_error');
    const onRejection=()=>capture('unhandled_rejection');
    window.addEventListener('error',onError);
    window.addEventListener('unhandledrejection',onRejection);
    if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js',{scope:'/'}).catch(()=>{});
    const id='wird-offline-status';
    const update=()=>{
      let banner=document.getElementById(id);
      if(!navigator.onLine){
        if(!banner){banner=document.createElement('div');banner.id=id;banner.setAttribute('role','status');banner.style.cssText='position:fixed;z-index:99999;inset-inline:12px;bottom:calc(76px + env(safe-area-inset-bottom));margin:auto;width:max-content;max-width:calc(100% - 24px);padding:10px 16px;border-radius:999px;background:#173e35;color:#fff;font:600 12px/1.5 Arial,sans-serif;box-shadow:0 8px 28px #0002';document.body.appendChild(banner)}
        const en=localStorage.getItem('ward-language-v1')==='en';
        banner.textContent=en?'Offline — private data and writes are unavailable':'أنت غير متصل — البيانات الخاصة والكتابة غير متاحة';
      }else banner?.remove();
    };
    window.addEventListener('online',update);window.addEventListener('offline',update);update();
    return()=>{window.removeEventListener('online',update);window.removeEventListener('offline',update);window.removeEventListener('error',onError);window.removeEventListener('unhandledrejection',onRejection);document.getElementById(id)?.remove()};
  },[]);
  return null;
}

function ReleaseHealth(){
  const location=useLocation();
  const [release,setRelease]=useState({version:'…',sha:'…'});
  const [drawer,setDrawer]=useState<HTMLElement|null>(null);
  useEffect(()=>{let active=true;fetch('/version.json',{cache:'no-store'}).then(r=>r.ok?r.json():Promise.reject()).then(data=>{if(active)setRelease({version:String(data.version||'unknown'),sha:String(data.sha||'unknown')})}).catch(()=>{if(active)setRelease({version:'unknown',sha:'unavailable'})});return()=>{active=false}},[]);
  useEffect(()=>{
    const existing=document.querySelector<HTMLElement>('#academy-drawer');
    if(existing){setDrawer(existing);return}
    const observer=new MutationObserver(()=>{
      const target=document.querySelector<HTMLElement>('#academy-drawer');
      if(target){setDrawer(target);observer.disconnect()}
    });
    observer.observe(document.body,{childList:true,subtree:true});
    return()=>observer.disconnect();
  },[]);
  if(!location.pathname.startsWith('/admin')||!drawer)return null;
  const en=document.documentElement.lang==='en';
  return createPortal(<aside className="drawer-release-status" aria-label={en?'Release status':'حالة الإصدار'} style={{position:'static',display:'block',margin:'8px 12px 12px',padding:'7px 9px',borderRadius:9,background:'var(--ui-surface,#fffefa)',border:'1px solid var(--ui-border,#e6e8df)',color:'var(--card-text,#263b34)',fontSize:12,direction:'ltr',maxWidth:'calc(100% - 24px)',overflowWrap:'anywhere'}}>{en?'Release':'الإصدار'} v{release.version} · {release.sha.slice(0,8)} · {en?'Static app OK':'الواجهة سليمة'}</aside>,drawer);
}

const root=document.getElementById('root')
if(root)ReactDOM.createRoot(root).render(<React.StrictMode><AppErrorBoundary><BrowserRouter><PwaRuntime/><ReleaseHealth/><FormPresentationPolicy/><OverlayFocusPolicy/><App/></BrowserRouter></AppErrorBoundary></React.StrictMode>)
