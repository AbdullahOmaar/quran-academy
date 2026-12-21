import { waitForSupabaseAuthSuccess } from './live-auth-retry.mjs';
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const origin=process.env.VISUAL_BASE_URL||'http://127.0.0.1:4173';
const out=path.resolve('artifacts/role-bottom-sheet-matrix');
fs.mkdirSync(out,{recursive:true});
const visualDemoOnly=process.env.VISUAL_DEMO_ONLY==='true';
const roles=[
 {key:'student',label:'الطالب',routes:['/student?tab=profile','/student?tab=calendar','/student?tab=payments','/student/learning']},
 {key:'teacher',label:'المعلم',routes:['/teacher?tab=profile','/teacher?tab=calendar','/teacher?tab=student-evaluations','/teacher?tab=reviews','/teacher/learning']},
 {key:'admin',label:'الأدمن',routes:['/admin?tab=people','/admin?tab=groups','/admin?tab=calendar','/admin?tab=sessions','/admin?tab=postponements','/admin?tab=notifications','/admin?tab=plans','/admin?tab=payments','/admin?tab=certificates','/admin/learning']}
];
const viewports=[{name:'mobile-390',width:390,height:844},{name:'desktop-1440',width:1440,height:1000}];
const browser=await chromium.launch({headless:true});
const evidence=[],runtimeErrors=[],authenticationModes={};
async function ready(page){
 await page.locator('.app-topbar .top-actions').waitFor({state:'visible',timeout:12000});
 await page.waitForFunction(()=>{const l=document.querySelector('.academy-loader');return !l||getComputedStyle(l).visibility==='hidden'||getComputedStyle(l).opacity==='0'},null,{timeout:12000});
}
async function navigateWithinAuthenticatedApp(page,target){
 const url=new URL(target,origin);
 const path=url.pathname+url.search+url.hash;
 await page.evaluate(nextPath=>{
  window.history.pushState({},'',nextPath);
  window.dispatchEvent(new PopStateEvent('popstate',{state:null}));
 },path);
 await page.waitForFunction(nextPath=>window.location.pathname+window.location.search+window.location.hash===nextPath,path,{timeout:5000});
 await ready(page);
}
async function login(page,role){
 const email=process.env[`LIVE_DEMO_${role.key.toUpperCase()}_EMAIL`]?.trim();
 const password=process.env[`LIVE_DEMO_${role.key.toUpperCase()}_PASSWORD`];
 await page.goto(origin+'/login',{waitUntil:'domcontentloaded'});
 if(!visualDemoOnly&&email&&password){
  await page.locator('.login-card').waitFor({state:'visible',timeout:15000});
  await page.locator('.login-card input[type="email"]').fill(email);
  await page.locator('.login-card input[type="password"]').fill(password);
  const authRequests=[],authResponses=[],failedAuthRequests=[];
  page.on('request',request=>{if(request.url().includes('/auth/v1/token')&&request.method()==='POST')authRequests.push(request.url().split('?')[0])});
  page.on('response',response=>{if(response.url().includes('/auth/v1/token'))authResponses.push({status:response.status(),url:response.url().split('?')[0]})});
  page.on('requestfailed',request=>{if(request.url().includes('/auth/v1/token'))failedAuthRequests.push(request.failure()?.errorText||'request failed')});
  const authResponse=await waitForSupabaseAuthSuccess(page,()=>page.locator('.login-card').evaluate(form=>form.requestSubmit()),{role:role.key,timeoutMs:30000,maxAttempts:3});
  if(!authResponse)throw new Error(role.key+' Supabase Auth response timed out: '+JSON.stringify({authRequests,authResponses,failedAuthRequests}));
  if(authResponse.status()!==200)throw new Error(role.key+' Supabase Auth returned HTTP '+authResponse.status()+'; credentials are not logged.');
  const auth=await authResponse.json();
  if(!auth?.user?.id||String(auth.user.email||'').toLowerCase()!==email.toLowerCase())throw new Error(role.key+' login did not return the expected authenticated user.');
  const expectedPath=role.key==='student'?'/student':role.key==='teacher'?'/teacher':'/admin';
  await page.waitForURL(url=>url.pathname===expectedPath||url.pathname.startsWith(expectedPath+'/'),{timeout:60000});
  authenticationModes[role.key]='authenticated_supabase';
 }else{
  await page.locator('.demo-access button').filter({hasText:role.label}).first().click();
  await page.waitForURL(url=>url.pathname===(role.key==='student'?'/student':role.key==='teacher'?'/teacher':'/admin'),{timeout:60000});
  authenticationModes[role.key]='BLOCKED-OWNER';
  console.log('BLOCKED-OWNER authenticated '+role.key+' session unavailable; UI-only Bottom Sheet checks continue.');
 }
 await ready(page);
}
async function logout(page){
 await page.locator('.top-avatar-button').click();
 await page.locator('#academy-drawer .drawer-logout').waitFor({state:'visible',timeout:8000});
 await page.locator('#academy-drawer .drawer-logout').click();
 await page.waitForFunction(()=>window.location.pathname==='/login',null,{timeout:15000});
 await page.locator('.login-card').waitFor({state:'visible',timeout:10000});
}
for(const viewport of viewports){
 const context=await browser.newContext({viewport:{width:viewport.width,height:viewport.height},deviceScaleFactor:1});
 const page=await context.newPage();page.setDefaultTimeout(9000);page.setDefaultNavigationTimeout(12000);
 page.on('pageerror',e=>runtimeErrors.push({viewport:viewport.name,message:e.message}));
 for(const role of roles){
  await login(page,role);
  for(const route of role.routes){
   await navigateWithinAuthenticatedApp(page,route);
   const candidates=await page.locator('details.form-disclosure').evaluateAll(nodes=>nodes.map((node,index)=>{
    const form=node.querySelector(':scope > form,:scope > .panel form');
    const summary=node.querySelector(':scope > summary');
    const visible=Boolean(summary&&summary.getBoundingClientRect().width&&getComputedStyle(summary).visibility==='visible');
    return form&&visible?{index,title:summary.textContent?.trim()||'Form'}:null;
   }).filter(Boolean));
   for(const candidate of candidates){
    // Resolve each disclosure by its visible summary text. The live app can rerender
    // disclosure nodes after a form closes, so a previously captured NodeList index
    // may point at a different form on the next iteration.
    const sheet=page.locator('details.form-disclosure').filter({has:page.locator('summary').getByText(candidate.title,{exact:true})}).first();
    await sheet.waitFor({state:'attached',timeout:5000});
    const sheetHandle=await sheet.elementHandle();
    const summary=sheet.locator(':scope > summary');
    if(!(await sheet.evaluate(el=>el.open)))await summary.click();
    await page.waitForFunction(el=>Boolean(el?.isConnected&&el.open&&el.dataset.os223Presentation),sheetHandle,{timeout:15000}).catch(async error=>{const state=await sheet.evaluate(el=>({open:el.open,presentation:el.dataset.os223Presentation,html:el.outerHTML.slice(0,1800),url:location.href}));throw new Error('Bottom Sheet presentation policy did not settle within 15s for '+role.key+' '+route+' '+candidate.title+': '+JSON.stringify(state)+'; '+error.message)});
    // Measure the settled sheet, not the independent parent/child rise animations mid-flight.
    await page.waitForFunction(el=>Boolean(el?.isConnected&&el.getAnimations({subtree:true}).every(animation=>animation.playState!=='running')),sheetHandle,{timeout:12000});
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const metrics=await sheet.evaluate(el=>{
     const form=el.querySelector(':scope > form,:scope > .panel form');
     const surface=form?.parentElement?.classList.contains('panel')?form.parentElement:form;
     const sr=el.querySelector(':scope > summary')?.getBoundingClientRect();
     const fr=form?.getBoundingClientRect(),rr=el.getBoundingClientRect(),ur=surface?.getBoundingClientRect();
     const nav=document.querySelector('.mobile-bottom-nav'),nr=nav?.getBoundingClientRect();
     const cs=surface?getComputedStyle(surface):null,controls=form?.querySelectorAll('input:not([type="hidden"]),select,textarea,button[type="submit"]').length||0;
     return {presentation:el.dataset.os223Presentation,expectedPresentation:form?.dataset.os223ForceSheet==='true'?'sheet':controls>=7?'page':'sheet',controls,
      overlay:{left:rr.left,right:rr.right,top:rr.top,bottom:rr.bottom,width:rr.width,height:rr.height},
      summary:sr?{top:sr.top,bottom:sr.bottom,height:sr.height}:null,
      form:fr?{left:fr.left,right:fr.right,top:fr.top,bottom:fr.bottom,width:fr.width,height:fr.height}:null,
      scrollSurface:ur?{left:ur.left,right:ur.right,top:ur.top,bottom:ur.bottom,width:ur.width,height:ur.height,scrollHeight:surface.scrollHeight,clientHeight:surface.clientHeight,overflowY:cs.overflowY,maxHeight:cs.maxHeight}:null,
      nav:nr?{visible:getComputedStyle(nav).display!=='none'&&getComputedStyle(nav).visibility!=='hidden',top:nr.top,bottom:nr.bottom}:null,
      routeTransform:getComputedStyle(el.closest('.route-transition')||document.body).transform,viewport:{width:innerWidth,height:innerHeight}};
    });
    if(metrics.presentation!==metrics.expectedPresentation)throw new Error(role.key+' '+route+' '+candidate.title+' presentation mismatch: '+JSON.stringify(metrics));
    if(metrics.presentation==='sheet'){
     if(!metrics.scrollSurface||!['auto','scroll'].includes(metrics.scrollSurface.overflowY))throw new Error(role.key+' '+route+' '+candidate.title+' is not internally scrollable: '+JSON.stringify(metrics));
     if(viewport.width===390){
      const navClearance=metrics.nav.top-metrics.scrollSurface.bottom; if(!metrics.nav?.visible||metrics.nav.bottom>viewport.height+1||navClearance<2)throw new Error(role.key+' '+route+' '+candidate.title+' must preserve at least 2px above persistent bottom navigation: '+JSON.stringify({...metrics,navClearance}));
     }else if(metrics.scrollSurface.width>682||metrics.scrollSurface.left<0||metrics.scrollSurface.right>viewport.width+1||metrics.scrollSurface.bottom>viewport.height+1){
      throw new Error(role.key+' '+route+' '+candidate.title+' desktop sheet is outside its bounded viewport: '+JSON.stringify(metrics));
     }
    }else{
     if(viewport.width===390&&metrics.nav?.visible)throw new Error(role.key+' '+route+' '+candidate.title+' crowded page must replace the bottom navigation instead of overlaying it: '+JSON.stringify(metrics));
     if(!metrics.form||metrics.form.left<0||metrics.form.right>viewport.width+1||metrics.form.bottom>viewport.height+1)throw new Error(role.key+' '+route+' '+candidate.title+' full-page editor escapes viewport: '+JSON.stringify(metrics));
    }
    const filename=role.key+'-'+viewport.name+'-'+String(evidence.length).padStart(3,'0')+'.png';
    await page.screenshot({path:path.join(out,filename),fullPage:false});
    evidence.push({role:role.key,route,title:candidate.title,viewport:viewport.name,screenshot:filename,...metrics});
    await summary.click();
    await page.waitForFunction(el=>Boolean(el?.isConnected&&!el.open),sheetHandle,{timeout:4000});
   }
  }
  if(role.key==='teacher'){
    await navigateWithinAuthenticatedApp(page,'/teacher?tab=student-evaluations');
    await page.getByRole('button',{name:/تقييم|Assess/}).click();
    const editor=page.locator('details.form-disclosure[data-os223-presentation="sheet"]').filter({has:page.locator('summary').getByText(/تقييم|Assess/)}).first();
    await editor.waitFor({state:'visible',timeout:6000});
    const editorHandle=await editor.elementHandle();
    await page.waitForFunction(el=>Boolean(el?.isConnected&&el.getAnimations({subtree:true}).every(animation=>animation.playState!=='running')),editorHandle,{timeout:12000});
    const metrics=await editor.evaluate(el=>{
     const form=el.querySelector('form'),surface=form?.parentElement?.classList.contains('panel')?form.parentElement:form;
     const nav=document.querySelector('.mobile-bottom-nav'),nr=nav?.getBoundingClientRect(),sr=surface?.getBoundingClientRect(),rr=el.getBoundingClientRect();
     return {presentation:el.dataset.os223Presentation,explicit:form?.dataset.os223ForceSheet==='true',
      overlay:{top:rr.top,bottom:rr.bottom,width:rr.width,height:rr.height},
      surface:sr?{top:sr.top,bottom:sr.bottom,width:sr.width,height:sr.height,scrollHeight:surface.scrollHeight,clientHeight:surface.clientHeight,overflowY:getComputedStyle(surface).overflowY}:null,
      nav:{visible:Boolean(nav&&getComputedStyle(nav).display!=='none'&&getComputedStyle(nav).visibility!=='hidden'),top:nr?.top,bottom:nr?.bottom},
      viewport:{width:innerWidth,height:innerHeight}};
    });
    if(metrics.presentation!=='sheet'||!metrics.explicit||!metrics.surface||!['auto','scroll'].includes(metrics.surface.overflowY))throw new Error('teacher assessment must remain an explicitly requested internally scrollable Bottom Sheet: '+JSON.stringify(metrics));
    if(viewport.width===390){const clearance=metrics.nav.top-metrics.surface.bottom;if(!metrics.nav.visible||metrics.nav.bottom>viewport.height+1||clearance<2)throw new Error('teacher assessment sheet must clear and preserve the persistent navigation: '+JSON.stringify({...metrics,clearance}));}
    const filename='teacher-assessment-sheet-'+viewport.name+'.png';
    await page.screenshot({path:path.join(out,filename),fullPage:false});
    evidence.push({role:'teacher',route:'/teacher?tab=student-evaluations',title:'Teacher assessment Bottom Sheet',viewport:viewport.name,screenshot:filename,...metrics});
    await editor.locator(':scope > summary').click();
   }
   await logout(page);
 }
 await context.close();
}
await browser.close();
if(runtimeErrors.length)throw new Error('Bottom Sheet role matrix runtime errors: '+JSON.stringify(runtimeErrors));
const authBlocked=Object.values(authenticationModes).some(mode=>mode==='BLOCKED-OWNER');
const summary={status:'passed',authentication:authBlocked?'BLOCKED-OWNER':'authenticated_supabase',authenticationModes,origin,roles:roles.map(r=>r.key),viewports,evidenceCount:evidence.length,evidence,runtimeErrors,
 constraints:{mobileNavigation:'must remain visible below every sheet; only crowded full-page forms may replace it',desktop:'sheet width is bounded and content scrolls internally',prices:'not changed; remain admin-managed'}};
fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(summary,null,2)+'\n');
console.log((authBlocked?'UI PASS / AUTH BLOCKED-OWNER':'PASS authenticated role Bottom Sheet matrix'),JSON.stringify({evidenceCount:evidence.length,authenticationModes,runtimeErrors:0,viewports:viewports.map(v=>v.name)}));
