import { waitForSupabaseAuthSuccess } from './live-auth-retry.mjs';
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { clickSpaAndWaitForURL } from './live-spa-navigation.mjs';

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
  const authResponse=await waitForSupabaseAuthSuccess(page,()=>page.locator('.login-card').evaluate(form=>form.requestSubmit()),{role:role.key,timeoutMs:30000,maxAttempts:5});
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
 const avatar=page.locator('.top-avatar-button');
 // Role-route content can leave a nested scroll container offset even when window and
 // the known app roots report zero. Reset every ancestor scroll root of the sticky app bar.
 await page.evaluate(()=>{
  window.scrollTo({top:0,left:0,behavior:'instant'});
  const topbar=document.querySelector('.app-topbar');
  let ancestor=topbar?.parentElement;
  while(ancestor){
   if(ancestor.scrollTop!==0)ancestor.scrollTop=0;
   if(ancestor.scrollLeft!==0)ancestor.scrollLeft=0;
   ancestor=ancestor.parentElement;
  }
  for(const selector of ['.app-main','.dashboard-content','.route-transition']){
   const node=document.querySelector(selector);
   if(node){node.scrollTop=0;node.scrollLeft=0;}
  }
 });
 await page.locator('.app-topbar').scrollIntoViewIfNeeded();
 await avatar.scrollIntoViewIfNeeded();
 const bounds=await avatar.boundingBox();
 const viewport=await page.evaluate(()=>({width:window.innerWidth,height:window.innerHeight}));
 if(!bounds||bounds.x<0||bounds.y<0||bounds.x+bounds.width>viewport.width||bounds.y+bounds.height>viewport.height){
  const geometry=await page.evaluate(()=>{
   const el=document.querySelector('.top-avatar-button'),r=el?.getBoundingClientRect();
   const ancestors=[];let parent=el?.parentElement;while(parent){const style=getComputedStyle(parent),rect=parent.getBoundingClientRect();ancestors.push({tag:parent.tagName,id:parent.id,className:String(parent.className||'').slice(0,100),scrollTop:parent.scrollTop,scrollLeft:parent.scrollLeft,overflowY:style.overflowY,position:style.position,transform:style.transform,top:rect.top,bottom:rect.bottom,height:rect.height,display:style.display,alignItems:style.alignItems});parent=parent.parentElement;}
   const actions=document.querySelector('.app-topbar .top-actions'),actionStyle=actions?getComputedStyle(actions):null;
   const children=actions?[...actions.children].map(child=>{const style=getComputedStyle(child),rect=child.getBoundingClientRect();return {tag:child.tagName,className:String(child.className||'').slice(0,100),top:rect.top,bottom:rect.bottom,width:rect.width,height:rect.height,display:style.display,position:style.position,overflow:style.overflow,margin:style.margin,minHeight:style.minHeight,heightStyle:style.height,alignSelf:style.alignSelf};}):[];
   return {scrollX,scrollY,viewport:{width:window.innerWidth,height:window.innerHeight},avatar:r?{x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height}:null,appMain:document.querySelector('.app-main')?.scrollTop,dashboard:document.querySelector('.dashboard-content')?.scrollTop,actions:actions&&actionStyle?{top:actions.getBoundingClientRect().top,bottom:actions.getBoundingClientRect().bottom,height:actions.getBoundingClientRect().height,alignItems:actionStyle.alignItems,flexDirection:actionStyle.flexDirection,display:actionStyle.display,children}:null,ancestors};
  });
  throw new Error('Topbar avatar remains outside the viewport after resetting app scroll roots: '+JSON.stringify(geometry));
 }
 await avatar.click();
 await clickSpaAndWaitForURL(page, page.locator('#academy-drawer .drawer-logout'), '/login', { timeout: 15000 });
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
   if(route.endsWith('/learning')){
    await page.locator('.learning-module-card').first().waitFor({state:'visible',timeout:15000});
    await page.waitForFunction(()=>!document.querySelector('.learning-state-loading'),null,{timeout:20000});
    const learningCards=page.locator('.learning-module-card');
    for(let index=0;index<await learningCards.count();index++){
     const collapsed=learningCards.nth(index).locator(':scope > button[aria-expanded="false"]');
     if(await collapsed.count())await collapsed.click();
    }
    await page.waitForFunction(()=>[...document.querySelectorAll('.learning-module-card')].every(card=>card.querySelector(':scope > button')?.getAttribute('aria-expanded')==='true'),null,{timeout:5000});
   }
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
      const priorSurfaceScrollTop=surface?.scrollTop??0;
      if(surface)surface.scrollTop=surface.scrollHeight;
      const navRectAtScroll=(()=>{const rect=nav?.getBoundingClientRect();return rect?{top:rect.top,bottom:rect.bottom}:null;})();
      const navPointInfo=(()=>{if(!nav||!nr)return null;const x=Math.min(innerWidth-1,Math.max(0,nr.left+nr.width/2)),y=Math.min(innerHeight-1,Math.max(0,nr.top+Math.min(12,nr.height/2)));const hit=document.elementFromPoint(x,y);return {x,y,hitTag:hit?.tagName||null,hitClass:String(hit?.className||'').slice(0,120),insideNav:Boolean(hit&&nav.contains(hit))};})();
      if(surface)surface.scrollTop=priorSurfaceScrollTop;
     const cs=surface?getComputedStyle(surface):null,controls=form?.querySelectorAll('input:not([type="hidden"]),select,textarea,button[type="submit"]').length||0;
     return {presentation:el.dataset.os223Presentation,expectedPresentation:form?.dataset.os223ForceSheet==='true'?'sheet':controls>=7?'page':'sheet',controls,
      overlay:{left:rr.left,right:rr.right,top:rr.top,bottom:rr.bottom,width:rr.width,height:rr.height},
      summary:sr?{top:sr.top,bottom:sr.bottom,height:sr.height}:null,
      form:fr?{left:fr.left,right:fr.right,top:fr.top,bottom:fr.bottom,width:fr.width,height:fr.height}:null,
      sheetPanel:sr&&ur?{top:sr.top,bottom:ur.bottom,height:ur.bottom-sr.top,maxAllowedHeight:innerHeight*0.8}:null,
      scrollSurface:ur?{left:ur.left,right:ur.right,top:ur.top,bottom:ur.bottom,width:ur.width,height:ur.height,scrollHeight:surface.scrollHeight,clientHeight:surface.clientHeight,overflowY:cs.overflowY,maxHeight:cs.maxHeight}:null,
      nav:nr?{visible:getComputedStyle(nav).display!=='none'&&getComputedStyle(nav).visibility!=='hidden',top:nr.top,bottom:nr.bottom}:null,
       navRectAtScroll,navPointInfo,
      routeTransform:getComputedStyle(el.closest('.route-transition')||document.body).transform,viewport:{width:innerWidth,height:innerHeight}};
    });
    if(metrics.presentation!==metrics.expectedPresentation)throw new Error(role.key+' '+route+' '+candidate.title+' presentation mismatch: '+JSON.stringify(metrics));
    if(metrics.presentation==='sheet'){
      if(viewport.width===390&&(!metrics.sheetPanel||metrics.sheetPanel.height>metrics.sheetPanel.maxAllowedHeight))throw new Error(role.key+' '+route+' '+candidate.title+' Bottom Sheet content exceeds 80% of viewport height: '+JSON.stringify(metrics));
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
    await page.waitForFunction(title=>[...document.querySelectorAll('details.form-disclosure')].filter(el=>el.querySelector(':scope > summary')?.textContent?.trim()===title).every(el=>!el.open),candidate.title,{timeout:4000});
   }
  }
  if(role.key==='admin'){
     let plansRoot;
     if(authenticationModes.admin==='authenticated_supabase'){
      // Keep the authenticated SPA session intact. A hard page reload on the
      // PR preview redirects this account to /login, so change only the router location.
      const routeDiagnostic=async reason=>{
       const diagnostic=await page.evaluate(()=>{const root=document.querySelector('.plans-admin'),grid=root?.querySelector('.plan-grid');return {
        url:location.href,viewport:{width:innerWidth,height:innerHeight},
        route:location.pathname+location.search,rootVisible:Boolean(root&&root.getBoundingClientRect().width),
        heading:root?.querySelector('h1')?.textContent?.trim()||null,
        cardCount:grid?.querySelectorAll('.plan-card').length??0,
        gridText:grid?.innerText?.slice(0,1200)||null,
        loading:Boolean(grid&&[...grid.querySelectorAll('p')].some(p=>p.textContent?.includes('جارٍ تحميل الباقات'))),
        alerts:[...(root?.querySelectorAll('.form-error,[role="alert"]')||[])].map(node=>node.textContent?.trim()),
        mainText:document.querySelector('main')?.innerText?.slice(0,1800)||null
       }});
       const record={reason,authentication:authenticationModes.admin,...diagnostic};
       fs.writeFileSync(path.join(out,'admin-plan-route-readiness-'+viewport.name+'.json'),JSON.stringify(record,null,2)+'\n');
       await page.screenshot({path:path.join(out,'admin-plan-route-readiness-'+viewport.name+'.png'),fullPage:false});
       throw new Error('Admin plans route did not reach a verified state at '+viewport.name+': '+JSON.stringify(record));
      };
      await page.evaluate(nextPath=>{
       window.history.pushState({},'',nextPath);
       window.dispatchEvent(new PopStateEvent('popstate',{state:null}));
      },'/admin?tab=plans');
      await page.waitForFunction(()=>location.pathname==='/admin'||location.pathname==='/login',null,{timeout:10000});
      if(new URL(page.url()).pathname!=='/admin')await routeDiagnostic('authenticated SPA route redirected to login');
      await page.waitForFunction(()=>new URLSearchParams(location.search).get('tab')==='plans',null,{timeout:8000}).catch(()=>routeDiagnostic('admin plans query parameter did not settle'));
      await ready(page);
      plansRoot=page.locator('.plans-admin');
      await plansRoot.waitFor({state:'visible',timeout:20000}).catch(()=>routeDiagnostic('admin plans lazy route root did not become visible'));
      await page.waitForFunction(()=>{
       const root=document.querySelector('.plans-admin');
       if(!root)return false;
       const grid=root.querySelector('.plan-grid');
       const card=grid?.querySelector('.plan-card');
       const terminalMessage=root.querySelector('.form-error,[role="alert"],.empty-state');
       const empty=grid&&[...grid.querySelectorAll('p')].some(p=>!p.textContent?.includes('جارٍ تحميل الباقات'));
       return Boolean(card||terminalMessage||empty);
      },null,{timeout:25000}).catch(()=>routeDiagnostic('admin plans data remained loading without a card, empty state, or error'));
      const planRouteDiagnostic=await plansRoot.evaluate(root=>({cardCount:root.querySelectorAll('.plan-grid .plan-card').length,gridText:root.querySelector('.plan-grid')?.innerText?.slice(0,1000)||'',alerts:[...root.querySelectorAll('.form-error,[role="alert"]')].map(node=>node.textContent?.trim())}));
      if(planRouteDiagnostic.cardCount<1)await routeDiagnostic('admin plans reached a terminal state without an admin-managed card: '+JSON.stringify(planRouteDiagnostic));
      const routeScreenshot='admin-plans-route-'+viewport.name+'.png';
      await page.screenshot({path:path.join(out,routeScreenshot),fullPage:false});
      evidence.push({role:'admin',route:'/admin?tab=plans',title:'Admin-managed plans route',authentication:'authenticated_supabase',viewport:viewport.name,screenshot:routeScreenshot,...planRouteDiagnostic});
     }else{
      // A demo session proves presentation only; never claim it proves the edit form.
      await navigateWithinAuthenticatedApp(page,'/admin?tab=plans');
      plansRoot=page.locator('.plans-admin');
      await plansRoot.waitFor({state:'visible',timeout:15000});
     }
     if(authenticationModes.admin==='authenticated_supabase'){
      const editButton=plansRoot.locator('.plan-grid .plan-card').first().getByRole('button',{name:/تعديل الباقة|Edit plan/i});
      await editButton.waitFor({state:'visible',timeout:8000});
      await editButton.click();
      const planSheet=plansRoot.locator('details.form-disclosure[data-os223-presentation="sheet"][open]');
      await planSheet.waitFor({state:'visible',timeout:8000});
      const planSheetHandle=await planSheet.elementHandle();
      await page.waitForFunction(el=>Boolean(el?.isConnected&&el.open&&el.dataset.os223Presentation==='sheet'),planSheetHandle,{timeout:8000});
      await page.waitForFunction(el=>Boolean(el?.isConnected&&el.getAnimations({subtree:true}).every(animation=>animation.playState!=='running')),planSheetHandle,{timeout:8000});
      const metrics=await planSheet.evaluate(el=>{
       const form=el.querySelector(':scope > form.plan-editor'),fr=form?.getBoundingClientRect(),nr=document.querySelector('.mobile-bottom-nav')?.getBoundingClientRect();
       const nav=document.querySelector('.mobile-bottom-nav'),style=form?getComputedStyle(form):null;
       return {presentation:el.dataset.os223Presentation,open:el.open,position:getComputedStyle(el).position,
        form:fr?{left:fr.left,right:fr.right,bottom:fr.bottom,scrollHeight:form.scrollHeight,clientHeight:form.clientHeight,overflowY:style.overflowY}:null,
        nav:{visible:Boolean(nav&&getComputedStyle(nav).display!=='none'&&getComputedStyle(nav).visibility!=='hidden'),top:nr?.top,bottom:nr?.bottom},
        viewport:{width:innerWidth,height:innerHeight}};
      });
      if(metrics.presentation!=='sheet'||!metrics.open||metrics.position!=='fixed'||!metrics.form||
         !['auto','scroll'].includes(metrics.form.overflowY)||metrics.form.left<0||metrics.form.right>viewport.width+1)
        throw new Error('Admin plan editor must be a fixed internally scrollable Bottom Sheet: '+JSON.stringify(metrics));
      if(viewport.width===390&&(!metrics.nav.visible||metrics.form.bottom>metrics.nav.top-2))
        throw new Error('Admin plan editor Bottom Sheet must preserve the visible bottom navigation: '+JSON.stringify(metrics));
      const filename='admin-plan-editor-sheet-'+viewport.name+'.png';
      await page.screenshot({path:path.join(out,filename),fullPage:false});
      evidence.push({role:'admin',route:'/admin?tab=plans',title:'Admin plan editor Bottom Sheet',authentication:'authenticated_supabase',viewport:viewport.name,screenshot:filename,...metrics});
      const planSheetTitle=await planSheet.locator(':scope > summary').innerText();
      await planSheet.locator(':scope > summary').click();
      await page.waitForFunction(title=>[...document.querySelectorAll('details.form-disclosure')].filter(el=>el.querySelector(':scope > summary')?.textContent?.trim()===title).every(el=>!el.open),planSheetTitle,{timeout:4000});
    }else{
      const demoMetrics=await plansRoot.evaluate(root=>{
       const cards=[...root.querySelectorAll('.plan-card')];
       const comingSoon=root.querySelector('.plan-coming-soon .feature-coming-soon')?.textContent?.trim()||'';
       const editActions=[...root.querySelectorAll('button')].filter(button=>/تعديل الباقة|Edit plan/i.test(button.textContent||'')).length;
       const createActionVisible=[...root.querySelectorAll('.plans-heading button')].some(button=>{const r=button.getBoundingClientRect(),s=getComputedStyle(button);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'});
       return {cards:cards.length,comingSoon,comingSoonVisible:Boolean(comingSoon),editActions,createActionVisible};
      });
      if(demoMetrics.cards!==0||!demoMetrics.comingSoonVisible||!/(قريبًا|Coming soon)/i.test(demoMetrics.comingSoon)||demoMetrics.editActions!==0||demoMetrics.createActionVisible)
        throw new Error('Local demo fixture must show the designed Coming soon state without placeholder plan prices or edit actions: '+JSON.stringify(demoMetrics));
      const filename='admin-plan-coming-soon-'+viewport.name+'.png';
      await page.screenshot({path:path.join(out,filename),fullPage:false});
      evidence.push({role:'admin',route:'/admin?tab=plans',title:'Admin plan Coming soon state (demo fixture; no edit proof)',authentication:'BLOCKED-OWNER',demoPresentationOnly:true,viewport:viewport.name,screenshot:filename,...demoMetrics});
    }
  }
  if(role.key==='teacher'){
    await navigateWithinAuthenticatedApp(page,'/teacher?tab=student-evaluations');
    await page.getByRole('button',{name:/تقييم طالب|Assess student/}).click();
    const editor=page.locator('details.form-disclosure').filter({has:page.locator('summary').getByText(/تقييم طالب بعد الحصة|Post-class student assessment/)}).first();
    await editor.waitFor({state:'attached',timeout:6000});
    if(!(await editor.evaluate(el=>el.open)))await editor.locator(':scope > summary').click();
    const editorHandle=await editor.elementHandle();
    await page.waitForFunction(el=>Boolean(el?.isConnected&&el.open&&el.dataset.os223Presentation==='sheet'),editorHandle,{timeout:8000});
    await page.waitForFunction(el=>Boolean(el?.isConnected&&el.getAnimations({subtree:true}).every(animation=>animation.playState!=='running')),editorHandle,{timeout:8000});
    const metrics=await editor.evaluate(el=>{
     const form=el.querySelector(':scope > form'),r=el.getBoundingClientRect(),fr=form?.getBoundingClientRect(),nav=document.querySelector('.mobile-bottom-nav'),nr=nav?.getBoundingClientRect(),cs=form?getComputedStyle(form):null;
     return {presentation:el.dataset.os223Presentation,open:el.open,position:getComputedStyle(el).position,
      overlay:{top:r.top,bottom:r.bottom,width:r.width},form:fr?{left:fr.left,right:fr.right,top:fr.top,bottom:fr.bottom,width:fr.width,scrollHeight:form.scrollHeight,clientHeight:form.clientHeight,overflowY:cs.overflowY}:null,
      scrollSurface:{overflowY:cs?.overflowY||'',scrollHeight:form?.scrollHeight||0,clientHeight:form?.clientHeight||0},
      nav:{visible:Boolean(nav&&getComputedStyle(nav).display!=='none'&&getComputedStyle(nav).visibility!=='hidden'),top:nr?.top,bottom:nr?.bottom},viewport:{width:innerWidth,height:innerHeight}};
    });
    if(metrics.presentation!=='sheet'||!metrics.open||metrics.position!=='fixed'||!metrics.form||!['auto','scroll'].includes(metrics.scrollSurface.overflowY)||metrics.form.left<0||metrics.form.right>viewport.width+1)throw new Error('teacher assessment must use a fixed internally scrollable Bottom Sheet: '+JSON.stringify(metrics));
    if(viewport.width===390&&(!metrics.nav.visible||metrics.form.bottom>metrics.nav.top-2))throw new Error('teacher assessment Bottom Sheet must preserve the visible bottom navigation: '+JSON.stringify(metrics));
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
const planEditorEvidence=evidence.filter(item=>item.title==='Admin plan editor Bottom Sheet');
const planEditorProof=authenticationModes.admin==='authenticated_supabase'&&planEditorEvidence.length===viewports.length
 ? {status:'passed',viewports:planEditorEvidence.map(item=>item.viewport),saveAction:'not invoked'}
 : {status:'BLOCKED-OWNER',viewports:planEditorEvidence.map(item=>item.viewport),reason:'An authenticated admin editor session and its real editable plan cards were not available; demo presentation is not edit-sheet proof.'};
const summaryEvidence=evidence.map(item=>({...item,authentication:item.authentication||(authBlocked?'demo_ui_only_BLOCKED_OWNER':'authenticated_supabase')}));
const summary={status:authBlocked?'passed_with_owner_blockers':'passed',authentication:authBlocked?'BLOCKED-OWNER':'authenticated_supabase',authenticationModes,origin,roles:roles.map(r=>r.key),viewports,evidenceCount:summaryEvidence.length,evidence:summaryEvidence,planEditorProof,runtimeErrors,
 constraints:{mobileNavigation:'must remain visible below every sheet; only crowded full-page forms may replace it',desktop:'sheet width is bounded and content scrolls internally',prices:'not changed; remain admin-managed',planEditor:'opened read-only; save action never invoked'}};
fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(summary,null,2)+'\n');
console.log((authBlocked?'UI PASS / OWNER BLOCKED':'PASS authenticated role Bottom Sheet matrix'),JSON.stringify({evidenceCount:evidence.length,authenticationModes,planEditorProof,runtimeErrors:0,viewports:viewports.map(v=>v.name)}));
