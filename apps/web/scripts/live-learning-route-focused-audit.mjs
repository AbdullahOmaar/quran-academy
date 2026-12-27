import { waitForSupabaseAuthSuccess } from './live-auth-retry.mjs';
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const origin=(process.env.LIVE_VISUAL_BASE_URL||'https://wirdacademy.pages.dev').replace(/\/$/,'');
const expectedSha=process.env.CF_PAGES_COMMIT_SHA?.trim()||'';
const visualDemoOnly=process.env.VISUAL_DEMO_ONLY==='true';
const output=path.resolve('artifacts/wird-14-live-learning-route-audit');
const readOnlyRpcPaths=new Set(['/rest/v1/rpc/academy_visible_people','/rest/v1/rpc/halaqa_learning_progress']);
const roles=['student','teacher','admin'].map(key=>({
 key,
 route:'/'+key,
 email:process.env['LIVE_DEMO_'+key.toUpperCase()+'_EMAIL']?.trim(),
 password:process.env['LIVE_DEMO_'+key.toUpperCase()+'_PASSWORD']
}));
const missing=roles.flatMap(role=>[
 !role.email&&'LIVE_DEMO_'+role.key.toUpperCase()+'_EMAIL',
 !role.password&&'LIVE_DEMO_'+role.key.toUpperCase()+'_PASSWORD'
].filter(Boolean));
if(!visualDemoOnly&&missing.length)throw new Error('WIRD-14 live audit requires existing owner-managed role credentials: '+missing.join(', '));
fs.mkdirSync(output,{recursive:true});

async function verifyDeployment(){
 const [htmlResponse,versionResponse]=await Promise.all([
  fetch(origin+'/?wird14-audit='+Date.now(),{cache:'no-store'}),
  fetch(origin+'/version.json?wird14-audit='+Date.now(),{cache:'no-store'})
 ]);
 if(!htmlResponse.ok||!versionResponse.ok)throw new Error('Live origin home/version must return HTTP 200: '+JSON.stringify({home:htmlResponse.status,version:versionResponse.status}));
 const [html,version]=await Promise.all([htmlResponse.text(),versionResponse.json()]);
 const entry=html.match(/<script[^>]+src=["']([^"']+\.js)["']/i)?.[1]||null;
 if(!entry)throw new Error('Could not identify the deployed Vite entry bundle.');
 const bundle=new URL(entry,origin).pathname;
 const asset=await fetch(new URL(bundle,origin),{method:'HEAD',cache:'no-store'});
 if(!asset.ok)throw new Error('Deployed entry bundle is not reachable: '+bundle+' HTTP '+asset.status);
 if(expectedSha&&version.sha!==expectedSha)throw new Error('Live deployment SHA mismatch: '+JSON.stringify({expectedSha,observed:version.sha}));
 return {origin,homeHttpStatus:htmlResponse.status,versionHttpStatus:versionResponse.status,deployedSha:version.sha||null,bundle,bundleHttpStatus:asset.status};
}

async function login(page,role){
 await page.goto(origin+'/login',{waitUntil:'domcontentloaded'});
 await page.locator('.login-card').waitFor({state:'visible',timeout:20000});
 if(!visualDemoOnly&&role.email&&role.password){
  await page.locator('.login-card input[type="email"]').fill(role.email);
  await page.locator('.login-card input[type="password"]').fill(role.password);
  const response=await waitForSupabaseAuthSuccess(page,()=>page.locator('.login-card').evaluate(form=>form.requestSubmit()),{role:role.key,timeoutMs:30000,maxAttempts:5});
  if(!response||response.status()!==200)throw new Error(role.key+' Supabase Auth did not return HTTP 200.');
  const auth=await response.json();
  if(!auth?.user?.id||String(auth.user.email||'').toLowerCase()!==role.email.toLowerCase())throw new Error(role.key+' authenticated identity mismatch.');
  await page.waitForURL(url=>url.pathname===role.route||url.pathname.startsWith(role.route+'/'),{timeout:60000});
  return {userId:auth.user.id,mode:'authenticated_supabase'};
 }
 const label=role.key==='student'?'الطالب':role.key==='teacher'?'المعلم':'الأدمن';
 await page.locator('.demo-access button').filter({hasText:label}).first().click();
 await page.waitForURL(url=>url.pathname===role.route||url.pathname.startsWith(role.route+'/'),{timeout:60000});
 return {userId:null,mode:'demo_ui_only_BLOCKED_OWNER'};
}

async function ready(page){
 await page.locator('.app-shell').waitFor({state:'visible',timeout:20000});
 await page.locator('.app-main').waitFor({state:'visible',timeout:20000});
 await page.waitForFunction(()=>{
  const link=document.getElementById('internal-nusuk-theme');
  const settled=node=>!node||getComputedStyle(node).display==='none'||getComputedStyle(node).visibility==='hidden'||getComputedStyle(node).opacity==='0';
  return Boolean(link&&link.media==='all'&&link.sheet)&&settled(document.querySelector('.academy-loader'))&&settled(document.querySelector('.workspace-state'));
 },null,{timeout:60000});
}

async function navigate(page,role){
 const target=role.route+'/learning';
 await page.evaluate(path=>{
  window.history.pushState({},'',path);
  window.dispatchEvent(new PopStateEvent('popstate',{state:null}));
 },target);
 await page.waitForFunction(path=>window.location.pathname===path,target,{timeout:10000});
 await page.getByRole('heading',{name:/المسابقات والصوتيات والواجبات والتقارير|Contests, recitations, assignments & reports/}).waitFor({state:'visible',timeout:20000});
 await page.locator('.learning-module-card').nth(3).waitFor({state:'visible',timeout:20000});
 await page.waitForFunction(()=>![...document.querySelectorAll('[role="status"]')].some(node=>/جارٍ تحميل البيانات|Loading data/i.test(node.innerText||'')),null,{timeout:60000});
}

async function exerciseDisclosures(page,role,viewport){
 const buttons=page.locator('.learning-module-card > button[aria-expanded]');
 const count=await buttons.count();
 if(count<4)throw new Error(role.key+' expected at least four existing learning section disclosures; found '+count);
 const records=[];
 for(let index=0;index<count;index++){
  const button=buttons.nth(index);
  const title=(await button.innerText()).trim();
  const initial=await button.getAttribute('aria-expanded');
  if(initial!=='true'&&initial!=='false')throw new Error(role.key+' learning disclosure lacks aria-expanded: '+title);
  await button.click();
  const toggled=await button.getAttribute('aria-expanded');
  if(toggled===(initial))throw new Error(role.key+' disclosure did not toggle: '+title);
  const childContent=button.locator('xpath=following-sibling::*[1]');
  if(toggled==='true'&&await childContent.count()===0)throw new Error(role.key+' disclosure expanded without a content region: '+title);
  await button.click();
  const restored=await button.getAttribute('aria-expanded');
  if(restored!==initial)throw new Error(role.key+' disclosure did not restore its initial state: '+title);
  records.push({title,initialExpanded:initial==='true',toggledExpanded:toggled==='true',restored:restored==='true'});
 }
 return {count,records};
}

async function inspectRoute(page,role,viewport,auth,deployment){
 const runtimeErrors=[];
 const mutatingDataRequests=[];
 const readOnlyPostgrestRequests=[];
 page.on('pageerror',error=>runtimeErrors.push(error.message));
 page.on('request',request=>{
  const method=request.method().toUpperCase();
  let pathname='';
  try{pathname=new URL(request.url()).pathname}catch{return}
  const allowed=method==='POST'&&readOnlyRpcPaths.has(pathname);
  if(allowed)readOnlyPostgrestRequests.push({method,path:pathname});
  else if(pathname.startsWith('/rest/v1/')&&!['GET','HEAD','OPTIONS'].includes(method))mutatingDataRequests.push({method,path:pathname});
 });
 const loginIdentity=await login(page,role);
 await ready(page);
 await navigate(page,role);
 const heading=await page.getByRole('heading',{name:/المسابقات والصوتيات والواجبات والتقارير|Contests, recitations, assignments & reports/}).innerText();
 const disclosureEvidence=await exerciseDisclosures(page,role,viewport);
 const stateInventory=await page.evaluate(()=>{
  const visible=node=>{const r=node.getBoundingClientRect(),s=getComputedStyle(node);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity||1)>.01};
  const text=(document.querySelector('.app-main')?.innerText||'').trim();
  const alerts=[...document.querySelectorAll('[role="alert"],.form-error,.error-message')].filter(visible).map(node=>(node.innerText||'').trim()).filter(Boolean);
  const statuses=[...document.querySelectorAll('[role="status"]')].filter(visible).map(node=>(node.innerText||'').trim()).filter(Boolean);
  const emptyMessages=[...document.querySelectorAll('.app-main p,.app-main small,.app-main span')].filter(visible).map(node=>(node.innerText||'').trim()).filter(value=>/لا توجد|لم توجد|لم .* بعد|No .* yet|No .* available|No .* in this list/i.test(value)).slice(0,30);
  return {textLength:text.length,sectionCount:document.querySelectorAll('.learning-module-card').length,loadingVisible:/جارٍ تحميل البيانات|Loading data/i.test(text),alerts,statuses,emptyMessages};
 });
 if(stateInventory.textLength<120||stateInventory.sectionCount<4)throw new Error(role.key+' focused learning route content is incomplete: '+JSON.stringify(stateInventory));
 const root=await page.evaluate(()=>document.scrollingElement||document.documentElement);
 let geometry=null;
 if(viewport.width===390){
  const widths=await page.evaluate(()=>({document:document.documentElement.scrollWidth,body:document.body.scrollWidth,viewport:innerWidth}));
  if(widths.document>viewport.width||widths.body>viewport.width)throw new Error(role.key+' learning route has horizontal overflow: '+JSON.stringify(widths));
  await page.evaluate(()=>{const root=document.scrollingElement||document.documentElement;root.scrollTo({top:root.scrollHeight,behavior:'instant'})});
  await page.waitForTimeout(200);
  geometry=await page.evaluate(()=>{
   const root=document.scrollingElement||document.documentElement,main=document.querySelector('.app-main'),nav=document.querySelector('.mobile-bottom-nav'),navRect=nav?.getBoundingClientRect();
   const visible=element=>{const rect=element.getBoundingClientRect(),style=getComputedStyle(element);return rect.width>0&&rect.height>0&&style.display!=='none'&&style.visibility!=='hidden'&&Number(style.opacity||1)>.01&&!['fixed','sticky','absolute'].includes(style.position)&&!element.closest('.mobile-bottom-nav')};
   const leaf=main?[...main.querySelectorAll('*')].filter(element=>element.childElementCount===0&&(element.innerText||element.textContent||'').trim().length>0&&visible(element)).map(element=>{const rect=element.getBoundingClientRect();return {tag:element.tagName.toLowerCase(),className:typeof element.className==='string'?element.className.slice(0,100):'',text:(element.innerText||element.textContent||'').trim().slice(0,80),top:rect.top,bottom:rect.bottom}}).filter(item=>item.bottom>0).sort((a,b)=>b.bottom-a.bottom)[0]:null;
   const maxScrollY=Math.max(0,root.scrollHeight-innerHeight);
   return {viewport:{width:innerWidth,height:innerHeight},document:{width:root.scrollWidth,height:root.scrollHeight},scrollY:scrollY,maxScrollY,atDocumentEnd:Math.abs(scrollY-maxScrollY)<=2,bottomNav:navRect?{visible:navRect.width>0&&navRect.height>0,top:navRect.top,bottom:navRect.bottom,position:getComputedStyle(nav).position}:null,lastInFlowContent:leaf,clearancePx:navRect&&leaf?Number((navRect.top-leaf.bottom).toFixed(2)):null};
  });
  if(!geometry.atDocumentEnd||!geometry.bottomNav?.visible||geometry.bottomNav.position!=='fixed'||!geometry.lastInFlowContent||geometry.clearancePx<0)throw new Error(role.key+' learning route terminal content is not fully reachable above the bottom nav: '+JSON.stringify(geometry));
 }else{
  geometry=await page.evaluate(()=>({viewportWidth:innerWidth,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,main:(()=>{const r=document.querySelector('.app-main')?.getBoundingClientRect();return r?{left:r.left,right:r.right,width:r.width}:null})()}));
  if(geometry.documentWidth>viewport.width||geometry.bodyWidth>viewport.width||!geometry.main||geometry.main.left< -1||geometry.main.right>viewport.width+1)throw new Error(role.key+' learning route desktop geometry failed: '+JSON.stringify(geometry));
 }
 const rawError=stateInventory.alerts.some(value=>/supabase|postgres|stack trace|exception|internal server error|SQLSTATE/i.test(value));
 if(rawError)throw new Error(role.key+' learning route exposed raw technical error text: '+JSON.stringify(stateInventory.alerts));
 if(mutatingDataRequests.length)throw new Error(role.key+' learning route attempted PostgREST mutations: '+JSON.stringify(mutatingDataRequests));
 if(runtimeErrors.length)throw new Error(role.key+' learning route runtime errors: '+JSON.stringify(runtimeErrors));
 const filename=role.key+'-'+viewport.name+'.png';
 await page.screenshot({path:path.join(output,filename),fullPage:viewport.width>390});
 const result={role:role.key,userId:loginIdentity.userId,route:role.route+'/learning',origin,viewport,authentication:loginIdentity.mode,classification:visualDemoOnly?'candidate-preview-ui-only':'live-production-read-only',deployment,heading,stateInventory,disclosureEvidence,geometry,screenshot:filename,mutatingDataRequests,readOnlyPostgrestRequests,runtimeErrors};
 fs.writeFileSync(path.join(output,role.key+'-'+viewport.name+'.json'),JSON.stringify(result,null,2)+'\n');
 return result;
}

const browser=await chromium.launch({headless:true});
const results=[];
const failures=[];
try{
 const deployment=await verifyDeployment();
 for(const viewport of [{name:'mobile-390',width:390,height:844},{name:'desktop-1440',width:1440,height:1000}]){
  for(const role of roles){
   const context=await browser.newContext({viewport:{width:viewport.width,height:viewport.height},deviceScaleFactor:1});
   const page=await context.newPage();
   page.setDefaultTimeout(15000);
   try{results.push(await inspectRoute(page,role,viewport,null,deployment));console.log('PASS WIRD-14 learning route '+role.key+' '+viewport.name)}
   catch(error){failures.push({role:role.key,viewport:viewport.name,error:String(error?.stack||error)});console.error('FAIL WIRD-14 learning route '+role.key+' '+viewport.name+': '+error.message)}
   finally{await context.close()}
  }
 }
 const summary={status:failures.length===0&&results.length===6?'passed':'failed',scope:visualDemoOnly?'candidate_preview_ui_only':'authenticated_read_only_learning_routes',authenticatedRoleSessions:visualDemoOnly?'BLOCKED-OWNER':'authenticated_supabase',origin,deployment,roles:roles.map(role=>role.key),viewports:[{width:390,height:844},{width:1440,height:1000}],captures:results.length,results,failures,readOnlyPostgrestRequests:results.flatMap(result=>result.readOnlyPostgrestRequests.map(item=>({role:result.role,viewport:result.viewport.name,...item}))),productionWrites:0,productionDeletes:0,classification:visualDemoOnly?'candidate-preview-ui-only':'live-production-read-only'};
 fs.writeFileSync(path.join(output,'summary.json'),JSON.stringify(summary,null,2)+'\n');
 if(summary.status!=='passed')throw new Error('WIRD-14 live learning route audit failed: '+JSON.stringify(failures));
 console.log('PASS WIRD-14 learning route layout at 390px and 1440px; auth='+(visualDemoOnly?'BLOCKED-OWNER preview fixture':'authenticated read-only')+'; productionWrites=0.');
}catch(error){
 if(!fs.existsSync(path.join(output,'summary.json')))fs.writeFileSync(path.join(output,'summary.json'),JSON.stringify({status:'failed',origin,results,failures,error:String(error?.stack||error),productionWrites:0,productionDeletes:0},null,2)+'\n');
 throw error;
}finally{await browser.close()}
