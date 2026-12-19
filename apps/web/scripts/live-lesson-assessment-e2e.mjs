import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const origin=(process.env.LIVE_VISUAL_BASE_URL||'https://wirdacademy.pages.dev').replace(/\/$/,'');
const out=path.resolve('artifacts/live-lesson-assessment-e2e');
fs.mkdirSync(out,{recursive:true});
const roles=[
 {key:'student',route:'/student',lesson:id=>'/student/session/'+id},
 {key:'teacher',route:'/teacher',lesson:id=>'/teacher/session/'+id},
 {key:'admin',route:'/admin',lesson:id=>'/admin/session/'+id}
];
const browser=await chromium.launch({headless:true});
const contexts=[];
const evidence={status:'running',origin,authentication:'authenticated_supabase',viewports:[390,1440],roles:[],assessment:null,screenshots:[],runtimeErrors:[]};
const fail=(message)=>{throw new Error(message)};
async function login(role,width){
 const email=process.env['LIVE_DEMO_'+role.key.toUpperCase()+'_EMAIL']?.trim();
 const password=process.env['LIVE_DEMO_'+role.key.toUpperCase()+'_PASSWORD'];
 if(!email||!password)fail('BLOCKED-OWNER: missing LIVE_DEMO_'+role.key.toUpperCase()+'_EMAIL/PASSWORD; authenticated E2E cannot use quick demo mode.');
 const context=await browser.newContext({viewport:{width,height:width===390?844:1000},deviceScaleFactor:1});
 contexts.push(context);
 const page=await context.newPage();
 page.setDefaultTimeout(15000);
 page.on('pageerror',error=>evidence.runtimeErrors.push({role:role.key,width,message:error.message}));
 await page.goto(origin+'/login',{waitUntil:'domcontentloaded'});
 await page.locator('#root > *').first().waitFor({state:'visible'});
 await page.locator('.login-card').waitFor({state:'visible'});
 const emailInput=page.locator('.login-card input[type="email"]');
 const passwordInput=page.locator('.login-card input[type="password"]');
 const submit=page.locator('.login-card button[type="submit"]');
 await emailInput.fill(email); await passwordInput.fill(password);
 const authPromise=page.waitForResponse(r=>r.url().includes('/auth/v1/token')&&r.request().method()==='POST',{timeout:25000});
 await submit.click();
 const auth=await authPromise;
 if(!auth.ok())fail(role.key+' Supabase login rejected: HTTP '+auth.status());
 const payload=await auth.json();
 if(!payload?.user?.id||String(payload.user.email||'').toLowerCase()!==email.toLowerCase())fail(role.key+' login did not return the configured authenticated account.');
 await page.waitForURL(url=>url.pathname===role.route||url.pathname.startsWith(role.route+'/'),{timeout:20000});
 await page.locator('#root > *').first().waitFor({state:'visible',timeout:20000});
 await page.locator('.app-topbar .top-actions').waitFor({state:'attached',timeout:20000});
 await page.waitForFunction(()=>{const l=document.querySelector('.academy-loader');return !l||getComputedStyle(l).visibility==='hidden'||getComputedStyle(l).opacity==='0'},{timeout:25000});
 return {page,userId:payload.user.id,email};
}
async function route(page,target){
 await page.evaluate(path=>{history.pushState({},'',path);dispatchEvent(new PopStateEvent('popstate',{state:null}))},target);
}
async function ensureSessionLoaded(page,role,userId,sessionId){
 await page.waitForTimeout(1200);
 const responsePromise=page.waitForResponse(response=>{
  if(!response.url().includes('/rest/v1/sessions?')||response.request().method()!=='GET')return false;
  const token=(response.request().headers().authorization||'').split(' ').pop();
  try{return JSON.parse(Buffer.from(token.split('.')[1],'base64url').toString('utf8')).sub===userId}catch{return false}
 },{timeout:60000});
 await page.evaluate(()=>window.dispatchEvent(new Event('ward-workspace-refresh')));
 await page.waitForFunction(()=>Boolean(document.querySelector('.workspace-state')),null,{timeout:15000})
  .catch(error=>{throw new Error(role+' workspace refresh did not enter loading state: '+error.message)});
 const response=await responsePromise;
 if(!response.ok())throw new Error(role+' authenticated sessions refresh returned HTTP '+response.status());
 const rows=await response.json();
 if(!Array.isArray(rows)||!rows.some(row=>row.id===sessionId))throw new Error(role+' authenticated sessions readback omitted the applied class: '+JSON.stringify({sessionId,rowCount:Array.isArray(rows)?rows.length:null}));
 await page.waitForFunction(()=>!document.querySelector('.workspace-state'),null,{timeout:60000});
}
async function captureLesson(role,session,width){
 const {page,userId}=await login(role,width);
 // Refresh the authenticated workspace and verify the session is in this account's RLS readback before routing.
 await ensureSessionLoaded(page,role,userId,session.id);
 await route(page,role.lesson(session.id));
 await page.locator('.lesson-detail-hero').waitFor({state:'visible',timeout:25000});
 await page.waitForFunction(()=>{const l=document.querySelector('.academy-loader');return !l||getComputedStyle(l).visibility==='hidden'||getComputedStyle(l).opacity==='0'});
 const facts=await page.evaluate(()=>({
  viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,
  title:document.querySelector('.lesson-detail-hero h1')?.textContent?.trim()||'',
  status:document.querySelector('.lesson-detail-hero .status')?.textContent?.trim()||'',
  hasJoinState:Boolean(document.querySelector('.meeting-hidden-state')||document.querySelector('a[href*="meet.google"],a[href*="zoom.us"]')),
  teacherControls:Boolean(document.querySelector('.teacher-quick-actions')),
  adminReadOnly:document.body.innerText.includes('حساب الإدارة يتابع حالة الاجتماع فقط')||document.body.innerText.includes('Administrators can monitor meeting status')
 }));
 if(facts.viewport!==width||facts.documentWidth>width||!facts.title)fail(role.key+' lesson layout/content failed at '+width+': '+JSON.stringify(facts));
 if(role.key==='teacher'&&!facts.teacherControls)fail('Teacher lesson is missing recitation controls.');
 if(role.key!=='teacher'&&facts.teacherControls)fail(role.key+' sees teacher-only recitation controls.');
 if(role.key==='admin'&&!facts.adminReadOnly)fail('Admin lesson is not clearly read-only.');
 const file=role.key+'-lesson-'+width+'.png';
 await page.screenshot({path:path.join(out,file),fullPage:true});
 evidence.screenshots.push(file);
 return {page,userId,facts,file};
}
async function appliedReceipt(operationId,actorUserId,requestContext,session,homeworkText){
 if(!requestContext?.url||!requestContext?.headers?.authorization||!requestContext?.headers?.apikey)fail('Cannot verify recitation worker receipt: authenticated Supabase request context was not captured.');
 const sourceUrl=new URL(requestContext.url);
 const headers={apikey:requestContext.headers.apikey,authorization:requestContext.headers.authorization,accept:'application/json','accept-profile':'quran_academy'};
 const operationUrl=new URL('/rest/v1/offline_operations',sourceUrl.origin);
 operationUrl.searchParams.set('select','client_operation_id,operation_type,status,last_error_message,error_message,created_by');
 operationUrl.searchParams.set('client_operation_id','eq.'+operationId);
 operationUrl.searchParams.set('created_by','eq.'+actorUserId);
 operationUrl.searchParams.set('operation_type','eq.recitation.submit');
 const deadline=Date.now()+90000;
 let lastStatus='not_read';
 while(Date.now()<deadline){
  const response=await fetch(operationUrl,{headers});
  if(!response.ok)fail('Could not read recitation worker receipt: HTTP '+response.status);
  const rows=await response.json();
  const row=Array.isArray(rows)?rows.find(item=>item.client_operation_id===operationId&&item.operation_type==='recitation.submit'):null;
  if(row?.status==='failed'||row?.status==='conflict')fail('Recitation was not applied: '+JSON.stringify({status:row.status,error:row.last_error_message||row.error_message||null}));
  if(row?.status==='applied'){
   const readRows=async(table,select)=>{
    const url=new URL('/rest/v1/'+table,sourceUrl.origin);
    url.searchParams.set('select',select);
    url.searchParams.set('client_operation_id','eq.'+operationId);
    const result=await fetch(url,{headers});
    if(!result.ok)fail('Recitation applied but '+table+' readback failed: HTTP '+result.status);
    return await result.json();
   };
   const learning=await readRows('learning_records','id,session_id,student_id,teacher_id,homework,client_operation_id');
   const record=Array.isArray(learning)?learning.find(item=>item.session_id===session.id&&item.student_id===session.student_id):null;
   if(!record?.id)fail('Recitation receipt is applied but the normalized session-linked learning record is missing.');
   const assessments=await readRows('recitation_assessments','id,learning_record_id,memorization_score,tajweed_score,fluency_score,focus_score,homework,client_operation_id');
   const assessment=Array.isArray(assessments)?assessments.find(item=>item.learning_record_id===record.id):null;
   if(!assessment?.id)fail('Recitation receipt is applied but the normalized assessment row is missing.');
   if(record.homework!==homeworkText||assessment.homework!==homeworkText)fail('Applied recitation did not persist identical homework on the linked learning record and assessment.');
   return {status:'applied',operationId,sessionId:record.session_id,studentId:record.student_id,teacherId:record.teacher_id,learningRecordId:record.id,assessmentId:assessment.id,homework:homeworkText,scores:{memorization:assessment.memorization_score,tajweed:assessment.tajweed_score,fluency:assessment.fluency_score,focus:assessment.focus_score},serverReadback:true};
  }
  lastStatus=row?.status||'missing';
  await new Promise(resolve=>setTimeout(resolve,1000));
 }
 fail('Timed out waiting for recitation.submit to reach applied; last status='+lastStatus);
}
async function saveTeacherAssessment(session,width){
 const result=await captureLesson(roles[1],session,width);
 const page=result.page;
 const sheet=page.locator('.lesson-bottom-sheet').filter({hasText:/تسجيل نتيجة التسميع|Record recitation result/}).first();
 await sheet.waitFor({state:'attached'});
 await sheet.locator('summary').click();
 await sheet.locator('.quick-recitation').waitFor({state:'visible'});
 const surahInput=sheet.getByLabel(/السورة|Surah/).first();
 await surahInput.fill('الفاتحة');
 const verseInput=sheet.getByLabel(/الآيات|Verses/).first();
 await verseInput.fill('الآيات ١–٥');
 const nav=page.locator('.mobile-bottom-nav');
 if(width===390){
  await nav.waitFor({state:'visible'});
  const geometry=await sheet.evaluate(el=>{
   const r=el.getBoundingClientRect(),n=document.querySelector('.mobile-bottom-nav')?.getBoundingClientRect(),body=el.querySelector('.lesson-sheet-body');
   return {sheetBottom:r.bottom,navTop:n?.top,navVisible:!!n&&getComputedStyle(document.querySelector('.mobile-bottom-nav')).display!=='none',overflow:body?getComputedStyle(body).overflowY:null,bodyScrollHeight:body?.scrollHeight??0,bodyClientHeight:body?.clientHeight??0};
  });
  const bodyOverflows=geometry.bodyScrollHeight>geometry.bodyClientHeight+1;
  const bodyCanScroll=['auto','scroll'].includes(geometry.overflow);
  if(!geometry.navVisible||geometry.sheetBottom>geometry.navTop-1||(bodyOverflows&&!bodyCanScroll))fail('Recitation Bottom Sheet violates mobile navigation/scroll geometry: '+JSON.stringify(geometry));
 }
 const selects=sheet.locator('.recitation-score-fields select');
 if(await selects.count()!==4)fail('Expected exactly four existing score dimensions in recitation form.');
 for(let i=0;i<4;i++)await selects.nth(i).selectOption('5');
 const note=sheet.locator('input[placeholder*="ملاحظة المعلم"],input[placeholder*="Teacher note"]').first();
 if(await note.count())await note.fill('Automated live QA '+new Date().toISOString());
 const homeworkText='مراجعة الآيات 1–5';
 const homework=sheet.locator('input[placeholder*="الواجب القادم"],input[placeholder*="Next homework"]').first();
 if(await homework.count())await homework.fill(homeworkText);
 const requestPromise=new Promise(resolve=>{
  const onRequest=request=>{
   if(request.url().includes('/rest/v1/offline_operations')&&request.method()==='POST'){
    try{
     const raw=request.postDataJSON();const row=Array.isArray(raw)?raw[0]:raw;
     const id=row?.client_operation_id;
     if(id){page.off('request',onRequest);resolve({operationId:id,url:request.url(),headers:request.headers()});}
    }catch{}
   }
  };
  page.on('request',onRequest);
 });
 const save=sheet.locator('.quick-save-btn');
 await save.waitFor({state:'visible'});
 if(await save.isDisabled())fail('Recitation save remained disabled after all four score values were selected.');
 await save.click();
 const requestContext=await Promise.race([requestPromise,new Promise((_,reject)=>setTimeout(()=>reject(new Error('No offline_operations insert was observed after clicking save.')),20000))]);
 const operationId=requestContext.operationId;
 const receipt=await appliedReceipt(operationId,result.userId,requestContext,session,homeworkText);
 await page.getByText(/أكد الخادم حفظ العملية|server confirmed the operation was applied/i).waitFor({state:'visible',timeout:10000});
 const file='teacher-assessment-applied-'+width+'.png';
 await page.screenshot({path:path.join(out,file),fullPage:true});
 evidence.screenshots.push(file);
 evidence.assessment={...(evidence.assessment||{}),status:'applied',operationId,sessionId:session.id,studentId:session.student_id||null,receipt,width};
 return {page,userId:result.userId,operationId};
}
try{
 // Authenticate the teacher first and use only a session returned by its real Supabase session query.
 const teacherAuth=await login(roles[1],390);
 const sessionResponsePromise=teacherAuth.page.waitForResponse(r=>r.url().includes('/rest/v1/sessions')&&r.request().method()==='GET',{timeout:20000});
 await teacherAuth.page.goto(origin+'/teacher?tab=calendar',{waitUntil:'domcontentloaded'});
 const sessionsResponse=await sessionResponsePromise;
 if(!sessionsResponse.ok())fail('Teacher sessions query returned HTTP '+sessionsResponse.status());
 const sessions=await sessionsResponse.json();
 const isDemoSession=row=>/(?:\bDEMO\b|حصة تجريبية|لا تمثل حصة فعلية|not a real class)/i.test(String(row?.title||''));
 const requestedSessionId=process.env.LIVE_DEMO_MUSHAF_SESSION_ID?.trim();
 if(!requestedSessionId)fail('The freshly applied real-class session ID was not passed from the scheduling proof; refusing to inspect an unrelated older lesson.');
 const session=sessions.find(row=>row?.id===requestedSessionId&&row?.title&&row.status!=='cancelled'&&row.student_id&&!isDemoSession(row));
 await teacherAuth.page.close();
 if(!session){
  evidence.status='blocked_owner_missing_real_lesson';
  evidence.ownerBlocker='BLOCKED-OWNER: the authenticated teacher account has no assigned non-demo lesson with a student. The owner must assign one real academy lesson to the authenticated student and teacher accounts before recitation write/readback can be tested.';
  evidence.sessionRowsObserved=sessions.length;
  evidence.nonDemoSessionRows=0;
  fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(evidence,null,2)+'\n');
  console.log(evidence.ownerBlocker);
 }else{
 // A real authenticated write is performed once, at 390px; 1440px repeats the UI/read verification only.
 for(const width of [390,1440]){
  const teacherResult=width===390?await saveTeacherAssessment(session,width):await captureLesson(roles[1],session,width);
  if(width===1440){
   const teacherFile='teacher-lesson-'+width+'.png';
   await teacherResult.page.screenshot({path:path.join(out,teacherFile),fullPage:true});
   evidence.screenshots.push(teacherFile);
  }
  for(const role of [roles[0],roles[2]]){
   const result=await captureLesson(role,session,width);
   evidence.roles.push({role:role.key,width,userId:result.userId,...result.facts,screenshot:result.file});
   await result.page.close();
  }
  evidence.roles.push({role:'teacher',width,userId:teacherResult.userId,screenshot:'teacher-lesson-'+width+'.png',assessmentApplied:width===390});
  await teacherResult.page.close();
 }
 if(evidence.runtimeErrors.length)fail('Browser runtime errors: '+JSON.stringify(evidence.runtimeErrors));
 evidence.status='passed';
 fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(evidence,null,2)+'\n');
 console.log('AUTHENTICATED LIVE LESSON + RECITATION APPLIED PASS '+JSON.stringify(evidence));
 }
}catch(error){
 evidence.status='failed_or_blocked';
 evidence.error=String(error?.stack||error);
 fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(evidence,null,2)+'\n');
 console.error('AUTHENTICATED LIVE LESSON E2E FAILED: '+String(error?.message||error));
 process.exitCode=1;
}finally{
 await Promise.all(contexts.map(context=>context.close().catch(()=>{})));
 await browser.close();
}
