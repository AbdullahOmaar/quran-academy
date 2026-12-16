import React, { Component, useEffect, type ErrorInfo, type ReactNode } from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './styles.css'
import './design-system.css'
import './bottom-sheet-standard.css'

class AppErrorBoundary extends Component<{children:ReactNode},{error:Error|null}> {
  state={error:null as Error|null}
  static getDerivedStateFromError(error:Error){return {error}}
  componentDidCatch(error:Error,info:ErrorInfo){console.error('[Wird Academy render error]',error,info.componentStack)}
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
        const form=details.querySelector(':scope > form');
        if(!form)return;
        const controls=form.querySelectorAll('input:not([type="hidden"]),select,textarea,button[type="submit"]');
        // Five-field workflows (e.g. rescheduling a class) still fit a bounded, internally scrollable sheet.
        // Reserve the dedicated full-page editor for genuinely crowded forms with seven or more controls.
        details.dataset.os223Presentation=controls.length>=7?'page':'sheet';
        if(details.dataset.os223Bound==='true')return;
        details.dataset.os223Bound='true';
        let touchStartY=0;
        let touchStartScroll=0;
        form.addEventListener('touchstart',(event)=>{
          const touch=(event as TouchEvent).touches[0];
          if(!touch)return;
          touchStartY=touch.clientY;
          touchStartScroll=form.scrollTop;
        },{passive:true});
        form.addEventListener('touchend',(event)=>{
          const touch=(event as TouchEvent).changedTouches[0];
          if(!touch)return;
          const delta=touch.clientY-touchStartY;
          if(details.dataset.os223Presentation==='sheet'&&delta>90&&touchStartScroll<=0&&form.scrollTop<=0){
            details.open=false;
          }
        },{passive:true});
      });
      const hasOpenSheet=sheets.some((details)=>details.open);
      document.body.style.overflow=hasOpenSheet?'hidden':previousBodyOverflow;
    };
    apply();
    const observer=new MutationObserver(apply);
    observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
    const onBackdropClick=(event:MouseEvent)=>{
      const target=event.target;
      if(target instanceof HTMLDetailsElement&&target.matches(selector)&&target.open)target.open=false;
    };
    const onKeyDown=(event:KeyboardEvent)=>{
      if(event.key!=='Escape')return;
      const openSheets=Array.from(document.querySelectorAll<HTMLDetailsElement>(selector+'[open]'));
      openSheets[openSheets.length-1]?.removeAttribute('open');
    };
    document.addEventListener('click',onBackdropClick);
    document.addEventListener('keydown',onKeyDown);
    return ()=>{
      observer.disconnect();
      document.removeEventListener('click',onBackdropClick);
      document.removeEventListener('keydown',onKeyDown);
      document.body.style.overflow=previousBodyOverflow;
    };
  },[]);
  return null;
}

const root=document.getElementById('root')
if(root)ReactDOM.createRoot(root).render(<React.StrictMode><AppErrorBoundary><BrowserRouter><FormPresentationPolicy/><App/></BrowserRouter></AppErrorBoundary></React.StrictMode>)
