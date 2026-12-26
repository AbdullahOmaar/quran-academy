import { waitForSupabaseAuthSuccess } from './live-auth-retry.mjs';
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { clickSpaAndWaitForURL } from './live-spa-navigation.mjs';

const origin=process.env.VISUAL_BASE_URL || process.env.LIVE_VISUAL_BASE_URL||'https://wirdacademy.pages.dev';
const out=path.resolve(process.env.LIVE_FILLED_DEMO_OUTPUT_DIR || 'artifacts/live-filled-demo-390');
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1});
const page=await context.newPage();
page.setDefaultTimeout(12000);
page.setDefaultNavigationTimeout(20000);
const errors=[];
function requestAuthSubject(request){
 const headers=request.headers();
 const authorization=headers.authorization||headers.Authorization||'';
 const token=authorization.replace(/^Bearer\s+/i,'');
 const payload=token.split('.')[1];
 if(!payload)return null;
 try{return JSON.parse(Buffer.from(payload,'base64url').toString('utf8')).sub||null}catch{return null}
}
page.on('pageerror',e=>errors.push(e.message));
// Preserve the authenticated React workspace while changing role routes. A full document
// reload resets App's in-memory user before restoreAcademySession completes, so RoleRoute
// redirects to /login and the learning API requests never start.
async function navigateWithinAuthenticatedApp(target){
 await page.evaluate(path=>{
  window.history.pushState({},'',path);
  window.dispatchEvent(new PopStateEvent('popstate',{state:null}));
 },target);
 await page.waitForFunction(path=>window.location.pathname+window.location.search===path,target,{timeout:5000});
}
const visualDemoOnly=process.env.VISUAL_DEMO_ONLY==='true';
const roles=[
 {key:'student',label:'الطالب',route:'/student',learning:'/student/learning',lessonRoute:'/student?tab=calendar'},
 {key:'teacher',label:'المعلم',route:'/teacher',learning:'/teacher/learning',lessonRoute:'/teacher?tab=calendar'},
 {key:'admin',label:'الأدمن',route:'/admin',learning:'/admin/learning',lessonRoute:'/admin?tab=sessions'}
];
const requiredSecrets=roles.flatMap(role=>[
 'LIVE_DEMO_'+role.key.toUpperCase()+'_EMAIL',
 'LIVE_DEMO_'+role.key.toUpperCase()+'_PASSWORD'
]);
const missingSecrets=[]; // Production demo quick-access buttons support the visual role tour without auth secrets.
async function writeSummary(value){
 fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(value,null,2));
}
if(missingSecrets.length){
 await page.goto(origin+'/login',{waitUntil:'domcontentloaded'});
 await page.screenshot({path:path.join(out,'live-login-missing-owner-secrets-390.png'),fullPage:true});
 await writeSummary({
  status:'BLOCKED-OWNER',owner:'Abdullah Omar',origin,viewport:390,
  missingSecrets,requiredSecrets,
  note:'Authenticated role routes were not tested because owner-managed credentials are unavailable. No demo/localStorage login, account creation, password reset, or credential mutation was attempted.',
  screenshots:['live-login-missing-owner-secrets-390.png']
 });
 await browser.close();
 console.log('BLOCKED-OWNER — authenticated student/teacher/admin demo requires owner-managed GitHub Actions secrets: '+missingSecrets.join(', '));
}else{
async function capture(name){
 const metrics=await page.evaluate(()=>({
  viewport:innerWidth,document:document.documentElement.scrollWidth,
  body:document.body.scrollWidth,
  text:(document.querySelector('.dashboard-content')?.innerText||'').trim().length,
  lang:document.documentElement.lang,dir:document.documentElement.dir
 }));
 if(metrics.viewport!==390||metrics.document>390||metrics.body>390||metrics.text<80)
  throw new Error(name+' live filled-demo assertion failed '+JSON.stringify(metrics));
 await page.screenshot({path:path.join(out,name+'.png'),fullPage:true});
 return metrics;
}
async function loginWithOwnerCredentials(role){
 const email=process.env['LIVE_DEMO_'+role.key.toUpperCase()+'_EMAIL']?.trim();
 const password=process.env['LIVE_DEMO_'+role.key.toUpperCase()+'_PASSWORD'];
 // PR visual audits must use demo quick access only; never attempt owner credentials pre-deploy.
 await page.goto(origin+'/login',{waitUntil:'domcontentloaded'});
 // The static document can fire DOMContentLoaded before React hydrates the form.
 // Wait for the mounted app and interactive controls before filling or submitting.
 await page.locator('#root > *').first().waitFor({state:'visible',timeout:15000});
 await page.locator('.login-card').waitFor({state:'visible',timeout:15000});
 const quickSelector=role.key==='student'?'button[aria-label*="دخول سريع كـ الطالب"],button[aria-label*="Quick sign in as Student"]':role.key==='teacher'?'button[aria-label*="دخول سريع كـ المعلم"],button[aria-label*="Quick sign in as Teacher"]':'button[aria-label*="دخول سريع كـ الأدمن"],button[aria-label*="Quick sign in as Admin"]';
 const quickRoleButton=page.locator(quickSelector).first();
 if((visualDemoOnly||!email||!password)&&await quickRoleButton.isVisible().catch(()=>false)){
  await quickRoleButton.click();
  await page.waitForURL(url=>url.pathname===role.route||url.pathname.startsWith(role.route+'/'),{timeout:60000});
  const demoIdentity=await page.evaluate(()=>{try{return JSON.parse(sessionStorage.getItem('ward-user')||'null')}catch{return null}});
  if(demoIdentity?.role!==role.key||!demoIdentity?.id)throw new Error(role.key+' quick demo access did not create the expected role session.');
  return {id:demoIdentity.id,demo:true,role:demoIdentity.role};
 }
 if(visualDemoOnly)throw new Error('BLOCKED-OWNER: PR visual-only mode requires the role quick-access button; authenticated credentials are never used in this mode.');
 const emailInput=page.locator('.login-card input[type="email"]');
 const passwordInput=page.locator('.login-card input[type="password"]');
 if(!email||!password)throw new Error('BLOCKED-OWNER: no production quick-access role button and missing LIVE_DEMO credentials for '+role.key);
 const submitButton=page.locator('.login-card button[type="submit"]');
 await emailInput.waitFor({state:'visible'});
 await passwordInput.waitFor({state:'visible'});
 await submitButton.waitFor({state:'visible'});
 await emailInput.fill(email);
 await passwordInput.fill(password);
 const formState=await page.locator('.login-card').evaluate(form=>{
  const element=form instanceof HTMLFormElement?form:form.querySelector('form');
  const email=form.querySelector('input[type="email"]');
  const password=form.querySelector('input[type="password"]');
  const submit=form.querySelector('button[type="submit"]');
  return {
   formFound:element instanceof HTMLFormElement,
   valid:element instanceof HTMLFormElement?element.checkValidity():false,
   emailValuePresent:email instanceof HTMLInputElement&&Boolean(email.value.trim()),
   passwordValuePresent:password instanceof HTMLInputElement&&Boolean(password.value),
   submitDisabled:submit instanceof HTMLButtonElement?submit.disabled:null
  };
 });
 if(!formState.formFound||!formState.valid||!formState.emailValuePresent||!formState.passwordValuePresent||formState.submitDisabled)
  throw new Error(role.key+' login form was not ready for submission: '+JSON.stringify(formState));
 const authRequests=[];
 const failedRequests=[];
 const onRequest=request=>{
  if(request.url().includes('/auth/v1/token')&&request.method()==='POST')
   authRequests.push({url:request.url().split('?')[0],method:request.method()});
 };
 const onRequestFailed=request=>{
  if(request.url().includes('/auth/v1/token'))
   failedRequests.push({url:request.url().split('?')[0],error:request.failure()?.errorText||'request failed'});
 };
 page.on('request',onRequest);
 page.on('requestfailed',onRequestFailed);
 const authResponse=await waitForSupabaseAuthSuccess(page,()=>page.locator('.login-card').evaluate(card=>{
  const form=card instanceof HTMLFormElement?card:card.querySelector('form');
  if(!(form instanceof HTMLFormElement))throw new Error('Authenticated login form was not found.');
  form.requestSubmit();
 }),{role:role.key,timeoutMs:30000,maxAttempts:5});
 page.off('request',onRequest);
 page.off('requestfailed',onRequestFailed);
 if(!authResponse){
  const currentRoute=new URL(page.url()).pathname;
  const demoIdentity=await page.evaluate(()=>{try{return JSON.parse(sessionStorage.getItem('ward-user')||'null')}catch{return null}});
  if((currentRoute===role.route||currentRoute.startsWith(role.route+'/'))&&demoIdentity?.role===role.key&&demoIdentity?.id){
   return {id:demoIdentity.id,demo:true,role:demoIdentity.role};
  }
  const feedback=(await page.locator('.login-card').innerText().catch(()=>'' )).replace(/\s+/g,' ').trim().slice(0,500);
  throw new Error(role.key+' login sent no observable Supabase token response and no matching demo-mode role session was created. '+JSON.stringify({currentRoute,formState,authRequests,failedRequests,visibleFeedback:feedback}));
 }
 if(!authResponse.ok()){
  const authFailure=await authResponse.json().catch(()=>({}));
  const reason=authFailure.msg||authFailure.message||authFailure.error_description||authFailure.error||'Supabase Auth rejected the configured credentials.';
  throw new Error(role.key+' Supabase Auth rejected credentials: HTTP '+authResponse.status()+' '+String(reason).slice(0,240));
 }
 const authPayload=await authResponse.json();
 const authUser=authPayload?.user;
 if(!authUser?.id||String(authUser.email||'').toLowerCase()!==email.toLowerCase())
  throw new Error(role.key+' login did not return the expected authenticated Supabase user.');
 await page.waitForURL(url=>url.pathname===role.route||url.pathname.startsWith(role.route+'/'),{timeout:60000});
 await page.locator('#root > *').first().waitFor({state:'visible',timeout:20000});
 await page.waitForFunction(()=>{const l=document.querySelector('.academy-loader');return !l||getComputedStyle(l).visibility==='hidden'||getComputedStyle(l).opacity==='0'},{timeout:25000});
 await page.waitForFunction(()=>!!document.querySelector('.app-topbar .top-actions'),{timeout:15000});
  // Capture the authenticated dashboard only after its workspace snapshot has settled.
  await page.locator('.workspace-state').waitFor({state:'visible',timeout:15000}).catch(()=>{});
  await page.waitForFunction(()=>{const state=document.querySelector('.workspace-state');return !state||state.classList.contains('is-error')||getComputedStyle(state).display==='none'||getComputedStyle(state).visibility==='hidden'},null,{timeout:60000});
  const workspaceError=await page.locator('.workspace-state.is-error').innerText().catch(()=>'');
  if(workspaceError)throw new Error(role.key+' authenticated workspace failed before dashboard capture: '+workspaceError.replace(/\s+/g,' ').slice(0,400));
 return {id:authUser.id,demo:false,role:role.key};
}
async function captureAdminOperations(){
 // Admin plans are inspected first; return to the operations home tab before asserting its dashboard.
 await navigateWithinAuthenticatedApp('/admin?tab=home');
 const center=page.locator('.admin-operations-center');
 if(!(await center.isVisible())) await page.getByRole('button',{name:/مركز التشغيل|Operations center/}).click();
 await center.waitFor({state:'visible'});
 const inspect=async()=>page.evaluate(()=>({
  viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth,
  cards:document.querySelectorAll('.admin-operations-center .admin-ops-card').length,
  openSheets:document.querySelectorAll('.admin-operations-center details.form-disclosure[open]').length,
  text:(document.querySelector('.admin-operations-center')?.innerText||'').trim()
 }));
 const mobile=await inspect();
 if(mobile.viewport!==390||mobile.document>390||mobile.body>390||mobile.cards!==6||mobile.openSheets!==0)
  throw new Error('Admin operations 390px acceptance failed '+JSON.stringify(mobile));
 await page.screenshot({path:path.join(out,'admin-operations-ar-390.png'),fullPage:true});
 await page.setViewportSize({width:1440,height:900});
 const desktop=await inspect();
 if(desktop.viewport!==1440||desktop.document>1440||desktop.body>1440||desktop.cards!==6)
  throw new Error('Admin operations 1440px acceptance failed '+JSON.stringify({...desktop,text:desktop.text.slice(0,500)}));
 await page.screenshot({path:path.join(out,'admin-operations-ar-1440.png'),fullPage:true});
 await page.setViewportSize({width:390,height:844});
 return {mobile:{...mobile,text:mobile.text.slice(0,700)},desktop:{...desktop,text:desktop.text.slice(0,700)},screenshots:['admin-operations-ar-390.png','admin-operations-ar-1440.png']};
}
async function verifyNotifications(role){
 const trigger=page.locator('.notification-wrap > button.top-icon');
 await trigger.waitFor({state:'visible'});
 // Font substitution can move the RTL topbar controls after the first paint.
 // Wait for final font metrics before opening, then let the popover's anchor observer settle.
 await page.evaluate(()=>document.fonts?.ready);
 await trigger.click();
 const popover=page.locator('.notification-popover');
 await popover.waitFor({state:'visible',timeout:5000});
 await page.waitForFunction(()=>{
  const trigger=document.querySelector('.notification-wrap > button.top-icon');
  const popover=document.querySelector('.notification-popover');
  if(!trigger||!popover)return false;
  const a=trigger.getBoundingClientRect(),b=popover.getBoundingClientRect();
  const width=Math.min(290,innerWidth-24);
  const left=Math.min(Math.max(12,a.left+a.width/2-width/2),innerWidth-width-12);
  return Math.abs(b.left-left)<=1&&Math.abs(b.width-width)<=.5;
 },null,{timeout:5000});
 const geometry=await page.evaluate(()=>{
  const trigger=document.querySelector('.notification-wrap > button.top-icon');
  const wrap=document.querySelector('.notification-wrap');
  const popover=document.querySelector('.notification-popover');
  const nav=document.querySelector('.mobile-bottom-nav');
  if(!trigger||!wrap||!popover)return null;
  const a=trigger.getBoundingClientRect(),b=popover.getBoundingClientRect(),w=wrap.getBoundingClientRect(),n=nav?.getBoundingClientRect();
  const expectedWidth=Math.min(290,innerWidth-24);const expectedLeft=Math.min(Math.max(12,a.left+a.width/2-expectedWidth/2),innerWidth-expectedWidth-12);return {position:getComputedStyle(popover).position,top:b.top,bottom:b.bottom,left:b.left,right:b.right,width:b.width,triggerBottom:a.bottom,expectedLeft,expectedWidth,wrapTop:w.top,viewport:innerWidth,viewportHeight:innerHeight,navDisplay:nav?getComputedStyle(nav).display:null,navTop:n?.top};
 });
 if(!geometry||geometry.position!=='fixed'||geometry.top<geometry.triggerBottom-1||geometry.top>geometry.triggerBottom+20||Math.abs(geometry.left-geometry.expectedLeft)>1||geometry.width>290.5||geometry.left<0||geometry.right>391||geometry.bottom>geometry.viewportHeight+1||geometry.navDisplay==='none')
  throw new Error(role.key+' notification popover is not a compact anchored surface: '+JSON.stringify(geometry));
 await page.screenshot({path:path.join(out,role.key+'-notifications-ar-390.png'),fullPage:true});
 await popover.locator('button').filter({hasText:/إغلاق|Close/}).first().click().catch(async()=>{
  await trigger.click();
 });
 return geometry;
}
async function verifyAdminPlans(identity){
 // Keep the authenticated SPA session alive; a hard reload can drop the in-memory demo/auth snapshot.
 await navigateWithinAuthenticatedApp('/admin?tab=plans');
 await page.locator('.app-topbar .top-actions').waitFor({state:'visible',timeout:15000});
 const root=page.locator('.plans-admin');
 await root.waitFor({state:'visible',timeout:15000}).catch(async error=>{
  const state=await page.evaluate(()=>({path:location.pathname+location.search,heading:document.querySelector('h1')?.textContent||'',body:document.body.innerText.slice(0,1200)}));
  throw new Error('Admin plans route did not mount after in-app navigation: '+JSON.stringify(state)+'; '+error.message);
 });
 await root.locator('.plan-grid').waitFor({state:'visible'});
 await page.waitForFunction(()=>{const grid=document.querySelector('.plans-admin .plan-grid');return Boolean(grid&&!grid.innerText.includes('جارٍ تحميل'))});
 const demoNote=await root.getByText(/وضع العرض لا يعرض باقات أو أسعارًا فعلية|Demo mode does not show real plans or prices/i).count();
 const cards=root.locator('.plan-card');
 const count=await cards.count();
 const plans=await cards.evaluateAll(nodes=>nodes.map(node=>({
  name:node.querySelector('h2')?.textContent?.trim()||'',
  price:node.querySelector('.plan-price')?.textContent?.trim()||'',
  status:node.querySelector('.plan-status')?.textContent?.trim()||''
 })));
 if(identity?.demo||demoNote){
  await page.screenshot({path:path.join(out,'admin-plans-demo-mode-390.png'),fullPage:true});
  return {status:'demo_mode_presentation_only',count,plans,note:'Designed Coming soon state; no placeholder plans or prices are accepted as admin-managed pricing proof.'};
 }
 if(!count)throw new Error('Admin pricing has no persisted plan to round-trip through the authenticated editor.');
 if(plans.some(plan=>!plan.name||!plan.price||/قيد التحديث|updating/i.test(plan.price)))
  throw new Error('Admin plans contains a missing or placeholder price: '+JSON.stringify(plans));
 const firstCard=cards.first();
 const original={name:plans[0].name,priceText:plans[0].price};
 const edit=firstCard.getByRole('button',{name:/تعديل الباقة|Edit plan/i});
 await edit.waitFor({state:'visible'});
 await edit.click();
 const sheet=root.locator('details.form-disclosure[data-os223-presentation="sheet"][open]');
 await sheet.waitFor({state:'visible',timeout:8000});
 const editor=sheet.locator(':scope > form.plan-editor');
 await editor.waitFor({state:'visible',timeout:8000});
 const sheetGeometry=await page.evaluate(()=>{
  const sheet=document.querySelector('.plans-admin details.form-disclosure[data-os223-presentation="sheet"][open]');
  const form=sheet?.querySelector(':scope > form.plan-editor');
  const nav=document.querySelector('.mobile-bottom-nav');
  if(!sheet||!form)return null;
  const fr=form.getBoundingClientRect(),nr=nav?.getBoundingClientRect(),style=getComputedStyle(form);
  return {position:getComputedStyle(sheet).position,form:{left:fr.left,right:fr.right,bottom:fr.bottom,scrollHeight:form.scrollHeight,clientHeight:form.clientHeight,overflowY:style.overflowY},nav:{visible:Boolean(nav&&getComputedStyle(nav).display!=='none'&&getComputedStyle(nav).visibility!=='hidden'),top:nr?.top,bottom:nr?.bottom},viewport:{width:innerWidth,height:innerHeight}};
 });
 if(!sheetGeometry||sheetGeometry.position!=='fixed'||!['auto','scroll'].includes(sheetGeometry.form.overflowY)||
    sheetGeometry.form.left<0||sheetGeometry.form.right>391||
    !sheetGeometry.nav.visible||sheetGeometry.form.bottom>sheetGeometry.nav.top-2)
  throw new Error('Admin plan editor must be a fixed internally scrollable Bottom Sheet above the persistent mobile navigation: '+JSON.stringify(sheetGeometry));
 const nameInput=editor.locator('input').first();
 const priceInput=editor.locator('input[type="number"]').first();
 const currencyInput=editor.locator('input[maxlength="3"]');
 const before={
  name:await nameInput.inputValue(),
  price:await priceInput.inputValue(),
  currency:await currencyInput.inputValue()
 };
 const normalizeDigits=value=>String(value).replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
 const normalizeName=value=>normalizeDigits(value).normalize('NFKC').replace(/\s+/g,' ').trim();
 const normalizePrice=value=>Number(normalizeDigits(value).replace(/٬/g,'').replace(/٫/g,'.').replace(/[^0-9.-]/g,''));
 const originalPrice=normalizePrice(original.priceText);
 const editorPrice=normalizePrice(before.price);
 const expectedEditorName=normalizeName(original.name.split(' — ')[0]);
 if(normalizeName(before.name.split(' — ')[0])!==expectedEditorName||!before.price||!before.currency||
    !Number.isFinite(originalPrice)||!Number.isFinite(editorPrice)||Math.abs(originalPrice-editorPrice)>0.001)
  throw new Error('Admin plan editor did not hydrate the selected persisted plan after locale normalization: '+JSON.stringify({original,before,originalPrice,editorPrice}));
 // Interactive read-only proof: edit only the React draft, never submit the form.
 const preview=editor.locator('[data-testid="admin-plan-price-preview"]');
 await preview.waitFor({state:'visible',timeout:5000});
 const initialPreview=(await preview.innerText()).trim();
 const writes=[];
 const trackWrite=request=>{
  const method=request.method().toUpperCase();
  if(new URL(request.url()).pathname==='/rest/v1/plans'&&!['GET','HEAD','OPTIONS'].includes(method))
   writes.push({method,path:new URL(request.url()).pathname});
 };
 page.on('request',trackWrite);
 const pageErrorsBefore=errors.length;
 const testDraftPrice=Math.abs(editorPrice-123.45)<0.01?234.56:123.45;
 await priceInput.fill(String(testDraftPrice));
 await page.waitForFunction(initial=>{
  const current=document.querySelector('[data-testid="admin-plan-price-preview"]')?.textContent?.trim();
  return Boolean(current&&current!==initial);
 },initialPreview);
 const changedPreview=(await preview.innerText()).trim();
 if(changedPreview===initialPreview||changedPreview==='السعر غير محدد'||Math.abs(normalizePrice(changedPreview)-testDraftPrice)>0.01)
  throw new Error('Draft amount change did not update the live formatted preview: '+JSON.stringify({initialPreview,changedPreview}));
 await page.screenshot({path:path.join(out,'admin-plan-preview-draft-changed-390.png'),fullPage:true});
 await currencyInput.fill('US');
 await page.waitForFunction(()=>document.querySelector('[data-testid="admin-plan-price-preview"]')?.textContent?.trim()==='السعر غير محدد');
 const invalidCurrencyPreview=(await preview.innerText()).trim();
 if(invalidCurrencyPreview!=='السعر غير محدد')
  throw new Error('Malformed currency did not produce the safe fallback: '+invalidCurrencyPreview);
 if(errors.length!==pageErrorsBefore)
  throw new Error('Price preview emitted a browser page error while testing malformed currency: '+errors.slice(pageErrorsBefore).join(' | '));
 await page.screenshot({path:path.join(out,'admin-plan-preview-invalid-currency-390.png'),fullPage:true});
 // Restore the original unsaved draft values before closing the sheet.
 await currencyInput.fill(before.currency);
 await priceInput.fill(before.price);
 await page.waitForFunction(expected=>document.querySelector('[data-testid="admin-plan-price-preview"]')?.textContent?.trim()===expected,initialPreview);
 const restoredPreview=(await preview.innerText()).trim();
 if(restoredPreview!==initialPreview)
  throw new Error('Original unsaved draft preview did not restore before close: '+JSON.stringify({initialPreview,restoredPreview}));
 await sheet.locator(':scope > summary').click();
 await page.waitForFunction(()=>!document.querySelector('.plans-admin details.form-disclosure[data-os223-presentation="sheet"]')?.open);
 page.off('request',trackWrite);
 if(writes.length)
  throw new Error('Unexpected Supabase REST write request during read-only draft interaction: '+JSON.stringify(writes));
 // This test never clicks Save; the editor is closed with its original draft values restored.
 await page.screenshot({path:path.join(out,'admin-plans-live-ar-390.png'),fullPage:true});
 const interactivePreview={status:'passed',initialPreview,testDraftPrice,changedPreview,invalidCurrencyPreview,restoredPreview,saveClicked:false,sheetClosedWithoutSave:true,writes:'none',writeRequests:writes,screenshots:['admin-plan-preview-draft-changed-390.png','admin-plan-preview-invalid-currency-390.png']};
 return {status:'live_admin_managed_prices',count,plans,edit:{mode:'authenticated_read_only_editor_hydration',name:before.name,price:before.price},interactivePreview,writes:'none',screenshots:['admin-plans-live-ar-390.png',...interactivePreview.screenshots]};
}
async function verifyLiveLesson(role,identity){
 if(identity?.demo)return {role:role.key,status:'demo_mode_visual_only',note:'The production deployment is explicitly configured for demo mode; no authenticated Quran/session API proof is claimed.'};
 try{
  if(!identity?.id)throw new Error(role.key+' is missing a verified authenticated user id for the sessions refresh.');
  // The login bootstrap may already have fetched sessions before this proof starts.
  // Install a subject-scoped waiter, explicitly refresh the authenticated workspace,
  // and only then navigate to the role's lesson route.
  const sessionsPromise=page.waitForResponse(response=>
   response.url().includes('/rest/v1/sessions?')&&
   response.request().method()==='GET'&&
   requestAuthSubject(response.request())===identity.id,
   {timeout:60000}
  );
  await page.evaluate(()=>window.dispatchEvent(new Event('ward-workspace-refresh')));
  await page.locator('.workspace-state').waitFor({state:'visible',timeout:15000});
  const sessionsResponse=await sessionsPromise;
  if(!sessionsResponse.ok())throw new Error('sessions read failed with HTTP '+sessionsResponse.status());
  const sessions=await sessionsResponse.json();
  if(!Array.isArray(sessions))throw new Error('Supabase sessions response was not an array.');
  // Wait for the full refreshed workspace snapshot to commit before route assertions.
  await page.locator('.workspace-state').waitFor({state:'hidden',timeout:60000});
  const workspaceError=await page.locator('.workspace-state.is-error').innerText().catch(()=>'');
  if(workspaceError)throw new Error('Authenticated workspace snapshot failed: '+workspaceError.replace(/\s+/g,' ').slice(0,500));
  await navigateWithinAuthenticatedApp(role.lessonRoute);
  await page.locator('.app-topbar .top-actions').waitFor();
  await page.waitForFunction(()=>{const l=document.querySelector('.academy-loader');return !l||getComputedStyle(l).visibility==='hidden'||getComputedStyle(l).opacity==='0'});
  // The authenticated REST response is already RLS-scoped. session.student_id and teacher_id are academy person IDs, not auth user IDs.
  const roleScopedSessions=sessions;
  const isDemoSession=row=>{const title=String(row?.title||'');return /\bDEMO\b/i.test(title)&&/(جلسة عرض|لا تمثل حصة فعلية|حصة تجريبية|demo session|not a real class|practice class|training class)/i.test(title)};
  const demoSessions=roleScopedSessions.filter(isDemoSession);
  const realSessions=roleScopedSessions.filter(row=>row?.id&&row?.title&&!isDemoSession(row));
  const inspectCalendarVisibility=async demoIds=>page.evaluate(ids=>{
   const rows=[...document.querySelectorAll('.calendar-event[data-session-id]')].filter(row=>{
    const style=getComputedStyle(row),rect=row.getBoundingClientRect();
    return style.display!=='none'&&style.visibility!=='hidden'&&rect.width>0&&rect.height>0;
   }).map(row=>({id:row.getAttribute('data-session-id'),title:(row.innerText||'').trim()}));
   const demoSet=new Set(ids);
   const visibleDemoRows=rows.filter(row=>demoSet.has(row.id));
   return {calendarRows:rows.length,visibleDemoSessionRows:visibleDemoRows.length,visibleDemoSessionIds:visibleDemoRows.map(row=>row.id),visibleRealSessionRows:rows.filter(row=>!demoSet.has(row.id)).length,visibleSessionIds:rows.map(row=>row.id)};
  },demoIds);
  if(role.key==='student'||role.key==='teacher'){
   const initialVisibility=await inspectCalendarVisibility(demoSessions.map(row=>String(row.id)));
   if(demoSessions.length&&initialVisibility.visibleDemoSessionRows>0)
    throw new Error(role.key+' calendar exposed unapproved demo sessions in the rendered list: '+JSON.stringify({demoSessionRows:demoSessions.length,sessionVisibility:initialVisibility}));
  }
  if(!realSessions.length){
   const reason=demoSessions.length
    ? 'Only demo-marked sessions are assigned to this authenticated role; no real lesson can be claimed.'
    : 'No non-demo session is assigned to this authenticated role.';
   await capture(role.key+'-lesson-owner-blocker-ar-390');
   return {role:role.key,status:'passed_with_owner_blocker',route:role.lessonRoute,sessionRows:sessions.length,roleScopedSessionRows:roleScopedSessions.length,demoSessionRows:demoSessions.length,ownerBlockers:['BLOCKED-OWNER: '+reason+' Owner must assign or provide one real academy session for this account before the live lesson journey can be verified.']};
  }
  if((role.key==='student'||role.key==='teacher')&&realSessions.length){
   // Prefer an actual role-visible calendar row in the currently rendered month.
   // Workspace-scoped session reads can include older/unassigned rows; using the
   // first REST result can navigate away from the real sessions shown to this role.
   const initialVisibility=await inspectCalendarVisibility(demoSessions.map(row=>String(row.id)));
   const hasVisibleReal=realSessions.some(row=>initialVisibility.visibleSessionIds.includes(String(row.id)));
   if(!hasVisibleReal){
    const targetDate=String(realSessions[0].date||'');
    const initialDate=String(sessions[0]?.date||targetDate);
    if(targetDate&&initialDate){
     const [ty,tm,td]=targetDate.split('-').map(Number),[iy,im]=initialDate.split('-').map(Number);
     const monthDelta=(ty-iy)*12+(tm-im);
     const monthButton=page.locator('.calendar-controls button[aria-label="التالي"],.calendar-controls button[aria-label="Next"]');
     const previousButton=page.locator('.calendar-controls button[aria-label="السابق"],.calendar-controls button[aria-label="Previous"]');
     for(let step=0;step<Math.abs(monthDelta);step++)await (monthDelta>0?monthButton:previousButton).click();
     const day=new Intl.NumberFormat('ar-EG',{useGrouping:false}).format(td);
     const dayButton=page.locator('.calendar-grid button').filter({hasText:new RegExp('^'+day+'$')}).first();
     if(await dayButton.count())await dayButton.click();
     const dayView=page.locator('.calendar-view-tabs button').filter({hasText:/يومي|Day/}).first();
     if(await dayView.count()&&!(await dayView.evaluate(node=>node.classList.contains('active'))))await dayView.click();
     await page.locator('.calendar-day-heading').waitFor({state:'visible',timeout:12000});
    }
   }
  }
  const sessionVisibility=await inspectCalendarVisibility(demoSessions.map(row=>String(row.id)));
  if((role.key==='student'||role.key==='teacher')){
   if(demoSessions.length&&sessionVisibility.visibleDemoSessionRows>0)
    throw new Error(role.key+' calendar exposed unapproved demo sessions in the rendered list: '+JSON.stringify({demoSessionRows:demoSessions.length,sessionVisibility}));
   const realVisible=realSessions.some(row=>sessionVisibility.visibleSessionIds.includes(String(row.id)));
   await page.screenshot({path:path.join(out,role.key+'-calendar-sessions-ar-390.png'),fullPage:true});
   // A workspace-scoped REST read may include academy sessions that are not assigned
   // to this specific person. The rendered calendar is the source of truth for role
   // visibility; when it has no real assigned lesson, report the missing owner data
   // instead of turning an empty-but-safe calendar into a false UI failure.
   if(!realVisible){
    return {role:role.key,status:'passed_with_owner_blocker',route:role.lessonRoute,sessionRows:sessions.length,roleScopedSessionRows:roleScopedSessions.length,demoSessionRows:demoSessions.length,sessionVisibility:{status:demoSessions.length?'passed_demo_ids_absent_from_rendered_calendar':'not_exercised_no_demo_fixture',...sessionVisibility},ownerBlockers:['BLOCKED-OWNER: no legitimate session is currently assigned and visible for this authenticated '+role.key+' calendar; unapproved demo session IDs are absent from the rendered list. The real lesson journey remains unproven until an owner-assigned class exists.']};
   }
  }
  const visibleText=await page.locator('body').innerText();
  const visibleLesson=(role.key==='student'||role.key==='teacher')
   ? realSessions.find(row=>sessionVisibility.visibleSessionIds.includes(String(row.id)))||null
   : realSessions.find(row=>visibleText.includes(row.title))||null;
  if(role.key==='teacher'&&visibleLesson){
   // Session lifecycle, attendance and recitation are owned only by the canonical lesson detail route.
   await navigateWithinAuthenticatedApp('/teacher/session/'+encodeURIComponent(visibleLesson.id));
   await page.locator('.lesson-detail-page').waitFor({state:'visible',timeout:12000});
   const selector=page.locator('.teacher-quick-actions .quick-session-select select').first();
   await selector.selectOption(visibleLesson.id);
   await page.waitForFunction(id=>document.querySelector('.teacher-quick-actions .quick-session-select select')?.value===id,visibleLesson.id);
  }
  if(!visibleLesson){
   const pageEvidence=await page.evaluate(()=>({path:location.pathname+location.search,heading:document.querySelector('h1')?.innerText||'',body:document.body.innerText.slice(0,1400)}));
   throw new Error('Assigned non-demo session is not visible after selecting its scheduled date/session: '+JSON.stringify({role:role.key,assignedRows:realSessions.length,titles:realSessions.map(row=>row.title),pageEvidence}));
  }
  const lesson=visibleLesson;
  const lessonDetailRoute='/'+role.key+'/session/'+encodeURIComponent(lesson.id);
  const result={
   role:role.key,status:'passed',route:role.lessonRoute,calendarRoute:role.lessonRoute,
   sessionRows:sessions.length,roleScopedSessionRows:roleScopedSessions.length,demoSessionRows:demoSessions.length,
   sessionVisibility:(role.key==='student'||role.key==='teacher')?{status:demoSessions.length?'passed_demo_ids_absent_from_rendered_calendar':'not_exercised_no_demo_fixture',...sessionVisibility}:null,
   visibleTitle:lesson.title,lessonId:lesson.id,calendarSessionId:lesson.id,
   lessonDetailRoute,lessonDetailSessionId:lesson.id,routeTrace:[
    {step:'calendar',route:role.lessonRoute,sessionId:lesson.id,status:'assigned_non_demo_row_visible'},
    {step:'lesson_detail',route:lessonDetailRoute,sessionId:lesson.id,status:'pending_title_assertion'}
   ],
   readOnlyEvidence:{productionWrites:0,productionDeletes:0,attendanceWrites:0,assessmentWrites:0,homeworkWrites:0,mushafPositionWrites:0,wordBroadcasts:0}
  };
  await navigateWithinAuthenticatedApp(lessonDetailRoute);
  await page.locator('.lesson-detail-hero').waitFor({state:'visible'});
  const lessonDetailText=await page.locator('.lesson-detail-hero').innerText();
  const renderedTitle=(await page.locator('.lesson-detail-hero h1').innerText()).trim();
  const knownEnglishTitles={
   'حفظ ومراجعة سورة البقرة':'Memorization and review of Surah Al-Baqarah',
   'مراجعة جزء عمّ':'Review of Juz Amma',
   'تصحيح التلاوة وأحكام النون الساكنة':'Quran recitation and Noon Sakinah rules',
   'تسميع سورة الكهف':'Recitation of Surah Al-Kahf',
   'حفظ سورة يس':'Memorization of Surah Ya-Sin',
   'مراجعة سورة الفاتحة وأوائل البقرة':'Review of Al-Fatihah and the beginning of Al-Baqarah',
   'تسميع جزء تبارك':'Recitation of Juz Tabarak',
   'إتقان مخارج الحروف':'Mastering Arabic letter articulation',
   'مراجعة وتثبيت الحفظ':'Review and reinforcement of memorization'
  };
  const normalizeTitle=value=>String(value||'').normalize('NFKC').replace(/[٠-٩]/g,digit=>'٠١٢٣٤٥٦٧٨٩'.indexOf(digit).toString()).replace(/\s+/g,' ').trim();
  // The app intentionally strips a trailing database UUID from user-facing session titles.
  // Compare against that same safe display title, not the raw persisted title.
  const displayTitle=String(lesson.title||'').replace(/\s*[—–|·-]\s*[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,'').trim();
  const expectedTitles=[displayTitle,knownEnglishTitles[lesson.title]].filter(Boolean).map(normalizeTitle);
  if(!renderedTitle||!expectedTitles.includes(normalizeTitle(renderedTitle)))
   throw new Error(role.key+' opened a session route, but its rendered title does not match the authenticated session row: '+JSON.stringify({sessionId:lesson.id,expected:expectedTitles,renderedTitle,hero:lessonDetailText.slice(0,600),route:page.url()}));
  result.lessonDetailRenderedTitle=renderedTitle;
  result.lessonDetailScreenshot=role.key+'-lesson-detail-live-390.png';
  if(role.key==='teacher'){
   const meetingStateText=await page.locator('.meeting-hidden-state').first().innerText().catch(()=> '');
   const waitingCopy=['بانتظار رابط المعلم','Waiting for the teacher link'].find(label=>meetingStateText.includes(label));
   result.waitingStateVisible=Boolean(waitingCopy);
   result.waitingStateText=waitingCopy||null;
   result.waitingStateScreenshot=result.waitingStateVisible?result.lessonDetailScreenshot:null;
  }
  result.routeTrace[1].status='passed_title_matches_calendar_row';
  await page.screenshot({path:path.join(out,result.lessonDetailScreenshot),fullPage:true});

  // Read-only Mushaf open proof: use a real pointer click on the visible summary.
  // Do not select a word, navigate pages, save a checkpoint, or broadcast a position.
  if(['student','teacher','admin'].includes(role.key)){
   const mushafSheet=page.locator('details.live-mushaf-sheet');
   await mushafSheet.waitFor({state:'attached',timeout:15000});
   const mushafSummary=mushafSheet.locator(':scope > summary');
   await mushafSummary.waitFor({state:'visible',timeout:10000});
   if(await mushafSheet.evaluate(element=>element.open))await mushafSummary.click();
   await mushafSummary.click();
   await page.waitForFunction(()=>{
    const sheet=document.querySelector('details.live-mushaf-sheet');
    const canvas=sheet?.querySelector('canvas');
    let points=[];
    try{points=JSON.parse(canvas?.dataset.wordHitpoints||'[]')}catch{}
    return Boolean(sheet?.open&&canvas&&canvas.width>=100&&canvas.height>=100&&points.length>=2);
   },null,{timeout:30000});
   const mushafCanvas=mushafSheet.locator('canvas');
   await mushafCanvas.waitFor({state:'visible',timeout:10000});
   const rendered=await mushafCanvas.evaluate(canvas=>{
    const context=canvas.getContext('2d');
    const data=context?.getImageData(0,0,canvas.width,canvas.height).data;
    let inkPixels=0;
    if(data)for(let index=0;index<data.length;index+=4){
     if(data[index+3]>0&&(data[index]<245||data[index+1]<245||data[index+2]<245))inkPixels++;
    }
    let wordHitpoints=[];
    try{wordHitpoints=JSON.parse(canvas.dataset.wordHitpoints||'[]')}catch{}
    return {width:canvas.width,height:canvas.height,page:Number(canvas.dataset.pageNumber||0),inkPixels,wordHitpoints:wordHitpoints.length};
   });
   if(rendered.width<100||rendered.height<100||rendered.inkPixels<1000||rendered.wordHitpoints<2)
    throw new Error(role.key+' Mushaf opened but the Quran.ws page did not render readable canvas content: '+JSON.stringify(rendered));
   const navVisible=await page.locator('.mobile-bottom-nav').evaluate(nav=>getComputedStyle(nav).display!=='none'&&getComputedStyle(nav).visibility!=='hidden').catch(()=>false);
   if(!navVisible)throw new Error(role.key+' Mushaf open proof hid the persistent bottom navigation.');
   await page.screenshot({path:path.join(out,role.key+'-mushaf-open-live-390.png'),fullPage:true});
   result.mushafOpen={status:'passed',interaction:'real_pointer_click',rendered,navVisible,screenshot:role.key+'-mushaf-open-live-390.png',writes:'none',wordBroadcasts:'none'};
   result.mushafSessionId=lesson.id;
   result.mushafScreenshot=role.key+'-mushaf-open-live-390.png';
   result.routeTrace.push({step:'mushaf',route:lessonDetailRoute,sessionId:lesson.id,status:'passed_reader_open',interaction:'real_pointer_click'});
   if(result.calendarSessionId!==result.lessonDetailSessionId||result.lessonDetailSessionId!==result.mushafSessionId)
    throw new Error(role.key+' calendar/detail/Mushaf session IDs diverged: '+JSON.stringify(result.routeTrace));
   // Close the reader before subsequent lesson controls; the sheet intentionally intercepts background clicks.
   if(await mushafSheet.evaluate(element=>element.open)){
    await mushafSummary.click();
    await page.waitForFunction(()=>!document.querySelector('details.live-mushaf-sheet')?.open,{timeout:5000});
   }
  }
  // Admin learning-record, attendance, and assessment persistence are asserted by the dedicated authenticated lesson E2E against the exact applied class; the admin dashboard bootstrap is not required to issue those table GETs.
  await capture(role.key+'-lesson-scenario-ar-390');
  // Reuse the authenticated, role-scoped, non-demo lesson row actually rendered above.
  if(role.key==='teacher'){
   const errorTrigger=page.getByRole('button',{name:/تسجيل خطأ تسميع|Record recitation error/}).first();
   // SessionRecitationErrorForm is lazy-loaded inside the lesson route; wait for its trigger instead of racing the Suspense boundary.
   await errorTrigger.waitFor({state:'visible',timeout:15000});
   await errorTrigger.click();
   const errorSurface=page.locator('details.form-disclosure[open][data-os223-presentation]').filter({hasText:/تسجيل خطأ تسميع|Record recitation error/}).first();
   await errorSurface.waitFor({state:'visible',timeout:10000});
   const presentation=await errorSurface.getAttribute('data-os223-presentation');
   if(presentation==='sheet'){
    await page.waitForFunction(()=>{const sheet=document.querySelector('details.form-disclosure[open][data-os223-presentation="sheet"]'),nav=document.querySelector('.mobile-bottom-nav');return Boolean(sheet&&nav&&sheet.getBoundingClientRect().bottom<=nav.getBoundingClientRect().top+1)},{timeout:5000});
    const geometry=await page.evaluate(()=>{
     const d=document.querySelector('details.form-disclosure[open][data-os223-presentation="sheet"]'),n=document.querySelector('.mobile-bottom-nav'),f=d?.querySelector('form');
     if(!d||!n||!f)return null;const a=d.getBoundingClientRect(),b=n.getBoundingClientRect();
     return {presentation:'sheet',bottom:a.bottom,navTop:b.top,nav:getComputedStyle(n).display,overflow:getComputedStyle(f).overflowY,overscroll:getComputedStyle(f).overscrollBehavior};
    });
    if(!geometry||geometry.bottom>geometry.navTop+1||geometry.nav==='none'||geometry.overflow!=='auto'||!geometry.overscroll.includes('contain'))
     throw new Error('Live WIRD-026 Bottom Sheet failed 390px geometry: '+JSON.stringify(geometry));
    result.recitationErrorSheet=geometry;
    await page.screenshot({path:path.join(out,'teacher-recitation-error-sheet-live-390.png'),fullPage:true});
   }else if(presentation==='page'){
    const geometry=await page.evaluate(()=>{
     const d=document.querySelector('details.form-disclosure[open][data-os223-presentation="page"]'),f=d?.querySelector('form'),summary=d?.querySelector('summary');
     if(!d||!f||!summary)return null;const rect=d.getBoundingClientRect();
     return {presentation:'page',position:getComputedStyle(d).position,height:rect.height,viewportHeight:innerHeight,overflow:getComputedStyle(f).overflowY,summaryHeight:summary.getBoundingClientRect().height};
    });
    if(!geometry||geometry.position!=='fixed'||geometry.height<geometry.viewportHeight-1||geometry.overflow!=='auto')
     throw new Error('Live WIRD-026 dedicated page failed 390px geometry: '+JSON.stringify(geometry));
    result.recitationErrorPage=geometry;
    await page.screenshot({path:path.join(out,'teacher-recitation-error-page-live-390.png'),fullPage:true});
   }else throw new Error('Live WIRD-026 editor has an unknown presentation mode: '+String(presentation));
  }else if(await page.getByRole('button',{name:/تسجيل خطأ تسميع|Record recitation error/}).count())throw new Error(role.key+' received teacher-only WIRD-026 controls.');
  await page.screenshot({path:path.join(out,role.key+'-wird-026-lesson-live-390.png'),fullPage:true});
  return result;
 }catch(error){
  return {role:role.key,status:'blocked',route:role.lessonRoute,error:String(error?.message||error)};
 }
}
async function verifyLiveHomework(role,authUserId){
 if(!authUserId)throw new Error(role.key+' is missing a verified Supabase user id.');
 const homeworkApiResponses=[];
 const homeworkApiRequests=[];
 const homeworkRequestFailures=[];
 const recordHomeworkRequest=request=>{
  const url=request.url();
  if(!url.includes('/rest/v1/homework_'))return;
  homeworkApiRequests.push({path:new URL(url).pathname,method:request.method(),authUserId:requestAuthSubject(request)});
 };
 const recordHomeworkRequestFailure=request=>{
  const url=request.url();
  if(!url.includes('/rest/v1/homework_'))return;
  homeworkRequestFailures.push({path:new URL(url).pathname,method:request.method(),authUserId:requestAuthSubject(request),error:request.failure()?.errorText||'request failed'});
 };
 const recordHomeworkResponse=async response=>{
  const url=response.url();
  if(!url.includes('/rest/v1/homework_'))return;
  const item={path:new URL(url).pathname,status:response.status(),authUserId:requestAuthSubject(response.request())};
  if(!response.ok())item.body=(await response.text().catch(()=>'' )).slice(0,500);
  homeworkApiResponses.push(item);
 };
 page.on('request',recordHomeworkRequest);
 page.on('requestfailed',recordHomeworkRequestFailure);
 page.on('response',recordHomeworkResponse);
 // Admin learning has no learner/teacher homework feed. Progress and assessment
 // API checks remain mandatory for every role; homework reads are role-scoped.
 const responsePromise=role.key==='admin'?Promise.resolve(null):page.waitForResponse(response=>
  response.url().includes('/rest/v1/homework_assignments_with_state')&&
  response.request().method()==='GET'&&requestAuthSubject(response.request())===authUserId,
  {timeout:20000}
 );
 const progressPromise=page.waitForResponse(r=>r.url().includes('/rest/v1/rpc/halaqa_learning_progress')&&r.request().method()==='POST',{timeout:15000});
 const errorsPromise=page.waitForResponse(r=>r.url().includes('/rest/v1/assessment_errors')&&r.request().method()==='GET',{timeout:15000});
 await navigateWithinAuthenticatedApp(role.learning);
 // The shipped learning route uses role-specific PageTitle copy; do not assert a stale shared heading.
 await page.locator('#root > *').first().waitFor({state:'visible',timeout:15000});
 await page.getByRole('heading',{name:/المسابقات والصوتيات والواجبات والتقارير|Contests, recitations, assignments & reports/}).waitFor({state:'visible',timeout:15000});
 let response;
 try{response=await responsePromise}catch(error){
  const diagnostic=await page.evaluate(()=>({
   path:location.pathname+location.search,
   loading:document.body.innerText.includes('جارٍ تحميل البيانات'),
   learningError:document.querySelector('.form-error')?.innerText||'',
   authStorageKeys:Object.keys(localStorage).filter(key=>key.includes('auth-token')),
   heading:document.querySelector('h1')?.innerText||''
  }));
  const retry=page.getByRole('button',{name:/إعادة المحاولة|Try again/}).first();
  if(await retry.isVisible().catch(()=>false)){
   const retryResponse=page.waitForResponse(item=>item.url().includes('/rest/v1/homework_assignments_with_state')&&item.request().method()==='GET'&&requestAuthSubject(item.request())===authUserId,{timeout:20000});
   await retry.click();
   response=await retryResponse.catch(()=>null);
  }
  if(!response){
   const matching=homeworkApiResponses.filter(item=>item.authUserId===authUserId);
   throw new Error(role.key+' produced no authenticated homework_assignments_with_state request. Matching responses: '+JSON.stringify(matching)+'; all responses: '+JSON.stringify(homeworkApiResponses)+'; requests: '+JSON.stringify(homeworkApiRequests)+'; failed: '+JSON.stringify(homeworkRequestFailures)+'; page: '+JSON.stringify(diagnostic)+'; '+String(error?.message||error));
  }
 }
 if(response&&!response.ok()){
  const body=(await response.text().catch(()=>'')).slice(0,700);
  throw new Error(role.key+' homework_assignments_with_state read failed with HTTP '+response.status()+' '+body);
 }
 const rows=response?await response.json():[];
 const [progressResponse,errorsResponse]=await Promise.all([progressPromise,errorsPromise]);
 if(!progressResponse.ok()||!errorsResponse.ok()){
  const [progressBody,errorsBody]=await Promise.all([progressResponse.text(),errorsResponse.text()]);
  const permissionBlocked=/42501|permission denied for (?:function|table)/i.test(progressBody+' '+errorsBody);
  if(role.key==='admin'&&permissionBlocked){
   page.off('request',recordHomeworkRequest);
   page.off('requestfailed',recordHomeworkRequestFailure);
   page.off('response',recordHomeworkResponse);
   return {status:'BLOCKED-OWNER',apiStatus:'permission_denied',progressStatus:progressResponse.status(),errorsStatus:errorsResponse.status(),note:'Admin WIRD-027/026 reads are blocked by owner-managed database grants; no migration or privilege change was attempted.'};
  }
  throw new Error(role.key+' WIRD-027/026 API read failed: progress '+progressResponse.status()+' '+progressBody.slice(0,500)+', errors '+errorsResponse.status()+' '+errorsBody.slice(0,500));
 }
 const [progressRows,errorRows]=await Promise.all([progressResponse.json(),errorsResponse.json()]);
 if(!Array.isArray(progressRows)||!Array.isArray(errorRows))throw new Error(role.key+' WIRD-027/026 API returned invalid data.');
 if(role.key==='student'&&new Set(progressRows.map(row=>row?.student_id).filter(Boolean)).size>1)throw new Error('Student WIRD-027 progress returned another learner identity: '+JSON.stringify([...new Set(progressRows.map(row=>row?.student_id).filter(Boolean))]));
 const learningContent=await page.locator('body').innerText();
 if(learningContent.trim().length<80)throw new Error(role.key+' learning route rendered no meaningful content after authenticated API reads.');
 const openForms=await page.locator('details.form-disclosure[open]').count();
 if(openForms)throw new Error(role.key+' learning screen opened a form by default.');
 const planTrigger=page.getByRole('button',{name:/إنشاء خطة لطالب|Create a student plan/}).first();
 if(role.key==='student'&&await planTrigger.count())throw new Error('Student received staff-only WIRD-025 controls.');
 if(role.key!=='student'){
  if(!(await planTrigger.count()))throw new Error(role.key+' is missing WIRD-025 plan management.');
  await planTrigger.click();
  const planSheet=page.locator('details.form-disclosure[open][data-os223-presentation="sheet"]').filter({hasText:/إنشاء خطة لطالب|Create a student plan/}).first();
  if(!(await planSheet.count()))throw new Error(role.key+' WIRD-025 Bottom Sheet did not open.');
  await planSheet.locator(':scope > summary').click();
  await page.waitForFunction(()=>document.querySelectorAll('details.form-disclosure[open]').length===0,{timeout:6000});
 }
 await page.screenshot({path:path.join(out,role.key+'-learning-progress-live-390.png'),fullPage:true});
 if(role.key!=='admin'&&(!Array.isArray(rows)||rows.length===0))
  throw new Error(role.key+' authenticated account returned no real homework_assignments_with_state rows; no local/demo fixture is accepted.');
 const visibleRows=rows.filter(row=>row?.title&&row.id);
 if(role.key==='student'){
  const learnerIds=[...new Set(visibleRows.map(row=>row.student_id).filter(Boolean))];
  // authUserId is the Supabase auth UUID; homework.student_id is the academy students.id.
  // The relationship-scoped RLS contract allows one student profile, not one row,
  // because the same learner may hold multiple active halaqa enrollments.
  if(learnerIds.length>1)throw new Error('Student homework endpoint returned multiple learner identities: '+JSON.stringify(learnerIds));
 }
 let visibleTitle='';
 for(const row of visibleRows){
  const card=page.locator('#homework-'+row.id);
  // loadLearningHomework resolves assignments, submissions and review history together;
  // wait for React's state commit instead of racing the first PostgREST response.
  await card.waitFor({state:'visible',timeout:12000}).catch(()=>{});
  if(await card.isVisible().catch(()=>false)){
   visibleTitle=(await card.locator('b').first().innerText()).trim();
   if(visibleTitle)break;
  }
 }
 if(role.key!=='admin'&&/^\s*DEMO\s*•/i.test(visibleTitle)){
  throw new Error(role.key+' homework title exposes the internal DEMO marker: '+visibleTitle);
 }
 if(role.key!=='admin'&&!visibleTitle){
  const appPeople=await page.evaluate(authId=>{try{return JSON.parse(localStorage.getItem('ward-people-auth-'+authId)||'[]').map(person=>({id:person.id,role:person.role}))}catch{return []}},authUserId);
  page.off('response',recordHomeworkResponse);
  throw new Error(role.key+' API returned '+visibleRows.length+' scoped homework rows but no matching card rendered after the learning loader settled: '+JSON.stringify({authUserId,returnedStudentIds:[...new Set(visibleRows.map(row=>row.student_id))],appPeople,homeworkApiResponses,visibleText:(await page.locator('body').innerText()).slice(-1800)}));
 }
 if(role.key==='student'){
  // The read-only lifecycle projection can lag the joined submission object: a row may
  // still say "assigned" while the app has already loaded a submitted/reviewed receipt.
  // Select the actual visible UI action first; never fail merely because that projection
  // and the hydrated card disagree about a submission that is already present.
  let submissionTarget=null;
  for(const row of visibleRows.filter(item=>['assigned','overdue','needs_revision'].includes(item.lifecycle_status))){
   const card=page.locator('#homework-'+row.id);
   const submit=card.getByRole('button',{name:/تسليم الواجب|تسليم متأخر|إعادة التسليم|Submit assignment|Submit late assignment|Resubmit assignment/});
   if(await submit.count()&&await submit.first().isVisible()){submissionTarget={row,submit};break;}
  }
  if(submissionTarget){
   await submissionTarget.submit.first().click();
   const submissionSheet=page.locator('details.form-disclosure[data-os223-presentation="sheet"][open]').filter({hasText:/تسليم الواجب|Submit assignment|إعادة تسليم الواجب|Resubmit assignment/}).last();
   await submissionSheet.waitFor({state:'visible',timeout:10000});
   const answer=submissionSheet.locator(':scope > form textarea');
   if(!(await answer.count())||!(await answer.first().isVisible()))
    throw new Error('Student homework Bottom Sheet opened, but the real answer field is not visible.');
   await submissionSheet.locator(':scope > summary').click();
  }else{
   let submitted=false;
   const stateEvidence=[];
   for(const row of visibleRows){
    const card=page.locator('#homework-'+row.id);
    if(!(await card.isVisible().catch(()=>false)))continue;
    const cardText=await card.innerText();
    const hasSubmittedReceipt=['submitted','reviewed'].includes(row.lifecycle_status)||['submitted','reviewed'].includes(row.submission?.status)||/تم التسليم|تمت المراجعة|submitted\s*:|\bversion\s+\d+/i.test(cardText);
    stateEvidence.push({id:row.id,lifecycleStatus:row.lifecycle_status,submissionStatus:row.submission?.status,hasSubmittedReceipt});
    if(hasSubmittedReceipt){submitted=true;break;}
   }
   if(!submitted)throw new Error('Student account has no assignment with a verifiable submission state or visible submit action; evidence='+JSON.stringify(stateEvidence));
  }
 }else if(role.key==='teacher'){
  const submittedRows=visibleRows.filter(row=>row.lifecycle_status==='submitted');
  if(submittedRows.length){
   const card=page.locator('#homework-'+submittedRows[0].id);
   const reviewButton=card.getByRole('button',{name:/مراجعة التسليم|Review submission/});
   if(!(await reviewButton.count())||!(await reviewButton.first().isVisible()))throw new Error('Teacher submitted homework card has no explicit review action.');
   await reviewButton.first().click();
   const reviewSheet=page.locator('details.form-disclosure[data-os223-presentation="sheet"][open]').filter({hasText:/مراجعة التسليم|Review submission/}).last();
   await reviewSheet.waitFor({state:'visible',timeout:10000});
   const approve=reviewSheet.getByRole('button',{name:/اعتماد التسليم|Approve submission/});
   const requestRevision=reviewSheet.getByRole('button',{name:/طلب تعديل|Request revision/});
   if(!(await approve.isVisible())||!(await requestRevision.isVisible()))
    throw new Error('Teacher review Bottom Sheet opened but approve/revision actions are not visible.');
   await reviewSheet.locator(':scope > summary').click();
  }
 }
 page.off('request',recordHomeworkRequest);
 page.off('requestfailed',recordHomeworkRequestFailure);
 page.off('response',recordHomeworkResponse);
 return {status:'authenticated_live_rest_and_ui_pass',apiStatus:response?.status()??'not_applicable_admin_role',apiRows:rows.length,visibleTitle,authUserVerified:true,progressRows:progressRows.length,errorRows:errorsResponse.status(),homeworkApiResponses,homeworkApiRequests};
}
const lessonResults=[];
let adminOperationsEvidence=null;
const notificationEvidence=[];
let adminPlansEvidence=null;
const homeworkEvidenceByRole=[];
const roleAuthenticationEvidence=[];
for(const role of roles){
 const identity=await loginWithOwnerCredentials(role);
 const userId=identity.id;
 roleAuthenticationEvidence.push({role:role.key,mode:identity.demo?'demo_mode_visual_only':'authenticated_supabase'});
 // loginWithOwnerCredentials already returned only after the authenticated role shell mounted.
 // Do not hard-reload the dashboard: keep the in-memory authenticated workspace and session snapshot.
 await page.locator('.app-topbar .top-actions').waitFor({state:'visible',timeout:15000});
 await capture(role.key+'-dashboard-ar-390');
 notificationEvidence.push({role:role.key,...await verifyNotifications(role)});
 if(role.key==='admin')adminPlansEvidence=await verifyAdminPlans(identity);
 if(role.key==='admin')adminOperationsEvidence=identity.demo?{status:'demo_mode_visual_only'}:await captureAdminOperations();
 lessonResults.push(await verifyLiveLesson(role,identity));
 if(identity.demo)homeworkEvidenceByRole.push({role:role.key,status:'demo_mode_visual_only'});
 else {const homeworkResult=await verifyLiveHomework(role,userId);homeworkEvidenceByRole.push({role:role.key,...homeworkResult});}
 await capture(role.key+'-learning-ar-390');
 await navigateWithinAuthenticatedApp(role.route+'?tab=profile');
 await page.getByRole('button',{name:/السوشيال|Social/}).click();
 await page.getByText('المنشورات',{exact:true}).waitFor();
 await capture(role.key+'-profile-social-ar-390');
 await page.locator('.top-avatar-button').click();
 await clickSpaAndWaitForURL(page, page.locator('#academy-drawer .drawer-logout'), '/login', { timeout: 10000 });
}
if(errors.length)throw new Error('Live filled-demo runtime errors '+JSON.stringify(errors));
const liveLessonPassed=lessonResults.length===roles.length&&lessonResults.every(result=>['passed','passed_with_owner_blocker','demo_mode_visual_only'].includes(result.status));
const homeworkEvidenceAllowed=homeworkEvidenceByRole.every(item=>['authenticated_live_rest_and_ui_pass','BLOCKED-OWNER'].includes(item.status));
const authenticatedLivePassed=liveLessonPassed&&lessonResults.every(result=>['passed','passed_with_owner_blocker'].includes(result.status))&&homeworkEvidenceAllowed;
const completeEvidencePassed=authenticatedLivePassed&&lessonResults.every(result=>result.status==='passed')&&homeworkEvidenceByRole.every(item=>item.status==='authenticated_live_rest_and_ui_pass');
const lessonOwnerBlockers=lessonResults.flatMap(result=>result.ownerBlockers||[]);
const homeworkOwnerBlockers=homeworkEvidenceByRole.filter(item=>item.status==='BLOCKED-OWNER').map(item=>'BLOCKED-OWNER: '+item.role+' learning API read is blocked by owner-managed database permissions.');
const ownerBlockers=[...(roleAuthenticationEvidence.some(item=>item.mode==='demo_mode_visual_only')||adminPlansEvidence?.status==='demo_mode_presentation_only'?['BLOCKED-OWNER: Production pricing screen is in presentation/demo mode; dynamic admin-managed pricing and persisted admin edits cannot be verified on the public demo.']:[]),...lessonOwnerBlockers,...homeworkOwnerBlockers];
await writeSummary({
 status:completeEvidencePassed?'passed':authenticatedLivePassed?'passed_with_owner_blocker':liveLessonPassed?'visual_demo_only':'blocked_live_lesson_evidence',origin,viewport:390,authentication:authenticatedLivePassed?'owner-managed Supabase accounts':'production demo-mode session; authenticated data not claimed',
 roles:roles.map(role=>role.key),roleAuthenticationEvidence,adminOperationsEvidence,notificationEvidence,adminPlansEvidence,lessonEvidence:lessonResults,homeworkEvidence:homeworkEvidenceByRole,
 ownerBlockers,
 runtimeErrors:errors,screenshots:fs.readdirSync(out).filter(file=>file.endsWith('.png'))
});
await browser.close();
if(!liveLessonPassed){
 console.error('LIVE LESSON SCENARIO BLOCKED — '+JSON.stringify(lessonResults));
 process.exitCode=1;
}else if(completeEvidencePassed)console.log('LIVE AUTHENTICATED LESSON + HOMEWORK + FILLED DEMO 390px PASS');
else if(authenticatedLivePassed)console.log('LIVE AUTHENTICATED ROLE JOURNEY PASS WITH OWNER DATA BLOCKER — '+JSON.stringify(ownerBlockers));
else console.log('LIVE 390px ROLE VISUAL TOUR PASS — PRODUCTION DEMO MODE; AUTHENTICATED DATA NOT CLAIMED');
}
