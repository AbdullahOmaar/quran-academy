import { waitForSupabaseAuthSuccess } from './live-auth-retry.mjs';
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { normalizeVisibleSessionTitle, visibleSessionTitle } from './live-real-class-title.mjs';

const origin=(process.env.VISUAL_BASE_URL || process.env.LIVE_VISUAL_BASE_URL||'https://wirdacademy.pages.dev').replace(/\/$/,'');
const output=path.resolve('artifacts/live-real-class-390');
await fs.mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true});
const contexts={
 admin:await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1}),
 teacher:await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1}),
 student:await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1})
};
const pages={admin:await contexts.admin.newPage(),teacher:await contexts.teacher.newPage(),student:await contexts.student.newPage()};
const errors={admin:[],teacher:[],student:[]};
for(const role of Object.keys(pages))pages[role].on('pageerror',error=>errors[role].push(error.message));
for(const page of Object.values(pages)){page.setDefaultTimeout(15000);page.setDefaultNavigationTimeout(25000)}
const evidence={origin,viewport:390,authentication:'authenticated Supabase admin, teacher and student accounts'};
const summary=async value=>fs.writeFile(path.join(output,'summary.json'),JSON.stringify(value,null,2));
const productionWritesAllowed=process.env.LIVE_DEMO_ALLOW_PRODUCTION_WRITES==='true';
function requireProductionWriteApproval(operation){if(!productionWritesAllowed)throw new Error('Owner approval is required before a new production write ('+operation+'); refusing to write. Existing applied receipts remain read-only.');}
const route=async(page,target)=>page.evaluate(path=>{history.pushState({},'',path);dispatchEvent(new PopStateEvent('popstate',{state:null}))},target);
async function ensureLessonSheetOpen(sheet){
 const body=sheet.locator('.lesson-sheet-body');
 if(!(await sheet.evaluate(element=>element.open)))await sheet.locator(':scope > summary').click();
 await body.waitFor({state:'visible',timeout:15000});
 if(!(await sheet.evaluate(element=>element.open)))throw new Error('Lesson Bottom Sheet did not open through its interactive summary.');
}
async function login(role){
 const page=pages[role],email=process.env['LIVE_DEMO_'+role.toUpperCase()+'_EMAIL']?.trim(),password=process.env['LIVE_DEMO_'+role.toUpperCase()+'_PASSWORD'];
 if(!email||!password)throw new Error('Missing LIVE_DEMO credentials for '+role);
 await page.goto(origin+'/login',{waitUntil:'domcontentloaded'});
 await page.locator('#root > *').first().waitFor({state:'visible',timeout:20000});
 await page.locator('.login-card').waitFor({state:'visible',timeout:20000});
 await page.locator('.login-card input[type="email"]').fill(email);
 await page.locator('.login-card input[type="password"]').fill(password);
 // The workspace's authoritative directory RPC returns person_id and user_id together.
 // Match the exact authenticated subject; never assume the first visible student/teacher row is this account.
 const personPromise=role==='admin'?null:page.waitForResponse(r=>r.url().includes('/rest/v1/rpc/academy_visible_people')&&r.request().method()==='POST',{timeout:60000}).catch(()=>null);
 const authRequests=[],authResponses=[],failedAuthRequests=[],apiRequests=[],apiResponses=[],failedApiRequests=[];
 const pendingApiRequests=new Map();
 const isIdentityApi=pathname=>['/rest/v1/profiles','/rest/v1/academy_memberships','/rest/v1/students','/rest/v1/teachers','/rest/v1/rpc/academy_visible_people'].some(prefix=>pathname.startsWith(prefix));
 const onRequest=request=>{
  const pathname=new URL(request.url()).pathname;
  if(pathname.includes('/auth/v1/token')&&request.method()==='POST')authRequests.push(pathname);
  else if(isIdentityApi(pathname)){const item={method:request.method(),path:pathname};apiRequests.push(item);pendingApiRequests.set(request,item);}
 };
 const onRequestFailed=request=>{
  const pathname=new URL(request.url()).pathname;
  if(pathname.includes('/auth/v1/token'))failedAuthRequests.push(request.failure()?.errorText||'request failed');
  else if(isIdentityApi(pathname)){failedApiRequests.push({method:request.method(),path:pathname,failure:request.failure()?.errorText||'request failed'});pendingApiRequests.delete(request);}
 };
 const onResponse=response=>{
  const pathname=new URL(response.url()).pathname;
  if(pathname.includes('/auth/v1/token'))authResponses.push({status:response.status(),path:pathname});
  else if(isIdentityApi(pathname)){apiResponses.push({status:response.status(),path:pathname});pendingApiRequests.delete(response.request());}
 };
 page.on('request',onRequest);page.on('requestfailed',onRequestFailed);page.on('response',onResponse);
 const response=await waitForSupabaseAuthSuccess(page,()=>page.locator('.login-card').evaluate(card=>{const form=card instanceof HTMLFormElement?card:card.querySelector('form');if(!(form instanceof HTMLFormElement))throw new Error('Authenticated login form was not found.');form.requestSubmit()}),{role,timeoutMs:30000,maxAttempts:5});
 if(!response){
  const visibleError=await page.locator('.login-card .error-box').first().textContent().catch(()=>'');
  const formState=await page.locator('.login-card').evaluate(form=>({emailPresent:Boolean(form.querySelector('input[type="email"]')?.value),passwordPresent:Boolean(form.querySelector('input[type="password"]')?.value),submitDisabled:Boolean(form.querySelector('button[type="submit"]')?.disabled)}));
  throw new Error(role+' login sent no observable Supabase Auth response: '+JSON.stringify({url:page.url(),authRequests,failedAuthRequests,authResponses,apiResponses,visibleError,formState}));
 }
 if(!response.ok())throw new Error(role+' Supabase login failed: HTTP '+response.status());
 const auth=await response.json();
 if(!auth?.user?.id||String(auth.user.email||'').toLowerCase()!==email.toLowerCase())throw new Error(role+' login did not return the expected authenticated identity');
 const expectedRoute='/'+role;
 await page.waitForURL(url=>url.pathname===expectedRoute||url.pathname.startsWith(expectedRoute+'/'),{timeout:60000}).catch(async()=>{
  const diagnostic=await page.evaluate(()=>({
   route:location.pathname+location.search,
   visibleError:document.querySelector('.login-card .error-box')?.textContent||document.querySelector('.form-error')?.textContent||'',
   heading:document.querySelector('h1')?.textContent||'',
   body:document.body.innerText.slice(0,900)
  }));
  throw new Error(role+' Supabase Auth returned HTTP '+response.status()+' for the expected user but did not route to '+expectedRoute+': '+JSON.stringify({...diagnostic,authRequests,authResponses,failedAuthRequests,apiRequests,apiResponses,failedApiRequests,pendingApiRequests:[...pendingApiRequests.values()],pageErrors:errors[role]}));
 });
 await page.locator('.app-topbar .top-actions').waitFor({state:'visible',timeout:60000});
 page.off('request',onRequest);page.off('requestfailed',onRequestFailed);page.off('response',onResponse);
 let personId=null;
 if(personPromise){
  await page.evaluate(()=>window.dispatchEvent(new Event('ward-workspace-refresh')));
  const personResponse=await personPromise;
  if(!personResponse?.ok())throw new Error(role+' authenticated academy directory lookup did not return a successful RPC response; cannot safely schedule a class for a different account.');
  const body=await personResponse.json();
  const person=Array.isArray(body)?body.find(row=>row?.user_id===auth.user.id&&row?.role===role):null;
  if(!person?.person_id)throw new Error(role+' authenticated identity is missing from academy_visible_people; cannot safely schedule a class for a different account.');
  personId=person.person_id;
 }
 return {userId:auth.user.id,personId};
}
async function waitForWorkspaceReady(page,role,expectLoading=false){
 if(expectLoading){
  await page.waitForFunction(()=>Boolean(document.querySelector('.workspace-state')),null,{timeout:15000})
   .catch(error=>{throw new Error(role+' workspace refresh event did not enter the loading state: '+error.message)});
 }
 await page.waitForFunction(()=>{
  const state=document.querySelector('.workspace-state');
  if(state?.classList.contains('is-error'))throw new Error((state.innerText||'').slice(0,500));
  const workspaceSettled=!state||getComputedStyle(state).display==='none'||getComputedStyle(state).visibility==='hidden'||getComputedStyle(state).opacity==='0';
  return workspaceSettled;
 },null,{timeout:60000}).catch(error=>{throw new Error(role+' authenticated workspace did not finish refreshing: '+error.message)});
}
async function refreshRoleWorkspace(role,expectedIdentity,expectedSessionId){
 const page=pages[role];
 if(!expectedIdentity?.userId||!expectedIdentity?.personId)throw new Error(role+' authenticated identity is missing before workspace refresh.');
 // Keep the already-authenticated role context. Re-entering /login can race auth restoration and wait forever for the directory RPC.
 await page.waitForTimeout(2600);
 const sessionsReadback=page.waitForResponse(response=>{
  if(!response.url().includes('/rest/v1/sessions?')||response.request().method()!=='GET')return false;
  const token=(response.request().headers().authorization||'').split(' ').pop();
  try{return JSON.parse(Buffer.from(token.split('.')[1],'base64url').toString('utf8')).sub===expectedIdentity.userId}catch{return false}
 },{timeout:60000});
 await page.evaluate(()=>window.dispatchEvent(new Event('ward-workspace-refresh')));
 await waitForWorkspaceReady(page,role,true);
 const response=await sessionsReadback;
 if(!response.ok())throw new Error(role+' workspace refresh returned HTTP '+response.status());
 const rows=await response.json();
 if(!Array.isArray(rows)||!rows.some(row=>row.id===expectedSessionId))throw new Error(role+' authenticated server session readback did not include the newly applied class: '+JSON.stringify({expectedSessionId,rowCount:Array.isArray(rows)?rows.length:null}));
}
function academyLocalParts(instant,timezone='Africa/Cairo'){
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(instant);
 const value=type=>parts.find(part=>part.type===type)?.value||'';
 return {date:value('year')+'-'+value('month')+'-'+value('day'),time:value('hour')+':'+value('minute')};
}
async function waitForAppliedSchedule(page,operationId,adminUserId,requestContext,timeoutMs=60000){
 if(!requestContext?.url||!requestContext?.headers?.authorization||!requestContext?.headers?.apikey){
  throw new Error('Cannot verify trusted worker receipt: authenticated Supabase request context was not captured.');
 }
 const sourceUrl=new URL(requestContext.url);
 const endpoint=new URL('/rest/v1/offline_operations',sourceUrl.origin);
 endpoint.searchParams.set('select','client_operation_id,status,last_error_message,error_message,created_by');
 endpoint.searchParams.set('client_operation_id','eq.'+operationId);
 endpoint.searchParams.set('created_by','eq.'+adminUserId);
 const headers={
  apikey:requestContext.headers.apikey,
  authorization:requestContext.headers.authorization,
  accept:'application/json',
  'accept-profile':'quran_academy'
 };
 const deadline=Date.now()+timeoutMs;
 let lastStatus='not_read';
 while(Date.now()<deadline){
  const response=await fetch(endpoint,{method:'GET',headers});
  if(!response.ok)throw new Error('Could not read trusted worker receipt: Supabase REST HTTP '+response.status);
  const rows=await response.json();
  const row=Array.isArray(rows)?rows.find(item=>item.client_operation_id===operationId):null;
  if(row?.status==='applied'){
   const sessionUrl=new URL('/rest/v1/sessions',sourceUrl.origin);
   sessionUrl.searchParams.set('select','id,student_id,teacher_id,title,status,client_operation_id');
   sessionUrl.searchParams.set('client_operation_id','eq.'+operationId);
   const sessionResponse=await fetch(sessionUrl,{method:'GET',headers});
   if(!sessionResponse.ok)throw new Error('Worker receipt is applied but session readback failed: HTTP '+sessionResponse.status);
   const sessions=await sessionResponse.json();
   const saved=Array.isArray(sessions)?sessions.find(item=>item.client_operation_id===operationId):null;
   if(!saved?.id)throw new Error('Worker reported applied but the normalized session row is missing.');
   return {status:'applied',operationId,sessionId:saved.id,sessionStatus:saved.status,serverReadback:true};
  }
  if(row?.status==='failed'||row?.status==='conflict'){
   throw new Error('Trusted worker did not apply the scheduled class: '+JSON.stringify({status:row.status,error:row.last_error_message||row.error_message||null}));
  }
  lastStatus=row?.status||'missing';
  await new Promise(resolve=>setTimeout(resolve,1000));
 }
 throw new Error('Timed out waiting for trusted worker receipt status=applied for session.schedule operation '+operationId+'; last status='+lastStatus);
}
async function readHomeworkAssignment(requestContext,filters,timeoutMs=60000){
 if(!requestContext?.url||!requestContext?.headers?.authorization||!requestContext?.headers?.apikey)throw new Error('Cannot verify homework assignment: authenticated Supabase request context was not captured.');
 const sourceUrl=new URL(requestContext.url);
 const url=new URL('/rest/v1/homework_assignments_with_state',sourceUrl.origin);
 url.searchParams.set('select','id,title,student_id,teacher_id,due_at,lifecycle_status');
 if(filters.id)url.searchParams.set('id','eq.'+filters.id);
 if(filters.title)url.searchParams.set('title','eq.'+filters.title);
 if(filters.studentId)url.searchParams.set('student_id','eq.'+filters.studentId);
 if(filters.teacherId)url.searchParams.set('teacher_id','eq.'+filters.teacherId);
 const headers={apikey:requestContext.headers.apikey,authorization:requestContext.headers.authorization,accept:'application/json','accept-profile':'quran_academy'};
 const deadline=Date.now()+timeoutMs;
 let lastCount=0;
 while(Date.now()<deadline){
  const response=await fetch(url,{headers});
  if(!response.ok)throw new Error('Authenticated homework readback failed: HTTP '+response.status);
  const rows=await response.json();
  lastCount=Array.isArray(rows)?rows.length:0;
  const row=Array.isArray(rows)?rows.find(item=>(!filters.id||item.id===filters.id)&&(!filters.title||item.title===filters.title)&&(!filters.studentId||item.student_id===filters.studentId)&&(!filters.teacherId||item.teacher_id===filters.teacherId)):null;
  if(row?.id)return row;
  await new Promise(resolve=>setTimeout(resolve,1000));
 }
 throw new Error('Timed out waiting for authenticated homework_assignments_with_state readback: '+JSON.stringify({...filters,lastVisibleRowCount:lastCount}));
}
async function findExistingHomeworkForSession(requestContext,studentId,teacherId,sessionId){
 if(!requestContext?.url||!requestContext?.headers?.authorization||!requestContext?.headers?.apikey)throw new Error('Cannot check existing homework: authenticated teacher Supabase context was not captured.');
 const sourceUrl=new URL(requestContext.url);
 const url=new URL('/rest/v1/homework_assignments_with_state',sourceUrl.origin);
 url.searchParams.set('select','id,title,student_id,teacher_id,due_at,lifecycle_status');
 url.searchParams.set('title','ilike.*'+sessionId+'*');
 url.searchParams.set('student_id','eq.'+studentId);
 url.searchParams.set('teacher_id','eq.'+teacherId);
 url.searchParams.set('limit','10');
 const response=await fetch(url,{headers:{apikey:requestContext.headers.apikey,authorization:requestContext.headers.authorization,accept:'application/json','accept-profile':'quran_academy'}});
 if(!response.ok)throw new Error('Existing session-linked homework lookup failed: HTTP '+response.status);
 const rows=await response.json();
 const matches=Array.isArray(rows)?rows.filter(row=>String(row.title||'').includes(sessionId)&&row.student_id===studentId&&row.teacher_id===teacherId):[];
 if(matches.length>1)throw new Error('Duplicate session-linked homework assignments already exist; refusing another write: '+JSON.stringify(matches.map(row=>row.id)));
 return matches[0]||null;
}
async function waitForAppliedAction(operationId,actorUserId,requestContext,kind,sessionId,timeoutMs=60000){
 if(!requestContext?.url||!requestContext?.headers?.authorization||!requestContext?.headers?.apikey)throw new Error('Cannot verify '+kind+' receipt: authenticated teacher Supabase context was not captured.');
 const sourceUrl=new URL(requestContext.url);
 const headers={apikey:requestContext.headers.apikey,authorization:requestContext.headers.authorization,accept:'application/json','accept-profile':'quran_academy'};
 const operationUrl=new URL('/rest/v1/offline_operations',sourceUrl.origin);
 operationUrl.searchParams.set('select','client_operation_id,operation_type,status,last_error_message,error_message,created_by');
 operationUrl.searchParams.set('client_operation_id','eq.'+operationId);
 operationUrl.searchParams.set('created_by','eq.'+actorUserId);
 const deadline=Date.now()+timeoutMs;
 let lastStatus='not_read';
 while(Date.now()<deadline){
  const response=await fetch(operationUrl,{headers});
  if(!response.ok)throw new Error('Could not read '+kind+' worker receipt: HTTP '+response.status);
  const rows=await response.json();
  const row=Array.isArray(rows)?rows.find(item=>item.client_operation_id===operationId&&item.operation_type===kind):null;
  if(row?.status==='failed'||row?.status==='conflict')throw new Error(kind+' was not applied: '+JSON.stringify({status:row.status,error:row.last_error_message||row.error_message||null}));
  if(row?.status==='applied'){
   const readRows=async(table,select)=>{
    const url=new URL('/rest/v1/'+table,sourceUrl.origin);
    url.searchParams.set('select',select);
    url.searchParams.set('client_operation_id','eq.'+operationId);
    const result=await fetch(url,{headers});
    if(!result.ok)throw new Error(kind+' applied but '+table+' readback failed: HTTP '+result.status);
    return await result.json();
   };
   if(kind==='attendance.mark'){
    const attendance=await readRows('attendance','id,session_id,student_id,status,client_operation_id');
    const saved=Array.isArray(attendance)?attendance.find(item=>item.session_id===sessionId&&item.status==='present'):null;
    if(!saved?.id)throw new Error('Attendance worker receipt is applied but the normalized present row is missing.');
    return {status:'applied',operationId,attendanceId:saved.id,sessionId:saved.session_id,studentId:saved.student_id,attendanceStatus:saved.status,serverReadback:true};
   }
   if(kind==='recitation.submit'){
    const learning=await readRows('learning_records','id,session_id,student_id,teacher_id,homework,client_operation_id');
    const record=Array.isArray(learning)?learning.find(item=>item.session_id===sessionId):null;
    if(!record?.id)throw new Error('Recitation worker receipt is applied but the normalized learning record is missing.');
    const assessments=await readRows('recitation_assessments','id,learning_record_id,memorization_score,tajweed_score,fluency_score,focus_score,homework,client_operation_id');
    const assessment=Array.isArray(assessments)?assessments.find(item=>item.learning_record_id===record.id):null;
    if(!assessment?.id)throw new Error('Recitation worker receipt is applied but its normalized assessment row is missing.');
    const homeworkText='مراجعة سورة الفاتحة، الآيات ١–٥.';
    if(record.homework!==homeworkText||assessment.homework!==homeworkText)throw new Error('Applied recitation must persist the homework text on the same session-linked learning record and assessment.');
    return {status:'applied',operationId,learningRecordId:record.id,assessmentId:assessment.id,sessionId:record.session_id,homework:{text:record.homework,sessionId:record.session_id,learningRecordId:record.id,assessmentId:assessment.id,linkedToSession:true},scores:{memorization:assessment.memorization_score,tajweed:assessment.tajweed_score,fluency:assessment.fluency_score,focus:assessment.focus_score},serverReadback:true};
   }
   throw new Error('Unsupported live action proof type: '+kind);
  }
  lastStatus=row?.status||'missing';
  await new Promise(resolve=>setTimeout(resolve,1000));
 }
 throw new Error('Timed out waiting for '+kind+' operation '+operationId+' to reach applied; last status='+lastStatus);
}
async function findExistingAppliedRecitation(requestContext,actorUserId,sessionId,studentId,teacherId){
 if(!requestContext?.url||!requestContext?.headers?.authorization||!requestContext?.headers?.apikey)throw new Error('Cannot check existing recitation: authenticated teacher Supabase context was not captured.');
 const sourceUrl=new URL(requestContext.url);
 const headers={apikey:requestContext.headers.apikey,authorization:requestContext.headers.authorization,accept:'application/json','accept-profile':'quran_academy'};
 const learningUrl=new URL('/rest/v1/learning_records',sourceUrl.origin);
 learningUrl.searchParams.set('select','id,session_id,student_id,teacher_id,homework,client_operation_id');
 learningUrl.searchParams.set('session_id','eq.'+sessionId);
 learningUrl.searchParams.set('student_id','eq.'+studentId);
 learningUrl.searchParams.set('teacher_id','eq.'+teacherId);
 learningUrl.searchParams.set('limit','10');
 const learningResponse=await fetch(learningUrl,{headers});
 if(!learningResponse.ok)throw new Error('Existing session-linked learning record lookup failed: HTTP '+learningResponse.status);
 const learningRows=await learningResponse.json();
 const records=Array.isArray(learningRows)?learningRows.filter(row=>row.session_id===sessionId&&row.student_id===studentId&&row.teacher_id===teacherId):[];
 if(records.length>1)throw new Error('Duplicate learning records already exist for this session/student/teacher; refusing another recitation write: '+JSON.stringify(records.map(row=>row.id)));
 if(!records.length)return null;
 const record=records[0];
 if(!record.client_operation_id)throw new Error('Existing learning record has no client operation ID; refusing to create a second assessment.');
 const operationUrl=new URL('/rest/v1/offline_operations',sourceUrl.origin);
 operationUrl.searchParams.set('select','client_operation_id,operation_type,status,created_by,last_error_message,error_message');
 operationUrl.searchParams.set('client_operation_id','eq.'+record.client_operation_id);
 operationUrl.searchParams.set('created_by','eq.'+actorUserId);
 operationUrl.searchParams.set('operation_type','eq.recitation.submit');
 const operationResponse=await fetch(operationUrl,{headers});
 if(!operationResponse.ok)throw new Error('Existing recitation operation lookup failed: HTTP '+operationResponse.status);
 const operationRows=await operationResponse.json();
 const operation=Array.isArray(operationRows)?operationRows.find(row=>row.client_operation_id===record.client_operation_id&&row.operation_type==='recitation.submit'&&row.created_by===actorUserId):null;
 if(!operation||operation.status!=='applied')throw new Error('Existing learning record does not have a matching applied recitation.submit receipt.');
 const assessmentUrl=new URL('/rest/v1/recitation_assessments',sourceUrl.origin);
 assessmentUrl.searchParams.set('select','id,learning_record_id,memorization_score,tajweed_score,fluency_score,focus_score,homework,client_operation_id');
 assessmentUrl.searchParams.set('learning_record_id','eq.'+record.id);
 assessmentUrl.searchParams.set('limit','10');
 const assessmentResponse=await fetch(assessmentUrl,{headers});
 if(!assessmentResponse.ok)throw new Error('Existing recitation assessment lookup failed: HTTP '+assessmentResponse.status);
 const assessmentRows=await assessmentResponse.json();
 const assessments=Array.isArray(assessmentRows)?assessmentRows.filter(row=>row.learning_record_id===record.id):[];
 if(assessments.length!==1)throw new Error('Existing learning record must have exactly one normalized recitation assessment: '+JSON.stringify({learningRecordId:record.id,assessmentIds:assessments.map(row=>row.id)}));
 const assessment=assessments[0],homeworkText='مراجعة سورة الفاتحة، الآيات ١–٥.';
 if(record.homework!==homeworkText||assessment.homework!==homeworkText||assessment.client_operation_id!==record.client_operation_id)throw new Error('Existing applied recitation readback does not match the expected session-linked homework/operation.');
 return {status:'applied',operationId:record.client_operation_id,learningRecordId:record.id,assessmentId:assessment.id,sessionId:record.session_id,homework:homeworkText,scores:{memorization:assessment.memorization_score,tajweed:assessment.tajweed_score,fluency:assessment.fluency_score,focus:assessment.focus_score},serverReadback:true,reusedExistingAppliedReceipt:true};
}
async function waitForRoleSession(page,role,session){
 await route(page,'/'+role+(role==='student'?'?tab=classes':'?tab=calendar'));
 try{
  // The data-session-id is the stable identity. Customer-facing titles intentionally
  // sanitize internal UUID/demo suffixes, so never compare the raw worker title.
  await page.waitForFunction(sessionId=>{
   const row=document.querySelector('[data-session-id="'+sessionId+'"]');
   const text=(row?.innerText||'').trim();
   const uuidSuffix=/[—–|·-]\s*[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
   return Boolean(row&&text&&!uuidSuffix.test(text));
  },session.id,{timeout:45000});
 }catch(error){
  const diagnostic=await page.evaluate(sessionId=>({url:location.href,bodyText:(document.body.innerText||'').slice(0,1800),exactSessionRow:Boolean(document.querySelector('[data-session-id="'+sessionId+'"]')),sessionCacheKeys:Object.keys(localStorage).filter(key=>key.startsWith('ward-sessions-auth-')),outbox:(()=>{try{return JSON.parse(localStorage.getItem('ward-typed-outbox-v1')||'[]').map(item=>({type:item.operation?.type,entityId:item.operation?.entityId,accepted:item.accepted,attempts:item.attempts,lastError:item.lastError||null}))}catch{return[]}})()}),session.id);
  throw new Error(role+' did not render the worker-applied session ID '+session.id+' with a non-empty sanitized visible row: '+JSON.stringify(diagnostic)+'; '+error.message);
 }
}
try{
 let title='', adminRestRequestContext=null, capturedScheduleOperationId=null, created=null;
 let teacherRestRequestContext=null, studentRestRequestContext=null;
 const capturedActionOperationIds={};
 // Attach both role listeners before login: workspace hydration can fetch and cache
 // all REST rows during login, leaving no later request from which to recover JWT headers.
 pages.student.on('request',request=>{
  const headers=request.headers();
  if(request.url().includes('/rest/v1/')&&headers.authorization&&headers.apikey)studentRestRequestContext={url:request.url(),headers};
 });
 pages.teacher.on('request',request=>{
  const headers=request.headers();
  if(request.url().includes('/rest/v1/')&&headers.authorization&&headers.apikey)teacherRestRequestContext={url:request.url(),headers};
  if(request.url().includes('/rest/v1/offline_operations')&&request.method()==='POST'){
   try{
    const body=request.postDataJSON(),rows=Array.isArray(body)?body:[body];
    const row=rows.find(item=>created?.id&&['attendance.mark','recitation.submit'].includes(item?.operation_type)&&item.payload?.data?.sessionId===created.id);
    if(row?.client_operation_id)capturedActionOperationIds[row.operation_type]=row.client_operation_id;
   }catch{}
  }
 });
 pages.admin.on('request',request=>{
  const headers=request.headers();
  if(request.url().includes('/rest/v1/')&&headers.authorization&&headers.apikey)adminRestRequestContext={url:request.url(),headers};
  if(request.url().includes('/rest/v1/offline_operations')&&request.method()==='POST'){
   try{
    const body=request.postDataJSON(),rows=Array.isArray(body)?body:[body];
    const row=rows.find(item=>item?.operation_type==='session.schedule'&&item.payload?.data?.title===title);
    if(row?.client_operation_id)capturedScheduleOperationId=row.client_operation_id;
   }catch{}
  }
 });
 let adminAcademyTimezoneResponse=null;
 pages.admin.on('response',response=>{
  if(response.url().includes('/rest/v1/academies?')&&response.request().method()==='GET'){
   adminAcademyTimezoneResponse={status:response.status(),url:response.url()};
  }
 });
 // Serialize password grants to avoid simultaneous transactions against the shared Supabase database.
  const adminIdentity=await login('admin');
  const teacherIdentity=await login('teacher');
  const studentIdentity=await login('student');
 const adminUserId=adminIdentity.userId;
 // Login's top bar can render before the authenticated workspace snapshot finishes.
 // Scheduling before the academies.timezone read resolves makes App.tsx fall back to
 // the browser timezone, shifting Cairo wall time into a future UTC instant.
 const timezoneDeadline=Date.now()+60000;
 while(!adminAcademyTimezoneResponse&&Date.now()<timezoneDeadline)await new Promise(resolve=>setTimeout(resolve,100));
 if(!adminAcademyTimezoneResponse||adminAcademyTimezoneResponse.status<200||adminAcademyTimezoneResponse.status>=300){
  throw new Error('Admin academy timezone did not load successfully before scheduling: '+JSON.stringify(adminAcademyTimezoneResponse));
 }
 await pages.admin.waitForFunction(()=>{
  const state=document.querySelector('.workspace-state');
  if(state?.classList.contains('is-error'))throw new Error('Authenticated admin workspace failed to load: '+(state.innerText||'').slice(0,500));
  const workspaceSettled=!state||getComputedStyle(state).display==='none'||getComputedStyle(state).visibility==='hidden'||getComputedStyle(state).opacity==='0';
  return workspaceSettled;
 },null,{timeout:60000});
 await route(pages.admin,'/admin?tab=sessions');
 const disclosure=pages.admin.locator('details.form-disclosure').first();
 await disclosure.locator(':scope > summary').click();
 const form=pages.admin.locator('form.admin-form').filter({hasText:/إنشاء حصة جديدة|Create a new class/}).first();
 await form.waitFor({state:'visible'});
 const studentSelect=form.getByLabel('الطالب');
 const teacherSelect=form.getByLabel('المعلم');
 await pages.admin.screenshot({path:path.join(output,'admin-scheduling-form-390.png'),fullPage:true});
 try{
  // The first admin form on the page is not guaranteed to be the scheduling form.
  // Scope readiness to the exact form selected above instead of document.querySelector('form.admin-form').
  await pages.admin.waitForFunction(()=>[...document.querySelectorAll('form.admin-form')].some(f=>{
   const isScheduleForm=/إنشاء حصة جديدة|Create a new class/.test(f.innerText||'');
   if(!isScheduleForm)return false;
   const labels=[...f.querySelectorAll('label')];
   const student=labels.find(x=>/الطالب|Student/.test(x.textContent||''))?.querySelector('select');
   const teacher=labels.find(x=>/المعلم|Teacher/.test(x.textContent||''))?.querySelector('select');
   return Boolean(student&&teacher&&student.options.length>1&&teacher.options.length>1);
  }),null,{timeout:45000});
 }catch(error){
  const diagnostic=await pages.admin.evaluate(()=>({
   url:location.href,
   title:document.title,
   forms:[...document.querySelectorAll('form.admin-form')].map(f=>({text:(f.innerText||'').slice(0,700),selects:[...f.querySelectorAll('select')].map(s=>({label:s.labels?.[0]?.innerText||'',options:[...s.options].map(o=>({value:o.value,text:o.textContent})).slice(0,12)}))})),
   bodyText:(document.body.innerText||'').slice(0,2200),
   authCacheKeys:Object.keys(localStorage).filter(key=>key.includes('-auth-'))
  }));
  await fs.writeFile(path.join(output,'failure-diagnostic.json'),JSON.stringify({error:String(error?.stack||error),diagnostic},null,2));
  throw new Error('Authenticated admin scheduling roster did not become ready: '+JSON.stringify(diagnostic)+'; '+error.message);
 }
 const studentOption=await studentSelect.locator('option').evaluateAll((options,expected)=>options.find(option=>option.value===expected)?.value||'',studentIdentity.personId);
 const teacherOption=await teacherSelect.locator('option').evaluateAll((options,expected)=>options.find(option=>option.value===expected)?.value||'',teacherIdentity.personId);
 if(!studentOption||!teacherOption)throw new Error('Admin scheduling roster does not contain the exact authenticated demo student/teacher identities: '+JSON.stringify({studentPersonId:studentIdentity.personId,teacherPersonId:teacherIdentity.personId}));
 await studentSelect.selectOption(studentOption);
 await teacherSelect.selectOption(teacherOption);
 const studentName=await studentSelect.locator('option:checked').textContent();
 const teacherName=await teacherSelect.locator('option:checked').textContent();
 const sessionsStorageKey='ward-sessions-auth-'+adminUserId;
 let nextAvailableSlot=null;
 let reuseProbe={contextCaptured:false,selectedStudentId:studentOption,selectedTeacherId:teacherOption,serverRows:0,matchingDemoRows:0};
 // Reuse an already admin-scheduled demo class only when the authenticated server confirms it is startable now. This prevents every retry from stacking another future booking for the same two demo people.
 const reusableSession=await (async()=>{
  if(!adminRestRequestContext?.url||!adminRestRequestContext?.headers?.authorization||!adminRestRequestContext?.headers?.apikey){reuseProbe.reason='admin REST auth context was not captured before the workspace loaded';return null;}
  reuseProbe.contextCaptured=true;
  const historyEndpoint=new URL('/rest/v1/sessions',new URL(adminRestRequestContext.url).origin);
  historyEndpoint.searchParams.set('select','id,title,status,starts_at,ends_at,student_id,teacher_id,client_operation_id');
  historyEndpoint.searchParams.set('student_id','eq.'+studentOption);
  historyEndpoint.searchParams.set('teacher_id','eq.'+teacherOption);
  historyEndpoint.searchParams.set('title','ilike.*متابعة حفظ سورة*وِرد أكاديمي*');
  historyEndpoint.searchParams.set('order','starts_at.desc');
  historyEndpoint.searchParams.set('limit','100');
  const historyResponse=await fetch(historyEndpoint,{headers:{apikey:adminRestRequestContext.headers.apikey,authorization:adminRestRequestContext.headers.authorization,accept:'application/json','accept-profile':'quran_academy'}});
  if(!historyResponse.ok)throw new Error('Could not read existing production demo-session history before any write: HTTP '+historyResponse.status);
  const historyRows=await historyResponse.json();
  const historyMatches=Array.isArray(historyRows)?historyRows.filter(row=>row.student_id===studentOption&&row.teacher_id===teacherOption&&String(row.title||'').startsWith('متابعة حفظ سورة ')&&String(row.title||'').includes(' — وِرد أكاديمي — ')):[];
  reuseProbe.historicalDemoRows=historyMatches.length;
  if(historyMatches.length>1)throw new Error('Multiple historical production demo sessions already exist for this authenticated pair; refusing any new write or cleanup: '+JSON.stringify(historyMatches.map(row=>({id:row.id,status:row.status}))));
  const endpoint=new URL('/rest/v1/sessions',new URL(adminRestRequestContext.url).origin);
  endpoint.searchParams.set('select','id,title,status,starts_at,ends_at,student_id,teacher_id,mode,client_operation_id');
  endpoint.searchParams.set('status','eq.planned');
  endpoint.searchParams.set('starts_at','lte.'+new Date(Date.now()+15*60*1000).toISOString());
  endpoint.searchParams.set('ends_at','gt.'+new Date().toISOString());
  endpoint.searchParams.set('order','starts_at.asc');
  endpoint.searchParams.set('limit','100');
  const response=await fetch(endpoint,{headers:{apikey:adminRestRequestContext.headers.apikey,authorization:adminRestRequestContext.headers.authorization,accept:'application/json','accept-profile':'quran_academy'}});
  reuseProbe.httpStatus=response.status;
  if(!response.ok)throw new Error('Could not read startable demo sessions from authenticated server: HTTP '+response.status);
  const rows=await response.json();
  reuseProbe.serverRows=Array.isArray(rows)?rows.length:0;
  const demoRows=Array.isArray(rows)?rows.filter(row=>String(row.title||'').startsWith('متابعة حفظ سورة ')&&String(row.title||'').includes(' — وِرد أكاديمي — ')&&row.client_operation_id):[];
  reuseProbe.matchingDemoRows=demoRows.length;
  const pairRows=demoRows.filter(row=>row.student_id===studentOption&&row.teacher_id===teacherOption);
  if(pairRows.length>1)throw new Error('Multiple startable production demo sessions already exist for this authenticated pair; refusing any further writes: '+JSON.stringify(pairRows.map(row=>row.id)));
  return pairRows[0]||null;
 })();
 if(!reuseProbe.contextCaptured)throw new Error('Could not verify historical production demo sessions; refusing to create a new session.');
 if(!reusableSession&&reuseProbe.historicalDemoRows>0)throw new Error('A historical demo session already exists for this authenticated pair but is not startable; refusing to create a duplicate regardless of write approval. Reuse probe: '+JSON.stringify(reuseProbe));
 evidence.adminReuseProbe=reuseProbe;
 if(reusableSession){
  created={id:reusableSession.id,title:reusableSession.title,status:reusableSession.status,startsAt:reusableSession.starts_at,endsAt:reusableSession.ends_at,studentId:reusableSession.student_id,teacherId:reusableSession.teacher_id,mode:reusableSession.mode,duration:Math.round((Date.parse(reusableSession.ends_at)-Date.parse(reusableSession.starts_at))/60000)};
  title=created.title;
  capturedScheduleOperationId=reusableSession.client_operation_id;
  evidence.adminReusedStartableSession=true;
 }else{
 requireProductionWriteApproval('session.schedule');
 const nextAvailableSlot=await pages.admin.evaluate(key=>{
  const maxDurationMinutes=45;
  const minDurationMinutes=15;
  const padMs=2*60*1000;
  let rows=[];
  try{rows=JSON.parse(localStorage.getItem(key)||'[]')}catch{}
  const intervals=rows.filter(row=>row&&row.status!=='cancelled'&&row.status!=='completed').map(row=>{
   const start=Date.parse(row.startsAt||'');
   const end=Date.parse(row.endsAt||'');
   const fallback=Number.isFinite(start)?start+Math.max(1,Number(row.duration)||45)*60000:NaN;
   return {start,end:Number.isFinite(end)?end:fallback};
  }).filter(row=>Number.isFinite(row.start)&&Number.isFinite(row.end)&&row.end>row.start).sort((a,b)=>a.start-b.start);
  let candidate=Date.now()+padMs;
  let durationMinutes=maxDurationMinutes;
  for(const interval of intervals){
   if(interval.end<=candidate)continue;
   if(candidate>=interval.start&&candidate<interval.end){
    candidate=interval.end+padMs;
    continue;
   }
   if(candidate<interval.start&&candidate+durationMinutes*60000>interval.start){
    const availableMinutes=Math.floor((interval.start-candidate-padMs)/300000)*5;
    if(availableMinutes>=minDurationMinutes){
     durationMinutes=Math.min(maxDurationMinutes,availableMinutes);
     break;
    }
    candidate=interval.end+padMs;
   }
  }
  return {startsAt:candidate,durationMinutes};
 },sessionsStorageKey);
 // Never create another future booking as a substitute for an immediately startable class.
 // If the current timetable has no startable slot, fail with evidence instead of stacking retries.
 const delayMs=nextAvailableSlot.startsAt-Date.now();
 if(delayMs>15*60*1000)throw new Error('No currently startable demo class was found and the next conflict-free slot is '+Math.round(delayMs/60000)+' minutes away; refusing to create another future booking. Reuse probe: '+JSON.stringify({reuseProbe,slot:nextAvailableSlot}));
 // Prefer the immediate free window. If a 45-minute class would overlap the next
 // existing class, use the longest 5-minute increment (minimum 15) that still fits.
 const now=new Date(nextAvailableSlot.startsAt);
 const local=academyLocalParts(now);
 const dateField=form.getByLabel('التاريخ');
 const minDate=await dateField.getAttribute('min');
 if(minDate&&local.date<minDate)throw new Error('Academy date unexpectedly precedes the schedule form minimum: '+JSON.stringify({academyDate:local.date,minDate}));
 title='متابعة حفظ سورة الفاتحة — وِرد أكاديمي — '+randomUUID();
 await form.getByLabel('الحلقة').selectOption('');
 await form.getByLabel('عنوان الحصة').fill(title);
 await dateField.fill(local.date);
 await form.getByLabel('الوقت').fill(local.time);
 await form.getByLabel('المدة بالدقائق').fill(String(nextAvailableSlot.durationMinutes));
 await form.getByLabel('نوع الحصة').selectOption('in_person');
 const submit=form.getByRole('button',{name:/إنشاء الحصة|Create class/});
 requireProductionWriteApproval('session.schedule');
 await submit.click();
 // Authenticated workspaces use an auth-scoped device cache, never the demo fixture key.
 let scheduleFormDiagnostics=null;
 try{
  const createdHandle=await pages.admin.waitForFunction(({key,expected})=>{
   try{
    const row=JSON.parse(localStorage.getItem(key)||'[]').find(item=>item.title===expected&&item.id);
    if(row)return JSON.stringify(row);
   }catch{}
   const errors=[...document.querySelectorAll('form.admin-form .form-error')].map(node=>(node.innerText||'').trim()).filter(Boolean);
   return errors.length?JSON.stringify({status:'rejected',errors}):false;
  },{key:sessionsStorageKey,expected:title},{timeout:20000});
  const createdSnapshot=await createdHandle.jsonValue();
  created=JSON.parse(createdSnapshot);
  if(created?.status==='rejected')throw new Error('Admin scheduling form rejected: '+JSON.stringify(created.errors||[]));
 }catch(error){
  scheduleFormDiagnostics=await pages.admin.evaluate(({key,expected})=>{
   const form=[...document.querySelectorAll('form.admin-form')].find(node=>/إنشاء حصة جديدة|Create a new class/.test(node.innerText||''));
   const field=label=>{const item=[...(form?.querySelectorAll('label')||[])].find(node=>new RegExp(label).test(node.innerText||''));const control=item?.querySelector('input,select');return control?{value:control.value,disabled:control.disabled,required:control.required,min:control.min||null,options:control.tagName==='SELECT'?[...control.options].map(option=>({value:option.value,text:option.textContent,selected:option.selected})):undefined}:null};
   const keys=Object.keys(localStorage).filter(name=>name.startsWith('ward-sessions-auth-'));
   let typedOutbox=[];try{typedOutbox=JSON.parse(localStorage.getItem('ward-typed-outbox-v1')||'[]').map(item=>({type:item.operation?.type,entityId:item.operation?.entityId,authUserId:item.authUserId,accepted:item.accepted,attempts:item.attempts,lastError:item.lastError||null})).slice(-8)}catch{}
   return {expectedTitle:expected,formErrors:[...(form?.querySelectorAll('.form-error')||[])].map(node=>(node.innerText||'').trim()),submitDisabled:Boolean(form?.querySelector('button[type=submit]')?.disabled),fields:{title:field('عنوان الحصة|Class title'),student:field('الطالب|Student'),teacher:field('المعلم|Teacher'),date:field('التاريخ|Date'),time:field('الوقت|Time'),duration:field('المدة|Duration'),mode:field('نوع الحصة|Class type')},adminTimezoneHint:form?.querySelector('small.form-hint')?.innerText||null,sessionStorageKeys:keys,sessionRows:keys.map(name=>({key:name,count:(()=>{try{return JSON.parse(localStorage.getItem(name)||'[]').length}catch{return -1}})()})),typedOutbox,bodyTail:(document.body.innerText||'').slice(-1400)};
  },{key:sessionsStorageKey,expected:title});
  await fs.writeFile(path.join(output,'failure-diagnostic.json'),JSON.stringify({error:String(error?.stack||error),scheduleFormDiagnostics},null,2));
  await pages.admin.screenshot({path:path.join(output,'admin-scheduling-failure-390.png'),fullPage:true});
  throw new Error('Admin scheduling form rejected or failed to persist: '+JSON.stringify(scheduleFormDiagnostics)+'; '+error.message);
 }
 }
 if(!created?.id||created.studentId!==studentOption||created.teacherId!==teacherOption||created.status!=='planned')throw new Error('Admin session is not a verified planned class for the authenticated demo pair: '+JSON.stringify({created,expected:{studentId:studentOption,teacherId:teacherOption}}));
 const captureDeadline=Date.now()+20000;
 while(!capturedScheduleOperationId&&Date.now()<captureDeadline)await new Promise(resolve=>setTimeout(resolve,100));
 const scheduleOperationId=capturedScheduleOperationId;
 if(!scheduleOperationId)throw new Error('Admin class exists in the local cache but no authenticated session.schedule POST was observed.');
 evidence.admin={authenticatedUserId:adminUserId,scheduled:true,sessionId:created.id,scheduleOperationId,title:created.title,studentId:studentOption,studentName:(studentName||'').trim(),teacherId:teacherOption,teacherName:(teacherName||'').trim(),startsAt:created.startsAt,endsAt:created.endsAt,duration:created.duration,requestedSlot:nextAvailableSlot,mode:created.mode,status:created.status};
 // Do not count a local draft as a real class: wait for the trusted worker's applied receipt.
 evidence.admin.scheduleReceipt=await waitForAppliedSchedule(pages.admin,scheduleOperationId,adminUserId,adminRestRequestContext);
 await fs.writeFile(path.join(output,'session-id.txt'),created.id+'\n');
 // Pass this exact worker-applied disposable class into the following two-account Mushaf proof.
 if(process.env.GITHUB_ENV)await fs.appendFile(process.env.GITHUB_ENV,'LIVE_DEMO_MUSHAF_SESSION_ID='+created.id+'\n');
 await pages.admin.screenshot({path:path.join(output,'admin-session-scheduled-390.png'),fullPage:true});
 // Verify the server-created session is visible in the assigned teacher's authenticated roster.
 const teacherUserId=teacherIdentity.userId;
 // Admin scheduling happens in a separate authenticated context; refresh the teacher's workspace snapshot before checking the new row.
 await refreshRoleWorkspace('teacher',teacherIdentity,created.id);
 await waitForRoleSession(pages.teacher,'teacher',created);
 await route(pages.teacher,'/teacher/session/'+created.id);
 try{
  const expectedVisibleTitle=normalizeVisibleSessionTitle(visibleSessionTitle(title));
  await pages.teacher.waitForFunction(expected=>{const heading=document.querySelector('.lesson-detail-hero h1');const raw=heading?.textContent||'';const normalize=value=>String(value||'').replace(/[٠-٩]/g,digit=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit))).replace(/[۰-۹]/g,digit=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))).replace(/\\s+/g,' ').trim();const leaksInternalUuid=/[—–|·-]\\s*[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(raw.trim());return Boolean(heading&&normalize(raw)===expected&&!leaksInternalUuid)},expectedVisibleTitle,{timeout:30000});
 }catch(error){
  const diagnostic=await pages.teacher.evaluate(()=>({url:location.href,language:localStorage.getItem('ward-language-v1')||'ar',hero:document.querySelector('.lesson-detail-hero')?.innerText||'',visibleTitle:document.querySelector('.lesson-detail-hero h1')?.textContent||'',bodyText:(document.body.innerText||'').slice(0,1600)}));
  throw new Error('Teacher cannot open the admin-scheduled class: '+JSON.stringify(diagnostic)+'; '+error.message);
 }
 const quick=pages.teacher.locator('.teacher-quick-actions');
 await quick.waitFor({state:'visible'});
 const start=quick.locator('.quick-start-btn');
 const lifecycleNotice=quick.locator('.feature-coming-soon').first();
 await lifecycleNotice.waitFor({state:'visible',timeout:10000}).catch(async error=>{
  const diagnostic=await quick.evaluate(node=>({text:node.innerText||'',html:node.innerHTML.slice(0,1600)}));
  throw new Error('Teacher lifecycle action has no visible unavailable-state notice: '+JSON.stringify(diagnostic)+'; '+error.message);
 });
 if(await start.count())throw new Error('Authenticated teacher still exposes a local-only session start action.');
 evidence.teacherStartAction='coming_soon';
 evidence.teacherStarted=false;
 evidence.teacherLifecycleStatus=created.status;
 const waitForActionOperation=async kind=>{
  const deadline=Date.now()+20000;
  while(!capturedActionOperationIds[kind]&&Date.now()<deadline)await new Promise(resolve=>setTimeout(resolve,100));
  if(!capturedActionOperationIds[kind])throw new Error('No authenticated '+kind+' operation POST was observed for the newly scheduled session.');
  return capturedActionOperationIds[kind];
 };
 const attendanceSheet=pages.teacher.locator('.lesson-bottom-sheet').filter({hasText:/تسجيل حضور الطالب|Record student attendance/}).first();
 await ensureLessonSheetOpen(attendanceSheet);
 const receipt='أكد الخادم حفظ العملية في سجلات الأكاديمية.';
 // Reuse only a server-applied attendance receipt by this exact authenticated teacher.
 // Re-saving an already-present row hits the legacy trigger's OLD.recorded_by bug.
 let attendanceReceipt=null;
 if(!teacherRestRequestContext?.headers?.authorization||!teacherRestRequestContext?.headers?.apikey)throw new Error('Teacher authenticated REST context was not captured before attendance verification.');
 const attendanceUrl=new URL('/rest/v1/attendance',new URL(teacherRestRequestContext.url).origin);
 attendanceUrl.searchParams.set('select','id,session_id,student_id,status,marked_by,client_operation_id');
 attendanceUrl.searchParams.set('session_id','eq.'+created.id);
 attendanceUrl.searchParams.set('student_id','eq.'+studentOption);
 attendanceUrl.searchParams.set('status','eq.present');
 attendanceUrl.searchParams.set('order','marked_at.desc');
 attendanceUrl.searchParams.set('limit','1');
 const restHeaders={apikey:teacherRestRequestContext.headers.apikey,authorization:teacherRestRequestContext.headers.authorization,accept:'application/json','accept-profile':'quran_academy'};
 const existingAttendanceResponse=await fetch(attendanceUrl,{headers:restHeaders});
 if(!existingAttendanceResponse.ok)throw new Error('Could not read existing authenticated attendance before marking: HTTP '+existingAttendanceResponse.status);
 const existingAttendanceRows=await existingAttendanceResponse.json();
 const existingAttendance=Array.isArray(existingAttendanceRows)?existingAttendanceRows.find(row=>row.session_id===created.id&&row.student_id===studentOption&&row.status==='present'&&row.marked_by===teacherUserId&&row.client_operation_id):null;
 if(existingAttendance){
  const operationUrl=new URL('/rest/v1/offline_operations',new URL(teacherRestRequestContext.url).origin);
  operationUrl.searchParams.set('select','client_operation_id,operation_type,status,created_by,last_error_message,error_message');
  operationUrl.searchParams.set('client_operation_id','eq.'+existingAttendance.client_operation_id);
  operationUrl.searchParams.set('created_by','eq.'+teacherUserId);
  const operationResponse=await fetch(operationUrl,{headers:restHeaders});
  if(!operationResponse.ok)throw new Error('Could not verify existing applied attendance receipt: HTTP '+operationResponse.status);
  const operationRows=await operationResponse.json();
  const appliedOperation=Array.isArray(operationRows)?operationRows.find(row=>row.client_operation_id===existingAttendance.client_operation_id&&row.operation_type==='attendance.mark'&&row.status==='applied'&&row.created_by===teacherUserId):null;
  if(!appliedOperation)throw new Error('Existing present row has no matching applied attendance.mark receipt from the authenticated teacher.');
  attendanceReceipt={status:'applied',operationId:existingAttendance.client_operation_id,attendanceId:existingAttendance.id,sessionId:existingAttendance.session_id,studentId:existingAttendance.student_id,attendanceStatus:existingAttendance.status,serverReadback:true,reusedExistingAppliedReceipt:true};
 }else{
  await attendanceSheet.locator('select').selectOption('present');
  requireProductionWriteApproval('attendance.mark');
  await attendanceSheet.locator('.quick-save-btn').click();
  const attendanceOperationId=await waitForActionOperation('attendance.mark');
  attendanceReceipt=await waitForAppliedAction(attendanceOperationId,teacherUserId,teacherRestRequestContext,'attendance.mark',created.id);
  await attendanceSheet.getByText(receipt,{exact:true}).waitFor({state:'visible',timeout:30000});
 }
 // The attendance sheet is portaled above the page while open. Close it through its keyboard-accessible summary before opening the recitation sheet; otherwise the first sheet correctly intercepts pointer events intended for the second.
 if(await attendanceSheet.evaluate(element=>element.open))await attendanceSheet.locator(':scope > summary').press('Enter');
 await pages.teacher.waitForFunction(()=>![...document.querySelectorAll('.lesson-bottom-sheet')].some(element=>element.open),null,{timeout:15000});
 const homeworkText='مراجعة سورة الفاتحة، الآيات ١–٥.';
 let recitationReceipt=await findExistingAppliedRecitation(teacherRestRequestContext,teacherUserId,created.id,studentOption,teacherIdentity.personId);
 if(!recitationReceipt){
  const recitationSheet=pages.teacher.locator('.lesson-bottom-sheet').filter({hasText:/تسجيل نتيجة التسميع|Record recitation result/}).first();
  await ensureLessonSheetOpen(recitationSheet);
  const quickRecitation=recitationSheet.locator('.quick-recitation');
  await quickRecitation.locator('label').filter({hasText:'النتيجة'}).locator('select').selectOption({label:'جيد جدًا'});
  for(const [label,value] of [['الحفظ','5'],['التجويد','5'],['الطلاقة','4'],['التركيز','5']]){
   await quickRecitation.locator('label').filter({hasText:label}).locator('select').selectOption(value);
  }
  await quickRecitation.locator('label').filter({hasText:'السورة'}).locator('input').fill('سورة الفاتحة');
  await quickRecitation.locator('label').filter({hasText:'الآيات'}).locator('input').fill('١–٥');
  await quickRecitation.locator('input[placeholder*="ملاحظة المعلم"]').fill('أداء ثابت مع تطبيق أحكام التجويد.');
  await quickRecitation.locator('input[placeholder*="الواجب القادم"]').fill(homeworkText);
  requireProductionWriteApproval('recitation.submit');
  await quickRecitation.getByRole('button',{name:/حفظ نتيجة التسميع|Save recitation result/}).click();
  const recitationOperationId=await waitForActionOperation('recitation.submit');
  recitationReceipt=await waitForAppliedAction(recitationOperationId,teacherUserId,teacherRestRequestContext,'recitation.submit',created.id);
  await quickRecitation.getByText(receipt,{exact:true}).waitFor({state:'visible',timeout:30000});
 }
 const recitationScores=recitationReceipt.scores||{memorization:5,tajweed:5,fluency:4,focus:5};
 evidence.teacher={authenticatedUserId:teacherUserId,sessionVisible:true,started:false,lifecycleStatus:created.status,startAction:'coming_soon',attendance:{...attendanceReceipt},assessment:{...recitationReceipt,memorization:recitationScores.memorization,tajweed:recitationScores.tajweed,fluency:recitationScores.fluency,focus:recitationScores.focus,homework:homeworkText,reusedExistingAppliedReceipt:recitationReceipt.reusedExistingAppliedReceipt===true}};

 // The recitation note is not a homework assignment. Create a separate normalized assignment through the existing teacher learning UI.
 // Keep the authenticated SPA session alive; a full document reload here races Supabase auth restoration.
 await route(pages.teacher,'/teacher/learning');
 const homeworkCard=pages.teacher.locator('.learning-module-card').filter({has:pages.teacher.getByRole('heading',{name:/الواجبات ومواعيد التسليم|Assignments & due dates/})}).first();
 await homeworkCard.waitFor({state:'visible',timeout:30000});
 let savedHomeworkRow=await findExistingHomeworkForSession(teacherRestRequestContext,studentIdentity.personId,teacherIdentity.personId,created.id);
 const reusedExistingHomework=Boolean(savedHomeworkRow);
 let homeworkTitle=savedHomeworkRow?.title||'';
 if(!savedHomeworkRow){
  homeworkTitle='واجب متابعة سورة الفاتحة — '+created.id+' — '+randomUUID();
  const due=academyLocalParts(new Date(Date.now()+24*60*60*1000));
  const dueAtLocal=due.date+'T'+due.time;
  await homeworkCard.getByRole('button',{name:/إسناد واجب|Assign homework/}).click();
  const homeworkDisclosure=pages.teacher.locator('details.form-disclosure[data-os223-presentation="sheet"][open]').filter({hasText:/إسناد واجب|Assign homework/}).last();
  await homeworkDisclosure.waitFor({state:'visible',timeout:10000});
  const homeworkForm=homeworkDisclosure.locator(':scope > form');
  await homeworkForm.getByLabel('عنوان الواجب').fill(homeworkTitle);
  await homeworkForm.getByLabel('الطالب').selectOption(studentIdentity.personId);
  await homeworkForm.getByLabel('تعليمات الواجب').fill('مراجعة سورة الفاتحة، الآيات ١–٥ استعدادًا للحصة القادمة.');
  await homeworkForm.getByLabel('موعد التسليم (بتوقيت الأكاديمية)').fill(dueAtLocal);
  requireProductionWriteApproval('homework.assign');
  await homeworkForm.getByRole('button',{name:/إسناد الواجب|Assign homework/}).click();
  savedHomeworkRow=await readHomeworkAssignment(teacherRestRequestContext,{title:homeworkTitle,studentId:studentIdentity.personId,teacherId:teacherIdentity.personId});
 }else{
  homeworkTitle=savedHomeworkRow.title;
 }
 if(!savedHomeworkRow.title.includes(created.id))throw new Error('Saved homework title does not identify the scheduled session: '+JSON.stringify({sessionId:created.id,title:savedHomeworkRow.title}));
 // Authenticated REST readback above proves the persisted assignment; retries reuse the same session-linked row.
 evidence.homeworkAssignment={id:savedHomeworkRow.id,title:savedHomeworkRow.title,sessionId:created.id,learningRecordId:evidence.teacher.assessment.learningRecordId,assessmentId:evidence.teacher.assessment.assessmentId,studentId:savedHomeworkRow.student_id,teacherId:savedHomeworkRow.teacher_id,dueAt:savedHomeworkRow.due_at,status:savedHomeworkRow.lifecycle_status,serverReadback:true,reusedExistingAssignment:reusedExistingHomework};
 evidence.teacher.homeworkAssignmentId=savedHomeworkRow.id;
 await pages.teacher.screenshot({path:path.join(output,'teacher-attendance-assessment-homework-390.png'),fullPage:true});
 // Reconfirm the independent student's authenticated SPA session, then verify the RLS-scoped view and visible assignment.
 const studentUserId=studentIdentity.userId;
 // Refresh the independent student's server snapshot after the teacher's applied assessment and admin scheduling.
 await refreshRoleWorkspace('student',studentIdentity,created.id);
 await route(pages.student,'/student/session/'+created.id);
 await pages.student.waitForFunction(expected=>{const normalize=value=>String(value||'').replace(/[٠-٩]/g,digit=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit))).replace(/[۰-۹]/g,digit=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)));return normalize(document.body.innerText).includes(normalize(expected))},title,{timeout:20000});
 await route(pages.student,'/student/learning');
 const studentHomeworkRow=await readHomeworkAssignment(studentRestRequestContext,{id:savedHomeworkRow.id,title:homeworkTitle,studentId:studentIdentity.personId,teacherId:teacherIdentity.personId});
 // Student homework is exposed through the existing assessment/academic record surfaces, not a standalone /student/learning route.
 // The authenticated student RLS readback above is the independent proof for this normalized assignment.
 await route(pages.student,'/student?tab=classes');
 await pages.student.screenshot({path:path.join(output,'student-homework-rls-readback-390.png'),fullPage:true});
 evidence.studentHomeworkRlsReadback={id:studentHomeworkRow.id,title:studentHomeworkRow.title,sessionId:created.id,studentId:studentHomeworkRow.student_id,teacherId:studentHomeworkRow.teacher_id,serverReadback:true};
 await route(pages.student,'/student/session/'+created.id);
 try{
  const expectedVisibleTitle=normalizeVisibleSessionTitle(visibleSessionTitle(title));
  await pages.student.waitForFunction(expected=>{const heading=document.querySelector('.lesson-detail-hero h1');const raw=heading?.textContent||'';const normalize=value=>String(value||'').replace(/[٠-٩]/g,digit=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit))).replace(/[۰-۹]/g,digit=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))).replace(/\\s+/g,' ').trim();const leaksInternalUuid=/[—–|·-]\\s*[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(raw.trim());return Boolean(heading&&normalize(raw)===expected&&!leaksInternalUuid)},expectedVisibleTitle,{timeout:30000});
 }catch(error){
  const diagnostic=await pages.student.evaluate(()=>({url:location.href,language:localStorage.getItem('ward-language-v1')||'ar',hero:document.querySelector('.lesson-detail-hero')?.innerText||'',visibleTitle:document.querySelector('.lesson-detail-hero h1')?.textContent||'',bodyText:(document.body.innerText||'').slice(0,1600)}));
  throw new Error('Student cannot open the admin-scheduled class: '+JSON.stringify(diagnostic)+'; '+error.message);
 }

 // The student can independently see the teacher-recorded attendance and assessment
 // in the profile's academic record, even though the lesson detail is a read-only view.
 await route(pages.student,'/student?tab=profile');
 const profile=pages.student.locator('.fb-profile');
 await profile.waitFor({state:'visible',timeout:20000});
 if(!studentRestRequestContext?.headers?.authorization||!studentRestRequestContext?.headers?.apikey)throw new Error('Student authenticated REST context was not captured before attendance verification.');
 const studentAttendanceUrl=new URL('/rest/v1/attendance',new URL(studentRestRequestContext.url).origin);
 studentAttendanceUrl.searchParams.set('select','id,session_id,student_id,status,marked_by,client_operation_id');
 studentAttendanceUrl.searchParams.set('session_id','eq.'+created.id);
 studentAttendanceUrl.searchParams.set('student_id','eq.'+studentIdentity.personId);
 studentAttendanceUrl.searchParams.set('status','eq.present');
 const studentAttendanceResponse=await fetch(studentAttendanceUrl,{headers:{apikey:studentRestRequestContext.headers.apikey,authorization:studentRestRequestContext.headers.authorization,accept:'application/json','accept-profile':'quran_academy'}});
 if(!studentAttendanceResponse.ok)throw new Error('Student RLS attendance readback failed: HTTP '+studentAttendanceResponse.status());
 const studentAttendanceRows=await studentAttendanceResponse.json();
 const studentAttendanceRow=Array.isArray(studentAttendanceRows)?studentAttendanceRows.find(row=>row.session_id===created.id&&row.student_id===studentIdentity.personId&&row.status==='present'):null;
 if(!studentAttendanceRow?.id)throw new Error('Student authenticated RLS readback did not expose the exact teacher-recorded present row for the scheduled class.');
 evidence.studentAttendanceRlsReadback={id:studentAttendanceRow.id,sessionId:studentAttendanceRow.session_id,studentId:studentAttendanceRow.student_id,status:studentAttendanceRow.status,serverReadback:true};
 await profile.getByRole('button',{name:/الحضور|Attendance/}).click();
 const attendanceRecords=profile.locator('.fb-profile-records');
 const scheduledAttendance=attendanceRecords.getByRole('article').filter({hasText:/حاضر|Present/}).first();
 await scheduledAttendance.waitFor({state:'visible',timeout:20000});
 const attendanceText=await scheduledAttendance.innerText();
 // The exact session/student/status relationship is already proven by the student's authenticated RLS readback above. The profile card is a presentation summary and may show a recent attendance title that differs from the selected session; require a visible present record here without duplicating the authoritative row-level assertion.\n if(!/حاضر|Present/.test(attendanceText))throw new Error('Student profile does not show a present attendance record: '+attendanceText);
 await pages.student.screenshot({path:path.join(output,'student-attendance-profile-390.png'),fullPage:true});

 await profile.getByRole('button',{name:/السجل الأكاديمي|Academic record/}).click();
 const academicRecords=profile.locator('.fb-profile-records');
 await academicRecords.getByText(/مراجعة سورة الفاتحة، الآيات ١–٥/).first().waitFor({state:'visible',timeout:30000});
 const academicText=await academicRecords.innerText();
 if(!academicText.includes('5/5')&&!academicText.includes('٥/5')&&!academicText.includes('٥/٥'))throw new Error('Student academic record does not show the persisted assessment scores: '+academicText);
 evidence.student={authenticatedUserId:studentUserId,sessionVisible:true,attendanceVisible:true,assessmentVisible:true,homeworkRlsReadback:true,homework:'مراجعة سورة الفاتحة، الآيات ١–٥'};
 await pages.student.screenshot({path:path.join(output,'student-assessment-homework-390.png'),fullPage:true});
 if(Object.values(errors).some(list=>list.length))throw new Error('Runtime errors during real class journey: '+JSON.stringify(errors));
 evidence.status='passed';
 evidence.sessionId=created.id;
 evidence.runtimeErrors=errors;
 await summary(evidence);
 console.log('LIVE REAL CLASS 390px PASS — admin schedule, teacher attendance/assessment/homework and student visibility confirmed');
}catch(error){
 evidence.status='failed';
 evidence.error=String(error?.stack||error);
 evidence.runtimeErrors=errors;
 await summary(evidence);
 console.error('LIVE REAL CLASS 390px FAILED: '+String(error?.message||error));
 process.exitCode=1;
}finally{
 await Promise.all(Object.values(contexts).map(context=>context.close()));
 await browser.close();
}
