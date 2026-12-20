import { useEffect, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { loadAcademyPlans, readCachedPublicPlansSnapshot, recordPublicHomeEvent, submitPublicInquiry } from './lib/sync'
import { readLanguage } from './i18n'
import { calculatePlacementAssessment, placementLevelLabel, placementQuestions, serializePlacementAssessment, type PlacementAnswers } from './lib/placement-assessment'

function uiText(ar:string,en:string){return readLanguage()==='en'?en:ar}
function languageLocale(){return readLanguage()==='ar'?'ar-EG':'en-US'}

export function PublicPlans(){
 const [initialCache] = useState(()=>readCachedPublicPlansSnapshot());
 const [plans,setPlans]=useState<Awaited<ReturnType<typeof loadAcademyPlans>>>(initialCache.plans);
 const [loading,setLoading]=useState(initialCache.plans.length===0),[unavailable,setUnavailable]=useState(false),[stale,setStale]=useState(false);
 const [reloadToken,setReloadToken]=useState(0);
 useEffect(()=>{
  let active=true,settled=false;
  const cacheAtStart=readCachedPublicPlansSnapshot(),hasCached=cacheAtStart.plans.length>0;
  if(!hasCached)setLoading(true);
  setUnavailable(false);
  const timeout=window.setTimeout(()=>{if(active&&!settled&&!hasCached){setLoading(false);setUnavailable(true)}},45000);
  void loadAcademyPlans(true).then(rows=>{
   settled=true;
   const refreshed=readCachedPublicPlansSnapshot();
   if(active){setPlans(rows);setUnavailable(false);setStale(hasCached&&refreshed.savedAt<=cacheAtStart.savedAt)}
  }).catch(()=>{
   settled=true;
   if(active){
    if(hasCached){setPlans(cacheAtStart.plans);setUnavailable(false);setStale(true)}
    else{setPlans([]);setUnavailable(true)}
   }
  }).finally(()=>{if(active&&!hasCached)setLoading(false);window.clearTimeout(timeout)});
  return()=>{active=false;window.clearTimeout(timeout)};
 },[reloadToken]);
 return <section className="public-plans-section"><div className="wrap"><div className="public-plans-heading"><span className="eyebrow">{uiText('مسارات تناسب رحلتك','Plans for your journey')}</span><h2>{uiText('اختر باقتك مع القرآن','Choose your Quran learning plan')}</h2><p>{uiText('الباقات والأسعار المعروضة تُدار مباشرة من الأكاديمية.','Plans and prices are managed directly by the academy.')}</p></div>
  {stale&&<p className="public-plans-stale-note" role="status">{uiText('نعرض آخر الأسعار المؤكدة مؤقتًا؛ سنحدّثها تلقائيًا عند استقرار الاتصال.','Showing the last confirmed prices; they refresh automatically when the connection recovers.')}</p>}
  {loading?<div className="public-plans-empty" role="status">{uiText('جارٍ تحميل الباقات…','Loading plans…')}</div>:plans.length?<div className="public-plans-grid">{plans.map(plan=><article className={plan.isFeatured?'public-plan-card featured':'public-plan-card'} key={plan.id} onClick={()=>void recordPublicHomeEvent('plan_interaction')}><span className="public-plan-kicker">{plan.isFeatured?uiText('باقة مميزة','Featured plan'):uiText('باقة تعليمية','Learning plan')}</span><h3>{plan.name}</h3><p>{plan.description}</p><strong>{plan.price.toLocaleString(languageLocale())} {plan.currency}</strong><small>{plan.sessionsIncluded===null?uiText('حصص غير محدودة', 'Unlimited sessions'):`${plan.sessionsIncluded} ${uiText('حصة','sessions')}`} · {plan.durationDays} {uiText('يوم','days')}</small><ul>{[...plan.services,...plan.features].slice(0,6).map((item,index)=><li key={index}>{item}</li>)}</ul><a className="plain-link" href="#placement-request" onClick={event=>{event.stopPropagation();void recordPublicHomeEvent('plan_interaction')}}>{uiText('اسأل عن الباقة','Ask about this plan')}</a></article>)}</div>:<div className="public-plans-empty"><b>{unavailable?uiText('الباقات قيد التحديث','Plans are being updated'):uiText('الباقات قريبًا','Plans coming soon')}</b><p>{uiText('تواصل معنا لمعرفة المسارات المتاحة حاليًا.','Contact the academy to learn about currently available paths.')}</p>{unavailable&&<button className="btn outline" type="button" onClick={()=>{setLoading(true);setUnavailable(false);setReloadToken(value=>value+1)}}>{uiText('إعادة المحاولة','Try again')}</button>}<a className="btn outline" href="#placement-request">{uiText('اطلب التواصل','Request contact')}</a></div>}
 </div></section>
}
export function PublicInquirySection(){
 const language=readLanguage();
 const [requestType,setRequestType]=useState<'placement'|'contact'>('placement');
 const [name,setName]=useState(''),[contact,setContact]=useState(''),[message,setMessage]=useState('');
 const [answers,setAnswers]=useState<PlacementAnswers>({});
 const [sheetOpen,setSheetOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[success,setSuccess]=useState(false);
 const result=calculatePlacementAssessment(answers);
 function openForm(type:'placement'|'contact'){
  setRequestType(type);setAnswers({});setMessage('');setError('');setSuccess(false);setSheetOpen(true);
  if(type==='placement')void recordPublicHomeEvent('placement_start').catch(()=>{});
 }
 function closeForm(){setSheetOpen(false);setError('')}
 useEffect(()=>{
  if(!sheetOpen)return;
  const onKeyDown=(event:KeyboardEvent)=>{if(event.key==='Escape')closeForm()};
  window.addEventListener('keydown',onKeyDown);
  return()=>window.removeEventListener('keydown',onKeyDown);
 },[sheetOpen]);
 async function submit(event:FormEvent){
  event.preventDefault();setError('');
  if(requestType==='placement'&&!result){setError(uiText('أجب عن الأسئلة الأربعة أولًا.','Answer all four questions first.'));return}
  setBusy(true);
  try{
   const input=requestType==='placement'&&result
    ?{requestType:'placement' as const,fullName:name,contact,requestedLevel:result.level,message:serializePlacementAssessment(result,language)}
    :{requestType:'contact' as const,fullName:name,contact,message};
   await submitPublicInquiry(input);
   void recordPublicHomeEvent(requestType==='placement'?'placement_submit':'contact_submit').catch(()=>{});
   setSuccess(true);setSheetOpen(false);setName('');setContact('');setMessage('');setAnswers({});
  }catch{
   setError(uiText('تعذّر إرسال الطلب حاليًا. راجع البيانات وحاول مرة أخرى.','We could not send your request. Check the details and try again.'));
  }finally{setBusy(false)}
 }
 return <section id="placement-request" className="level-assessment-section public-inquiry-section">
  <div className="level-assessment-copy" style={{gridColumn:'1 / -1',display:'grid',gap:12}}>
   <span className="eyebrow">{uiText('ابدأ رحلتك','Start your journey')}</span>
   <h2>{uiText('اعرف نقطة البداية المناسبة لك','Find your best starting point')}</h2>
   <p>{uiText('جاوب عن أسئلة قصيرة في القراءة والتلاوة والحفظ والتجويد. هتظهر لك نتيجة مبدئية وتقدر تبعتها للأكاديمية للمراجعة.','Answer a few short questions about reading, recitation, memorization and Tajweed. You will see an initial result and can send it to the academy for review.')}</p>
   <p className="public-inquiry-note">{uiText('النتيجة إرشادية وليست تحديدًا نهائيًا للمستوى؛ فريق الأكاديمية يراجع الطلب قبل اعتماد المسار.','This is a guidance result, not a final placement. The academy team reviews each request before confirming a learning path.')}</p>
   <div className="level-assessment-actions" style={{display:'grid',gap:10,maxWidth:360}}>
    <button className="btn primary" type="button" onClick={()=>openForm('placement')}>{uiText('ابدأ تقييم المستوى','Start level assessment')}</button>
    <button className="btn outline" type="button" onClick={()=>openForm('contact')}>{uiText('اطلب التواصل','Request contact')}</button>
   </div>
   {success&&<p className="form-success" role="status">{uiText('وصل طلبك إلى إدارة الأكاديمية للمراجعة.','Your request has been sent to the academy team for review.')}</p>}
  </div>
  {sheetOpen&&createPortal(<>
   <button className="profile-sheet-backdrop public-assessment-backdrop" type="button" aria-label={uiText('إغلاق النموذج','Close form')} onClick={closeForm}/>
   <section className="profile-edit-bottom-sheet public-assessment-sheet" role="dialog" aria-modal="true" aria-labelledby="public-assessment-title" dir={language==='ar'?'rtl':'ltr'}>
    <div className="profile-sheet-grabber"/>
    <header className="profile-sheet-heading"><b id="public-assessment-title">{requestType==='placement'?uiText('تقييم تحديد المستوى','Level assessment'):uiText('طلب تواصل مع الأكاديمية','Contact the academy')}</b><button type="button" onClick={closeForm} aria-label={uiText('إغلاق','Close')}>×</button></header>
    <form className="level-assessment-control public-inquiry-form" onSubmit={submit}>
     <label>{uiText('الاسم','Name')}<input value={name} onChange={event=>setName(event.target.value)} minLength={2} maxLength={100} required autoComplete="name" placeholder={uiText('اكتب اسمك','Your name')}/></label>
     <label>{uiText('رقم الهاتف أو البريد الإلكتروني','Phone number or email')}<input value={contact} onChange={event=>setContact(event.target.value)} minLength={6} maxLength={120} required autoComplete="email" placeholder={uiText('وسيلة التواصل المناسبة','Your preferred contact')}/></label>
     {requestType==='placement'?<div className="assessment-questions" style={{display:'grid',gap:12}}>
      {placementQuestions.map((question,index)=><fieldset className="assessment-question" key={question.id} style={{minWidth:0,margin:0,padding:13,border:'1px solid var(--line,#e4e9e1)',borderRadius:13,background:'var(--paper,#fffefa)'}}>
       <legend style={{padding:'0 5px',color:'var(--deep,#193d3b)',fontSize:12,fontWeight:800}}>{index+1}. {language==='ar'?question.titleAr:question.titleEn}</legend>
       <div className="assessment-options" style={{display:'grid',gap:8}}>{question.options.map(option=><label key={option.value} style={{display:'flex',alignItems:'center',gap:9,minWidth:0,padding:'9px 10px',border:'1px solid '+(answers[question.id]===option.value?'#83ad9a':'#e6ebe4'),borderRadius:10,background:answers[question.id]===option.value?'#eef6f0':'#fffefa',cursor:'pointer'}}>
        <input type="radio" name={'placement-'+question.id} value={option.value} checked={answers[question.id]===option.value} onChange={()=>setAnswers(current=>({...current,[question.id]:option.value as 0|1|2}))} style={{width:17,height:17,minHeight:17,flex:'0 0 17px',margin:0}}/>
        <span>{language==='ar'?option.labelAr:option.labelEn}</span>
       </label>)}</div>
      </fieldset>)}
      {result&&<div className="level-assessment-result" role="status" aria-live="polite">
       <b>{uiText('نتيجتك المبدئية: ','Your initial result: ')}{placementLevelLabel(result.level,language)}</b>
       <p>{uiText('مجموع الإجابات: ','Score: ')}{result.score}/8</p>
       <small>{uiText('تقدر تحفظ النتيجة بإرسالها للأكاديمية، وسيتم مراجعتها قبل تحديد المستوى النهائي.','Save this result by sending it to the academy. It will be reviewed before final placement.')}</small>
      </div>}
     </div>:<label>{uiText('رسالتك','Your message')}<textarea value={message} onChange={event=>setMessage(event.target.value)} minLength={3} maxLength={500} required rows={3} placeholder={uiText('اكتب كيف يمكننا مساعدتك','Tell us how we can help')}/></label>}
     {error&&<p className="form-error" role="alert">{error}</p>}
     <button className="btn primary" type="submit" disabled={busy||(requestType==='placement'&&!result)} style={{width:'100%',minHeight:46}}>{busy?uiText('جارٍ الإرسال…','Sending…'):requestType==='placement'?uiText('إرسال النتيجة وحفظ الطلب','Send result and save request'):uiText('إرسال طلب التواصل','Send contact request')}</button>
     <small className="public-inquiry-privacy">{uiText('تُستخدم بيانات التواصل للرد على طلبك فقط، ولا نستخدم أدوات تتبع إعلانية أو معرّفات زوار.','Contact details are used only to respond to your request. No ad trackers or visitor identifiers are used.')}</small>
    </form>
   </section>
  </>,document.body)}
 </section>
}
export function PublicFaq(){
 const items=[
  [uiText('ما الخدمات التعليمية المتاحة؟','What learning services are available?'),uiText('تحفيظ القرآن الكريم، وأحكام التجويد ومخارج الحروف، ونور البيان، وتعليم العربية لغير الناطقين بها.','Quran memorization, Tajweed and articulation, Noor Al-Bayan, and Arabic for non-native speakers.')],
  [uiText('كيف أبدأ مع الأكاديمية؟','How do I get started?'),uiText('أرسل طلب تحديد المستوى من الصفحة الرئيسية، وسيراجع فريق الأكاديمية بياناتك لتحديد الخطوة التالية.','Send a level request from the homepage. The academy team will review it and follow up on the next step.')],
  [uiText('هل النتيجة الظاهرة في النموذج تحديد نهائي للمستوى؟','Is the form result a final placement?'),uiText('لا. الاختيار المبدئي يساعد الفريق على فهم نقطة البداية، والتحديد النهائي بعد مراجعة الأكاديمية.','No. The initial choice helps the team understand your starting point. Final placement follows academy review.')],
  [uiText('من يحدد الأسعار والباقات؟','Who manages plans and prices?'),uiText('إدارة الأكاديمية تحدّث الباقات والأسعار من لوحة الإدارة، وما يظهر في الصفحة يُحمّل من المصدر المعتمد.','The academy team updates plans and prices in the admin dashboard; the homepage loads the active catalogue.')],
  [uiText('كيف أتواصل مع الأكاديمية؟','How can I contact the academy?'),uiText('استخدم نموذج طلب التواصل في الصفحة، وسيصل الطلب إلى إدارة الأكاديمية.','Use the contact request form on this page; the request is sent to the academy team.')],
 ];
 return <section className="public-faq-section"><div className="wrap"><div className="public-plans-heading"><span className="eyebrow">{uiText('إجابات واضحة','Clear answers')}</span><h2>{uiText('الأسئلة الشائعة','Frequently asked questions')}</h2></div><div className="public-faq-list">{items.map(([question,answer],index)=><details key={index} onToggle={event=>{if(event.currentTarget.open)void recordPublicHomeEvent('faq_open')}}><summary>{question}</summary><p>{answer}</p></details>)}</div><a className="btn outline" href="#placement-request" onClick={()=>void recordPublicHomeEvent('contact_submit')}>{uiText('اسأل الأكاديمية','Ask the academy')}</a></div></section>
}
