import React, { Component, type ErrorInfo, type ReactNode } from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './styles.css'
import './design-system.css'
import './direction.css'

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

const root=document.getElementById('root')
if(root)ReactDOM.createRoot(root).render(<React.StrictMode><AppErrorBoundary><BrowserRouter><App/></BrowserRouter></AppErrorBoundary></React.StrictMode>)
