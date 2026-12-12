import { useEffect, useState } from 'react';
import { tokens } from '../tokens';
import Shell from './Shell';
import { getAppContext, listNotifications, markAllNotificationsRead, markNotificationRead, type AppContext, type AppNotification } from '../data/learning';

const PAGES = {
  settings: { title: 'إعدادات الحساب', items: ['التليفون والإيميل مربوطان بالحساب', 'لغة الواجهة: العربية', 'إشعارات واتساب ولي الأمر: مفعّلة'] },
  help: { title: 'المساعدة والدعم', items: ['تحديد المستوى يتم بترتيب الأدمن', 'سياسة الإلغاء: قبل ١٢ ساعة يرجع الرصيد', 'تواصل مع إدارة الأكاديمية من حسابك'] },
} as const;

export default function Secondary({ page }: { page: 'notifications' | keyof typeof PAGES }) {
  const [context,setContext]=useState<AppContext|null>(null);
  const [items,setItems]=useState<AppNotification[]>([]);
  const [loading,setLoading]=useState(page==='notifications');
  const [error,setError]=useState('');
  const [saving,setSaving]=useState(false);
  useEffect(()=>{
    if(page!=='notifications')return;
    let active=true;
    getAppContext().then(async c=>{if(!active)return;setContext(c);const rows=await listNotifications(c);if(active)setItems(rows);})
      .catch(e=>{if(active)setError((e as Error).message||'تعذر تحميل الإشعارات.');})
      .finally(()=>{if(active)setLoading(false);});
    return()=>{active=false;};
  },[page]);
  const markAll=async()=>{if(!context)return;setSaving(true);setError('');try{await markAllNotificationsRead(context);setItems(old=>old.map(item=>({...item,read_at:item.read_at||new Date().toISOString()})));}catch(e){setError((e as Error).message);}finally{setSaving(false);}};
  const markOne=async(item:AppNotification)=>{if(!context||item.read_at)return;try{await markNotificationRead(context,item.id);setItems(old=>old.map(x=>x.id===item.id?{...x,read_at:new Date().toISOString()}:x));}catch(e){setError((e as Error).message);}};
  const C=tokens.color;
  if(page==='notifications')return <main dir="rtl" style={{minHeight:'100dvh',background:C.canvas,fontFamily:tokens.font.ui,color:C.text,padding:'88px 16px 110px',boxSizing:'border-box'}}>
    <Shell/><a href="?account" style={{color:C.interactive,textDecoration:'none',fontWeight:700}}>→ حسابي</a>
    <div style={{maxWidth:760,margin:'12px auto',display:'flex',alignItems:'center',justifyContent:'space-between',gap:12,flexWrap:'wrap'}}><h1 style={{fontSize:28,margin:0}}>الإشعارات</h1><button type="button" disabled={saving||!items.some(x=>!x.read_at)} onClick={()=>void markAll()} style={{height:40,padding:'0 14px',borderRadius:10,border:'1px solid '+C.border,background:C.surface,color:C.text,fontFamily:'inherit',fontWeight:600,cursor:'pointer',opacity:(saving||!items.some(x=>!x.read_at))?0.5:1}}>{saving?'جارٍ التحديث…':'تحديد الكل كمقروء'}</button></div>
    <div style={{maxWidth:760,display:'grid',gap:8,margin:'0 auto'}}>
      {loading?<p role="status">جارٍ تحميل الإشعارات…</p>:error&&items.length===0?<p role="alert" style={{color:C.danger}}>{error}</p>:items.length===0?<section style={{background:C.surface,border:'1px solid '+C.border,borderRadius:14,padding:20,color:C.muted}}>لا توجد إشعارات حتى الآن. ستظهر هنا تحديثات الحصص والورد والتقييمات والرسائل.</section>:items.map(item=><a key={item.id} href={item.href||'?notifications'} onClick={e=>{e.preventDefault();void (async()=>{await markOne(item);window.location.href=item.href||'?notifications';})();}} style={{display:'block',textDecoration:'none',color:C.text,background:C.surface,border:'1px solid '+C.border,borderInlineStart:'4px solid '+(item.read_at?C.border:C.interactive),borderRadius:14,padding:16,opacity:item.read_at?0.78:1}}><div style={{display:'flex',justifyContent:'space-between',gap:10,alignItems:'flex-start'}}><strong>{item.title}</strong>{!item.read_at&&<span style={{color:C.interactive,fontSize:12,fontWeight:700}}>جديد</span>}</div><p style={{margin:'8px 0',lineHeight:1.7,color:C.muted}}>{item.body}</p><small style={{color:C.muted}}>{new Date(item.created_at).toLocaleString('ar-EG')}</small></a>)}
      {error&&items.length>0&&<p role="alert" style={{color:C.danger}}>{error}</p>}
    </div>
  </main>;
  const p=PAGES[page];
  return <main dir="rtl" style={{ minHeight: '100dvh', background: C.canvas, fontFamily: tokens.font.ui, color: C.text, padding: '88px 16px 110px', boxSizing: 'border-box', overflowX: 'hidden' }}><Shell /><a href="?account" style={{ color: C.interactive, textDecoration: 'none', fontWeight: 700 }}>→ حسابي</a><h1 style={{ fontSize: 28, margin: '12px 0 16px' }}>{p.title}</h1><div style={{ maxWidth: 640, display: 'grid', gap: 8 }}>{p.items.map(item=><section key={item} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: '16px 20px', color: C.text }}>{item}</section>)}</div></main>;
}
