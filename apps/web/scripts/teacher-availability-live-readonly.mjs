import { waitForSupabaseAuthSuccess } from './live-auth-retry.mjs';
import { chromium } from 'playwright';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const origin=(process.env.LIVE_VISUAL_BASE_URL||'https://wirdacademy.pages.dev').replace(/\/$/,'');
const expectedSha=(process.env.CF_PAGES_COMMIT_SHA||'').trim();
const email=(process.env.LIVE_DEMO_TEACHER_EMAIL||'').trim();
const password=process.env.LIVE_DEMO_TEACHER_PASSWORD||'';
const academyId=(process.env.LIVE_DEMO_ACADEMY_ID||'').trim();
const schema=(process.env.LIVE_DEMO_DB_SCHEMA||'quran_academy').trim();
const output=path.resolve('artifacts/wird-22-teacher-availability-readonly');
fs.mkdirSync(output,{recursive:true});
if(!/^[0-9a-f]{40}$/i.test(expectedSha))throw new Error('WIRD-22 requires the exact expected production commit SHA.');
if(!email||!password)throw new Error('WIRD-22 requires the existing owner-managed teacher login secrets; values are never printed.');
if(!/^[0-9a-f-]{36}$/i.test(academyId))throw new Error('WIRD-22 requires the configured academy UUID for read-only membership verification.');

const evidence={origin,expectedSha,authenticatedRole:'teacher_test_login',authenticatedIdentityMatched:false,teacherRouteAuthorized:false,navigationPath:'teacher login -> teacher home -> full schedule -> manage weekly availability',viewports:[],writeRequests:[],pageErrors:[],linkageReads:[],linkageVerification:null,authSessionPersistence:null,supabaseAvailabilityRequests:[],supabaseAvailabilityResponses:[],sdkStages:[],status:'running'};
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1});
const page=await context.newPage();
page.setDefaultTimeout(15000);
page.setDefaultNavigationTimeout(30000);
await page.addInitScript(()=>{
 window.__wird22TeacherAvailabilityStages=[];
 window.addEventListener('wird22:teacher-availability-stage',event=>{
  window.__wird22TeacherAvailabilityStages.push(event.detail||{});
 });
});
const availabilityReads=[];
page.on('response',response=>{
 let url;try{url=new URL(response.url())}catch{return}
 if(url.hostname.endsWith('supabase.co')&&url.pathname.endsWith('/teacher_availability')){
  evidence.supabaseAvailabilityResponses.push({method:response.request().method(),path:url.pathname,status:response.status()});
  if(response.request().method()==='GET')availabilityReads.push({status:response.status(),at:Date.now()});
 }
});
page.on('request',request=>{
 let url;try{url=new URL(request.url())}catch{return}
 if(url.hostname.endsWith('supabase.co')&&url.pathname.endsWith('/teacher_availability')){
  const method=request.method().toUpperCase();
  evidence.supabaseAvailabilityRequests.push({method,path:url.pathname});
  if(!['GET','HEAD','OPTIONS'].includes(method))evidence.writeRequests.push({method,path:url.pathname});
 }
});
page.on('pageerror',error=>evidence.pageErrors.push(String(error.message||error)));

function fingerprint(value){return createHash('sha256').update(JSON.stringify(value)).digest('hex')}
async function navigateWithinAuthenticatedApp(target){
 await page.evaluate(path=>{
  window.history.pushState({},'',path);
  window.dispatchEvent(new PopStateEvent('popstate',{state:null}));
 },target);
 await page.waitForFunction(path=>window.location.pathname+window.location.search===path||window.location.pathname==='/login',target,{timeout:10000});
}
async function readLinkageRows(supabaseOrigin,apiKey,accessToken,table,columns,filters){
 const url=new URL('/rest/v1/'+table,supabaseOrigin);
 url.searchParams.set('select',columns);
 for(const [key,value] of Object.entries(filters))url.searchParams.set(key,'eq.'+String(value));
 const response=await fetch(url,{method:'GET',headers:{apikey:apiKey,Authorization:'Bearer '+accessToken,Accept:'application/json','Accept-Profile':schema}});
 const rows=await response.json().catch(()=>null);
 evidence.linkageReads.push({table,method:'GET',status:response.status,rowCount:Array.isArray(rows)?rows.length:null});
 if(!response.ok||!Array.isArray(rows))throw new Error('WIRD-22 read-only '+table+' query failed with HTTP '+response.status+'.');
 return rows;
}
async function verifyTeacherAccountLinkage(authResponse,auth){
 const headers=await authResponse.request().allHeaders();
 const apiKey=headers.apikey||headers['Apikey'];
 if(!apiKey||!auth?.access_token||!auth?.user?.id)throw new Error('WIRD-22 could not obtain the authenticated read-only query context.');
 const supabaseOrigin=new URL(authResponse.url()).origin;
 const [profiles,memberships]=await Promise.all([
  readLinkageRows(supabaseOrigin,apiKey,auth.access_token,'profiles','id,full_name',{id:auth.user.id}),
  readLinkageRows(supabaseOrigin,apiKey,auth.access_token,'academy_memberships','id,role,is_active',{academy_id:academyId,user_id:auth.user.id})
 ]);
 const profilePresent=profiles.length===1&&Boolean(String(profiles[0]?.full_name||'').trim());
 const active=memberships.filter(row=>row.is_active===true);
 let result={profilePresent,membershipRows:memberships.length,activeMembershipRows:active.length,membershipRole:active.length===1?active[0].role:null,teacherProfileRows:0,teacherProfilePresent:false};
 if(!profilePresent)return {...result,status:'missing_profile'};
 if(active.length===0)return {...result,status:memberships.length?'inactive_membership':'missing_active_membership'};
 if(active.length>1)return {...result,status:'multiple_active_memberships'};
 if(active[0].role!=='teacher')return {...result,status:'membership_role_mismatch'};
 const teachers=await readLinkageRows(supabaseOrigin,apiKey,auth.access_token,'teachers','id',{academy_id:academyId,membership_id:active[0].id});
 result={...result,teacherProfileRows:teachers.length,teacherProfilePresent:teachers.length===1};
 if(teachers.length===0)return {...result,status:'missing_teacher_profile'};
 if(teachers.length>1)return {...result,status:'multiple_teacher_profiles'};
 return {...result,status:'linked_teacher_account_verified'};
}
async function waitForAvailability({requireFreshRead=true,afterCount=0}={}){
 const surface=page.locator('.teacher-availability-page, .teacher-availability-coming-soon').first();
 await surface.waitFor({state:'visible',timeout:30000});
 const comingSoon=page.locator('.teacher-availability-coming-soon');
 if(await comingSoon.isVisible().catch(()=>false)){
  if(evidence.linkageVerification?.status==='linked_teacher_account_verified')throw new Error('WIRD-22 active teacher membership and teacher profile are present, but the availability editor still renders Coming soon.');
  return {ownerBlocked:true,kind:'coming_soon',reason:'The authenticated identity has no complete active teacher membership/profile: '+(evidence.linkageVerification?.status||'unverified')};
 }
 if(requireFreshRead&&availabilityReads.length<=afterCount){
  const response=await page.waitForResponse(candidate=>{
   try{const url=new URL(candidate.url());return url.hostname.endsWith('supabase.co')&&url.pathname.endsWith('/teacher_availability')&&candidate.request().method()==='GET'}catch{return false}
  },{timeout:30000});
  if(availabilityReads.length<=afterCount)availabilityReads.push({status:response.status(),at:Date.now()});
 }
 await page.locator('.teacher-availability-days').waitFor({state:'visible',timeout:30000});
 const latest=availabilityReads.at(-1);
 if(!latest||latest.status!==200)throw new Error('Authenticated teacher availability GET did not return HTTP 200: '+JSON.stringify({latest:latest||null,requests:evidence.supabaseAvailabilityRequests,responses:evidence.supabaseAvailabilityResponses}));
 return {ownerBlocked:false,latest};
}
async function readSlots(){
 return page.locator('.teacher-availability-window').evaluateAll(rows=>rows.map(row=>{
  const inputs=[...row.querySelectorAll('input[type="time"]')];
  return {start:inputs[0]?.value||'',end:inputs[1]?.value||''};
 }));
}
async function inspectComingSoonGeometry(width){
 const metrics=await page.evaluate(()=>{
  const root=document.querySelector('.teacher-availability-coming-soon');
  const style=root?getComputedStyle(root):null;
  const nav=document.querySelector('.mobile-bottom-nav');
  const navStyle=nav?getComputedStyle(nav):null;
  return {
   viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,
   comingSoonVisible:Boolean(root&&style?.display!=='none'&&style?.visibility!=='hidden'),
   navVisible:Boolean(nav&&navStyle?.display!=='none'&&navStyle?.visibility!=='hidden'&&Number(navStyle?.opacity||1)>.01)
  };
 });
 if(metrics.viewport!==width||metrics.documentWidth>width||metrics.bodyWidth>width)throw new Error('WIRD-22 coming-soon state horizontal overflow: '+JSON.stringify(metrics));
 if(!metrics.comingSoonVisible)throw new Error('Expected the connected-account coming-soon state to be visible: '+JSON.stringify(metrics));
 if(width===390&&!metrics.navVisible)throw new Error('Persistent bottom navigation must remain visible at 390px: '+JSON.stringify(metrics));
 return metrics;
}
async function inspectLoginRedirectGeometry(width){
 const metrics=await page.evaluate(()=>{
  const login=document.querySelector('.login-card');
  const style=login?getComputedStyle(login):null;
  return {
   viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,
   loginCardVisible:Boolean(login&&style?.display!=='none'&&style?.visibility!=='hidden'),
   loginHeading:(document.querySelector('.login-card h1,h1')?.innerText||'').trim()
  };
 });
 if(metrics.viewport!==width||metrics.documentWidth>width||metrics.bodyWidth>width)throw new Error('WIRD-22 login redirect state horizontal overflow: '+JSON.stringify(metrics));
 if(!metrics.loginCardVisible)throw new Error('Expected the login gate after opening the teacher route: '+JSON.stringify(metrics));
 return metrics;
}
async function inspectGeometry(width){
 const metrics=await page.evaluate(()=>{
  const nav=document.querySelector('.mobile-bottom-nav');
  const navRect=nav?.getBoundingClientRect();
  const navStyle=nav?getComputedStyle(nav):null;
  const page=document.querySelector('.teacher-availability-page');
  const rect=page?.getBoundingClientRect();
  return {
   viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,
   dedicatedPage:Boolean(page),insideBottomSheet:Boolean(page?.closest('details.form-disclosure')),
   pageBounds:rect?{left:rect.left,right:rect.right,top:rect.top,bottom:rect.bottom}:null,
   navVisible:Boolean(nav&&navStyle?.display!=='none'&&navStyle?.visibility!=='hidden'&&Number(navStyle?.opacity||1)>.01),
   navBounds:navRect?{top:navRect.top,bottom:navRect.bottom}:null
  };
 });
 if(metrics.viewport!==width||metrics.documentWidth>width||metrics.bodyWidth>width)throw new Error('WIRD-22 horizontal overflow: '+JSON.stringify(metrics));
 if(!metrics.dedicatedPage||metrics.insideBottomSheet)throw new Error('Weekly availability must remain its intentionally dedicated page, not a squeezed sheet: '+JSON.stringify(metrics));
 if(width===390&&!metrics.navVisible)throw new Error('Persistent bottom navigation must remain visible on the 390px availability page: '+JSON.stringify(metrics));
 return metrics;
}
async function exerciseViewport(width,height,label){
 await page.setViewportSize({width,height});
 await navigateWithinAuthenticatedApp('/teacher');
 await page.waitForFunction(()=>location.pathname==='/login'||Boolean(document.querySelector('.teacher-today-card .compact-card-head button')),null,{timeout:30000});
 const routePath=new URL(page.url()).pathname;
 const loginVisible=await page.locator('.login-card').isVisible().catch(()=>false);
 if(routePath==='/login'&&loginVisible){
  if(evidence.linkageVerification?.status==='linked_teacher_account_verified')throw new Error('WIRD-22 active teacher membership and teacher profile are present, but /teacher redirected to /login during authenticated SPA navigation.');
  const reason='Auth accepted the configured test identity, but the read-only academy linkage check returned '+(evidence.linkageVerification?.status||'unverified')+'; /teacher redirected back to /login.';
  const geometry=await inspectLoginRedirectGeometry(width);
  await page.screenshot({path:path.join(output,'availability-'+label+'-login-redirect-owner-blocked.png'),fullPage:false});
  evidence.viewports.push({label,width,height,teacherRouteAuthorized:false,loginRedirect:true,loginCardVisible:true,reason,geometry});
  return {ownerBlocked:true,kind:'login_redirect',reason};
 }
 await page.locator('.teacher-today-card .compact-card-head button').waitFor({state:'visible',timeout:30000});
 evidence.teacherRouteAuthorized=true;
 await page.locator('.teacher-today-card .compact-card-head button').click();
 await page.locator('.teacher-availability-link').waitFor({state:'visible',timeout:30000});
 const beforeReadCount=availabilityReads.length;
 await page.locator('.teacher-availability-link').click();
 await page.waitForFunction(()=>new URL(location.href).searchParams.get('tab')==='availability',null,{timeout:10000});
 const availabilityState=await waitForAvailability({afterCount:beforeReadCount});
 if(availabilityState.ownerBlocked){
  const geometry=await inspectComingSoonGeometry(width);
  await page.screenshot({path:path.join(output,'availability-'+label+'-coming-soon-owner-blocked.png'),fullPage:false});
  evidence.viewports.push({label,width,height,editorVisible:false,comingSoonVisible:true,comingSoonText:availabilityState.text,availabilityGetCount:availabilityReads.length,geometry});
  return {ownerBlocked:true,kind:'coming_soon',reason:availabilityState.text};
 }
 if(availabilityReads.length<=beforeReadCount)throw new Error('WIRD-22 did not issue a fresh authenticated availability GET at '+label+'.');
 const baseline=await readSlots();
 const baselineFingerprint=fingerprint(baseline);
 const addButtons=page.locator('.teacher-availability-day .availability-add');
 if(await addButtons.count()!==7)throw new Error('Expected seven existing weekday add controls; no product UI was changed.');
 await addButtons.first().click();
 const temporaryWindow=page.locator('.teacher-availability-day').first().locator('.teacher-availability-window').last();
 await temporaryWindow.waitFor({state:'visible',timeout:5000});
 const timeInputs=temporaryWindow.locator('input[type="time"]');
 if(await timeInputs.count()!==2)throw new Error('Temporary local availability window did not expose start/end time controls.');
 await timeInputs.nth(1).fill('17:15');
 const edited=await readSlots();
 const temporaryEnd=await timeInputs.nth(1).inputValue();
 if(edited.length!==baseline.length+1||temporaryEnd!=='17:15')throw new Error('Temporary local edit was not reflected in the UI draft: '+JSON.stringify({baselineCount:baseline.length,editedCount:edited.length,temporaryEnd}));
 const editedFingerprint=fingerprint(edited);
 if(editedFingerprint===baselineFingerprint)throw new Error('Temporary local edit did not differ from the persisted baseline.');
 const beforeRemountGeometry=await inspectGeometry(width);
 await page.screenshot({path:path.join(output,'availability-'+label+'-temporary-local-edit.png'),fullPage:false});

 const readCountBeforeRemount=availabilityReads.length;
 await navigateWithinAuthenticatedApp('/teacher?tab=calendar');
 await page.locator('.teacher-availability-page').waitFor({state:'hidden',timeout:10000});
 await navigateWithinAuthenticatedApp('/teacher?tab=availability');
 await page.locator('.teacher-availability-page').waitFor({state:'visible',timeout:10000});
 await waitForAvailability();
 await waitForAvailability({requireFreshRead:false});
 const afterRemount=await readSlots();
 const afterFingerprint=fingerprint(afterRemount);
 if(afterFingerprint!==baselineFingerprint)throw new Error('Availability values changed after a local-only edit and route remount: '+JSON.stringify({baselineCount:baseline.length,remountedCount:afterRemount.length,baselineFingerprint,afterFingerprint}));
 const afterRemountGeometry=await inspectGeometry(width);
 await page.screenshot({path:path.join(output,'availability-'+label+'-route-remounted-baseline.png'),fullPage:false});
 evidence.viewports.push({
  label,width,height,baselineWindowCount:baseline.length,
  baselineFingerprint,temporaryDraftFingerprint:editedFingerprint,remountedFingerprint:afterFingerprint,
  localDraftChanged:true,routeRemountRestoredBaseline:true,
  availabilityGetStatus:200,availabilityGetCountBeforeRemount:readCountBeforeRemount,availabilityGetCount:availabilityReads.length,
  beforeRemountGeometry,afterRemountGeometry
 });
 return 'passed';
}
try{
 const [homeResponse,versionResponse]=await Promise.all([
  fetch(origin+'/?wird22='+Date.now(),{cache:'no-store'}),
  fetch(origin+'/version.json?wird22='+Date.now(),{cache:'no-store'})
 ]);
 if(!homeResponse.ok||!versionResponse.ok)throw new Error('Production home/version must return HTTP 200: '+JSON.stringify({home:homeResponse.status,version:versionResponse.status}));
 const version=await versionResponse.json();
 if(version.sha!==expectedSha)throw new Error('WIRD-22 live origin is not on the expected commit: '+JSON.stringify({expectedSha,observedSha:version.sha||null}));
 const html=await homeResponse.text();
 const entry=html.match(/<script\b[^>]*\bsrc=(["'])(.*?)\1/i)?.[2];
 if(!entry)throw new Error('Could not identify the production entry bundle.');
 const bundle=new URL(entry,origin).pathname;
 const bundleResponse=await fetch(new URL(bundle,origin),{method:'HEAD',cache:'no-store'});
 if(!bundleResponse.ok)throw new Error('Production entry bundle is not reachable: '+bundle+' HTTP '+bundleResponse.status);
 evidence.deployedSha=version.sha;
 evidence.bundle=bundle;
 evidence.bundleHttpStatus=bundleResponse.status;

 await page.goto(origin+'/login',{waitUntil:'domcontentloaded'});
 await page.locator('.login-card').waitFor({state:'visible',timeout:20000});
 await page.locator('.login-card input[type="email"]').fill(email);
 await page.locator('.login-card input[type="password"]').fill(password);
 const authResponse=await waitForSupabaseAuthSuccess(page,()=>page.locator('.login-card').evaluate(form=>form.requestSubmit()),{role:'teacher',timeoutMs:30000});
 if(authResponse.status()!==200)throw new Error('Teacher Supabase Auth did not return HTTP 200.');
 const auth=await authResponse.json();
 if(!auth?.user?.id||String(auth.user.email||'').toLowerCase()!==email.toLowerCase())throw new Error('Authenticated identity did not match the configured teacher test account.');
 evidence.authenticatedIdentityMatched=true;
 evidence.linkageVerification=await verifyTeacherAccountLinkage(authResponse,auth);
 let postAuthRouteAvailable=false;
 try{
  await page.waitForURL(url=>url.pathname==='/teacher'||url.pathname.startsWith('/teacher/'),{timeout:60000});
  await page.locator('.app-topbar .top-actions').waitFor({state:'visible',timeout:20000});
  postAuthRouteAvailable=true;
 }catch(routeError){
  const loginVisible=await page.locator('.login-card').isVisible().catch(()=>false);
  if(!loginVisible||evidence.linkageVerification.status==='linked_teacher_account_verified')throw routeError;
  evidence.postAuthRouteRedirectedToLogin=true;
 }
 evidence.authSessionPersistence=await page.evaluate(expectedUserId=>{
  const keys=Object.keys(localStorage).filter(key=>key.startsWith('sb-')&&key.endsWith('-auth-token'));
  const sessions=keys.map(key=>{try{return JSON.parse(localStorage.getItem(key)||'{}')}catch{return {}}});
  return {storageKeyCount:keys.length,accessTokenPresent:sessions.some(session=>Boolean(session.access_token)),userMatches:sessions.some(session=>session.user?.id===expectedUserId)};
 },auth.user.id);
 evidence.postAuthRouteAvailable=postAuthRouteAvailable;

 const firstViewport=await exerciseViewport(390,844,'390');
 if(firstViewport?.ownerBlocked){
  await page.setViewportSize({width:1440,height:1000});
  if(firstViewport.kind==='login_redirect'){
   await navigateWithinAuthenticatedApp('/teacher');
   await page.waitForFunction(()=>location.pathname==='/login'&&Boolean(document.querySelector('.login-card')),null,{timeout:30000});
   await page.locator('.login-card').waitFor({state:'visible',timeout:15000});
   const geometry=await inspectLoginRedirectGeometry(1440);
   await page.screenshot({path:path.join(output,'availability-1440-login-redirect-owner-blocked.png'),fullPage:false});
   evidence.viewports.push({label:'1440',width:1440,height:1000,teacherRouteAuthorized:false,loginRedirect:true,loginCardVisible:true,reason:firstViewport.reason,geometry});
  }else{
   const geometry=await inspectComingSoonGeometry(1440);
   await page.screenshot({path:path.join(output,'availability-1440-coming-soon-owner-blocked.png'),fullPage:false});
   evidence.viewports.push({label:'1440',width:1440,height:1000,editorVisible:false,comingSoonVisible:true,comingSoonText:firstViewport.reason,availabilityGetCount:availabilityReads.length,geometry});
  }
  evidence.status='owner_blocked_missing_linked_teacher_account';
  evidence.ownerBlocker=firstViewport.reason;
  evidence.writeCount=evidence.writeRequests.length;
  if(evidence.writeCount)throw new Error('WIRD-22 owner-blocked path observed a production availability write request.');
  if(evidence.pageErrors.length)throw new Error('WIRD-22 observed browser runtime errors: '+JSON.stringify(evidence.pageErrors));
  evidence.sdkStages=await page.evaluate(()=>window.__wird22TeacherAvailabilityStages||[]).catch(()=>evidence.sdkStages);
  fs.writeFileSync(path.join(output,'summary.json'),JSON.stringify(evidence,null,2));
  console.log(JSON.stringify({status:evidence.status,origin:evidence.origin,deployedSha:evidence.deployedSha,bundle:evidence.bundle,authenticatedIdentityMatched:evidence.authenticatedIdentityMatched,teacherRouteAuthorized:evidence.teacherRouteAuthorized,viewports:evidence.viewports.map(v=>({label:v.label,loginRedirect:v.loginRedirect,comingSoonVisible:v.comingSoonVisible,teacherRouteAuthorized:v.teacherRouteAuthorized})),ownerBlocker:evidence.ownerBlocker,writeCount:evidence.writeCount}));
 }else{
  await exerciseViewport(1440,1000,'1440');
  if(evidence.writeRequests.length)throw new Error('WIRD-22 read-only proof observed a production availability write request: '+JSON.stringify(evidence.writeRequests));
  if(evidence.pageErrors.length)throw new Error('WIRD-22 observed browser runtime errors: '+JSON.stringify(evidence.pageErrors));
  evidence.writeCount=0;
  evidence.status='passed_live_read_only';
  evidence.sdkStages=await page.evaluate(()=>window.__wird22TeacherAvailabilityStages||[]).catch(()=>evidence.sdkStages);
  fs.writeFileSync(path.join(output,'summary.json'),JSON.stringify(evidence,null,2));
  console.log(JSON.stringify({status:evidence.status,origin:evidence.origin,deployedSha:evidence.deployedSha,bundle:evidence.bundle,viewports:evidence.viewports.map(v=>({label:v.label,baselineWindowCount:v.baselineWindowCount,localDraftChanged:v.localDraftChanged,routeRemountRestoredBaseline:v.routeRemountRestoredBaseline})),writeCount:evidence.writeCount,pageErrors:evidence.pageErrors.length}));
 }
}catch(error){
 evidence.status='failed_or_blocked';
 evidence.error=String(error?.message||error);
 evidence.diagnostics=await page.evaluate(()=>({
  href:location.href,title:document.title,
  availabilityPageCount:document.querySelectorAll('.teacher-availability-page').length,
  comingSoonCount:document.querySelectorAll('.teacher-availability-coming-soon').length,
  availabilityLinkCount:document.querySelectorAll('.teacher-availability-link').length,
  teacherTodayCardCount:document.querySelectorAll('.teacher-today-card').length,
  headingTexts:Array.from(document.querySelectorAll('h1,h2')).map(node=>(node.innerText||'').trim()).filter(Boolean).slice(0,8)
 })).catch(()=>null);
 evidence.writeCount=evidence.writeRequests.length;
 evidence.sdkStages=await page.evaluate(()=>window.__wird22TeacherAvailabilityStages||[]).catch(()=>evidence.sdkStages);
 await page.screenshot({path:path.join(output,'failure-state.png'),fullPage:false}).catch(()=>{});
 fs.writeFileSync(path.join(output,'summary.json'),JSON.stringify(evidence,null,2));
 throw error;
}finally{
 await browser.close();
}
