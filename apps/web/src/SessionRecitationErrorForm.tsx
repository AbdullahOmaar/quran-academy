import { useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import type { AcademyPerson, SessionRecord } from './lib/academy-model'
import { recordSessionRecitationError } from './lib/sync'
const ar=(a:string,e:string)=>document.documentElement.lang==='en'?e:a
export default function SessionRecitationErrorForm({session,students}:{session:SessionRecord;students:AcademyPerson[]}){
 const [studentId,setStudentId]=useState(session.studentId||session.studentIds?.[0]||'')
 const [surah,setSurah]=useState(''),[ayah,setAyah]=useState('')
 const [category,setCategory]=useState<'forgetting'|'tajweed'|'articulation'|'pause'|'other'>('forgetting')
 const [note,setNote]=useState(''),[privateNote,setPrivateNote]=useState('')
 const [saving,setSaving]=useState(false),[message,setMessage]=useState(''),[sheetOpen,setSheetOpen]=useState(false)
 async function submit(event:FormEvent){
  event.preventDefault()
  if(!studentId||!surah||!ayah||!note.trim()||saving)return
  setSaving(true);setMessage('')
  try{
   await recordSessionRecitationError({sessionId:session.syncSessionIds?.[studentId]||session.id,
    surahId:Number(surah),ayahNumber:Number(ayah),category,note,repeatCount:1,privateNote})
   setNote('');setPrivateNote('');setMessage(ar('تم تسجيل الخطأ وحفظه للحصة.','Recitation error saved to this lesson.'))
  }catch{
   setMessage(ar('تعذر تسجيل الخطأ. لم يتم تأكيد الحفظ. راجع بيانات السورة والآية وصلاحية الحصة.','Could not save the error. Save was not confirmed. Check the surah, ayah and lesson access.'))
  }finally{setSaving(false)}
 }
 return <>
  <button className="btn secondary" type="button" onClick={()=>setSheetOpen(true)}>{ar('تسجيل خطأ تسميع','Record recitation error')}</button>
  {sheetOpen&&createPortal(<details open className="form-disclosure" data-os223-presentation={students.length>1?'page':'sheet'}>
  <summary onClick={event=>{event.preventDefault();setSheetOpen(false)}}>{ar('تسجيل خطأ تسميع','Record recitation error')}</summary>
  {message&&<p role="status" className="form-hint">{message}</p>}
  <form className="assessment-sheet-form" onSubmit={submit} style={{display:'grid',gap:10}}>
   {students.length>1&&<label className="field-label">{ar('الطالب','Student')}<select value={studentId} onChange={e=>setStudentId(e.target.value)} required>{students.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>}
   <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:8}}>
    <label className="field-label">{ar('رقم السورة','Surah number')}<input type="number" min="1" max="114" value={surah} onChange={e=>setSurah(e.target.value)} required/></label>
    <label className="field-label">{ar('رقم الآية','Ayah number')}<input type="number" min="1" value={ayah} onChange={e=>setAyah(e.target.value)} required/></label>
   </div>
   <label className="field-label">{ar('نوع الخطأ','Error type')}<select value={category} onChange={e=>setCategory(e.target.value as typeof category)}><option value="forgetting">{ar('نسيان','Forgetting')}</option><option value="tajweed">{ar('تجويد','Tajweed')}</option><option value="articulation">{ar('مخرج','Articulation')}</option><option value="pause">{ar('وقف','Stopping')}</option><option value="other">{ar('أخرى','Other')}</option></select></label>
   <label className="field-label">{ar('الملاحظة','Note')}<textarea value={note} onChange={e=>setNote(e.target.value)} maxLength={2000} required/></label>
   <label className="field-label">{ar('ملاحظة خاصة بالمعلم (اختياري)','Private teacher note (optional)')}<textarea value={privateNote} onChange={e=>setPrivateNote(e.target.value)} maxLength={2000}/></label>
   <button className="btn primary" type="submit" disabled={saving||!note.trim()||!surah||!ayah}>{saving?ar('جارٍ الحفظ…','Saving…'):ar('حفظ الخطأ','Save error')}</button>
  </form>
 </details>,document.body)}
 </>
}
