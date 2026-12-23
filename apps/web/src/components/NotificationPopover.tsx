import { createPortal } from 'react-dom'
import { useEffect,useState,type RefObject } from 'react'
import { Link } from 'react-router-dom'
import type { AcademyNotification } from '../lib/academy-model'

type Props={open:boolean;anchorRef:RefObject<HTMLButtonElement|null>;notifications:AcademyNotification[];userId:string;busy:boolean;syncError:string;readError:string;readRetryId:string|null;reminderError:string;labels:{title:string;close:string;markRead:string;empty:string;syncing:string;retry:string;retryRead:string};formatDate:(value:string)=>string;onClose:()=>void;onRetrySync:()=>void;onRetryRead:()=>void;onMarkRead:(id:string)=>void}
export default function NotificationPopover(p:Props){
 const [position,setPosition]=useState(()=>({left:12,top:64,width:Math.max(0,Math.min(290,window.innerWidth-24))}))
 useEffect(()=>{
  if(!p.open)return
  const anchor=p.anchorRef.current
  if(!anchor)return
  let frame=0
  let disposed=false
  const measure=()=>{
   window.cancelAnimationFrame(frame)
   frame=window.requestAnimationFrame(()=>{
    if(disposed)return
    const rect=anchor.getBoundingClientRect()
    const width=Math.min(290,window.innerWidth-24)
    const left=Math.min(Math.max(12,rect.left+rect.width/2-width/2),window.innerWidth-width-12)
    const top=window.innerWidth<=640?64:Math.max(12,Math.min(rect.bottom+8,window.innerHeight-430))
    setPosition(previous=>previous.left===left&&previous.top===top&&previous.width===width?previous:{left,top,width})
   })
  }
  const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(measure):null
  observer?.observe(anchor)
  window.addEventListener('resize',measure)
  window.addEventListener('scroll',measure,true)
  measure()
  void document.fonts?.ready.then(measure).catch(()=>{})
  return ()=>{
   disposed=true
   window.cancelAnimationFrame(frame)
   observer?.disconnect()
   window.removeEventListener('resize',measure)
   window.removeEventListener('scroll',measure,true)
  }
 },[p.open,p.anchorRef])
 if(!p.open)return null
 return createPortal(<div id="academy-notifications" className="notification-popover" role="dialog" aria-modal="false" aria-label={p.labels.title} style={{position:'fixed',left:position.left,top:position.top,right:'auto',width:position.width,maxWidth:'calc(100vw - 24px)',maxHeight:'calc(100dvh - 80px)',overflow:'auto',boxSizing:'border-box',zIndex:1500}}><div className="notification-popover-head"><b>{p.labels.title}</b><button type="button" onClick={p.onClose}>{p.labels.close}</button></div>{p.busy&&<p className="form-hint" role="status">{p.labels.syncing}</p>}{p.syncError&&<div className="notification-sync-error" role="alert"><span>{p.syncError}</span><button type="button" disabled={p.busy} onClick={p.onRetrySync}>{p.labels.retry}</button></div>}{p.readError&&<div className="notification-sync-error" role="alert"><span>{p.readError}</span><button type="button" disabled={!p.readRetryId} onClick={p.onRetryRead}>{p.labels.retryRead}</button></div>}{p.reminderError&&<p className="form-hint" role="alert">{p.reminderError}</p>}{p.notifications.length?p.notifications.slice(0,8).map(n=><article className={n.readBy.includes(p.userId)?'notification-item':'notification-item unread-notification'} key={n.id}>{n.href?<Link className="notification-item-link" to={n.href} onClick={()=>{if(!n.readBy.includes(p.userId))p.onMarkRead(n.id);p.onClose()}}><b>{n.title}</b><p>{n.body}</p></Link>:<><b>{n.title}</b><p>{n.body}</p></>}<small>{p.formatDate(n.createdAt)}</small>{!n.readBy.includes(p.userId)&&!n.href&&<button type="button" onClick={()=>p.onMarkRead(n.id)}>{p.labels.markRead}</button>}</article>):<p>{p.labels.empty}</p>}</div>,document.body)
}
