import { waitForSupabaseAuthSuccess } from './live-auth-retry.mjs';
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const origin=(process.env.VISUAL_BASE_URL || process.env.LIVE_VISUAL_BASE_URL||'https://wirdacademy.pages.dev').replace(/\/$/,'');
const out=path.resolve('artifacts/nusuk-theme-matrix');
fs.mkdirSync(out,{recursive:true});
const roles=['student','teacher','admin'].map(key=>({key,route:'/'+key,label:key==='student'?'الطالب':key==='teacher'?'المعلم':'الأدمن'}));
const viewports=[{name:'390',width:390,height:844},{name:'1440',width:1440,height:1000}];
const themes=['light','dark'];
const browser=await chromium.launch({headless:true});
const evidence=[],runtimeErrors=[];

async function ready(page){
 await page.locator('.app-shell').waitFor({state:'visible',timeout:20000});
 await page.locator('.app-topbar').waitFor({state:'visible',timeout:20000});
 await page.locator('.top-avatar-button').waitFor({state:'visible',timeout:10000});
 await page.waitForFunction(()=>{const link=document.getElementById('internal-nusuk-theme');return Boolean(link&&link.media==='all'&&link.sheet)},null,{timeout:15000});
 const waitForReady=()=>page.waitForFunction(()=>{
  const loader=document.querySelector('.academy-loader'),state=document.querySelector('.workspace-state');
  if(state?.classList.contains('is-error'))throw new Error('Workspace failed: '+(state.innerText||'').slice(0,200));
  return (!loader||getComputedStyle(loader).display==='none'||getComputedStyle(loader).visibility==='hidden'||getComputedStyle(loader).opacity==='0')&&!state;
 },null,{timeout:60000});
 try{await waitForReady()}catch(error){
  if(!/Timeout/.test(String(error?.message||error)))throw error;
  await page.waitForTimeout(1000);
  await page.evaluate(()=>window.dispatchEvent(new Event('ward-workspace-refresh')));
  await waitForReady();
 }
}
async function login(page,role){
 const email=process.env[`LIVE_DEMO_${role.key.toUpperCase()}_EMAIL`]?.trim();
 const password=process.env[`LIVE_DEMO_${role.key.toUpperCase()}_PASSWORD`];
 if(!email||!password)throw new Error('BLOCKED-OWNER: authenticated Nusuk theme proof requires LIVE_DEMO_'+role.key.toUpperCase()+'_EMAIL and _PASSWORD.');
 await page.goto(origin+'/login',{waitUntil:'domcontentloaded'});
 await page.locator('.login-card').waitFor({state:'visible',timeout:20000});
 await page.locator('.login-card input[type="email"]').fill(email);
 await page.locator('.login-card input[type="password"]').fill(password);
 const authRequests=[],authResponses=[],failedAuthRequests=[];
 const onRequest=request=>{if(request.url().includes('/auth/v1/token')&&request.method()==='POST')authRequests.push(request.url().split('?')[0]);};
 const onResponse=response=>{if(response.url().includes('/auth/v1/token'))authResponses.push({status:response.status(),url:response.url().split('?')[0]});};
 const onFailed=request=>{if(request.url().includes('/auth/v1/token'))failedAuthRequests.push(request.failure()?.errorText||'request failed');};
 page.on('request',onRequest);
 page.on('response',onResponse);
 page.on('requestfailed',onFailed);
 const authResponse=await waitForSupabaseAuthSuccess(page,()=>page.locator('.login-card').evaluate(card=>{
  const form=card instanceof HTMLFormElement?card:card.querySelector('form');
  if(!(form instanceof HTMLFormElement))throw new Error('Authenticated Nusuk login form was not found.');
  form.requestSubmit();
 }),{role:role.key,timeoutMs:30000,maxAttempts:3});
 page.off('request',onRequest);
 page.off('response',onResponse);
 page.off('requestfailed',onFailed);
 if(!authResponse)throw new Error(role.key+' authenticated Nusuk login received no successful Supabase Auth response: '+JSON.stringify({authRequests,authResponses,failedAuthRequests}));
 const authPayload=await authResponse.json();
 const authUser=authPayload?.user;
 if(!authUser?.id||String(authUser.email||'').toLowerCase()!==email.toLowerCase())throw new Error(role.key+' Nusuk login did not return the configured authenticated Supabase user.');
 await page.waitForURL(url=>url.pathname===role.route||url.pathname.startsWith(role.route+'/'),{timeout:60000});
 await ready(page);
 return {userId:authUser.id,mode:'authenticated_supabase'};
}
async function routesFor(page,role){
 await page.locator('.top-avatar-button').click();
 const drawer=page.locator('#academy-drawer.sidebar.open');
 await drawer.waitFor({state:'visible',timeout:10000});
 const hrefs=await drawer.locator('.side-nav a').evaluateAll(nodes=>nodes.filter(node=>{
  const r=node.getBoundingClientRect(),s=getComputedStyle(node);
  return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility==='visible';
 }).map(node=>({href:node.href,label:(node.innerText||'').trim()})));
 await page.locator('button.sidebar-scrim').click();
 await page.waitForFunction(()=>!document.querySelector('#academy-drawer.sidebar.open'));
 const seen=new Set();
 return [{href:origin+role.route,label:'Role home'},...hrefs].filter(item=>{
  const u=new URL(item.href,origin),key=u.pathname+u.search+u.hash;
  if(u.origin!==new URL(origin).origin||!(u.pathname===role.route||u.pathname.startsWith(role.route+'/'))||seen.has(key))return false;
  seen.add(key);return true;
 });
}
async function navigate(page,target){
 const u=new URL(target,origin),path=u.pathname+u.search+u.hash;
 await page.evaluate(p=>{history.pushState({},'',p);dispatchEvent(new PopStateEvent('popstate',{state:null}))},path);
 await page.waitForFunction(p=>location.pathname+location.search+location.hash===p,path,{timeout:5000});
 await ready(page);
}
async function inspect(page,theme,width){
 return page.evaluate(({theme,width})=>{
  const rgb=value=>{if(!value||value==='transparent')return null;const m=value.match(/[\d.]+/g);if(!m||m.length<3||(value.startsWith('rgba')&&Number(m[3])===0))return null;return m.slice(0,3).map(Number)};
  const lum=value=>{const c=rgb(value);if(!c)return null;const v=c.map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]};
  const ratio=(a,b)=>{const x=lum(a),y=lum(b);if(x===null||y===null)return 0;return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  const visible=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'};
  const selectors='.app-topbar,.panel,.compact-card,.compact-stats article,.overview-dashboard-card,.chat-panel,.admin-chat-list,.overview-profile-card,.person-profile-card,.student-profile-card,.stat-card,.journal-card,.request-card,.review-item';
  const cards=[...document.querySelectorAll(selectors)].filter(visible).slice(0,30).map(el=>{
   const s=getComputedStyle(el),bg=s.backgroundColor;
   const textBackground=node=>{let current=node;while(current&&current!==el.parentElement){const value=getComputedStyle(current).backgroundColor;if(value!=='transparent'&&!(value.startsWith('rgba')&&Number(value.match(/[\d.]+/g)?.[3])===0))return value;current=current.parentElement}return bg};
   const texts=[...el.querySelectorAll('h1,h2,h3,h4,b,strong,p,small,span,label,button')].filter(visible).slice(0,60).map(node=>{
    const color=getComputedStyle(node).color,background=textBackground(node);return {text:(node.textContent||'').trim().slice(0,40),color,background,contrast:ratio(color,background)};
   }).filter(x=>x.text);
   return {selector:el.className?.toString().slice(0,60)||el.tagName,background:bg,luminance:lum(bg),texts};
  });
  const shell=document.querySelector('.app-shell'),shellStyle=shell?getComputedStyle(shell):null;
  const rootTheme=document.documentElement.dataset.theme,bodyTheme=document.body.dataset.theme;
  const topIcon=document.querySelector('.app-topbar .top-translate-toggle');
  const bell=document.querySelector('.app-topbar .notification-wrap .top-icon');
  const activeNav=document.querySelector('.mobile-bottom-nav a.selected');
  const activeNavLabel=activeNav?.querySelector('span');
  const nav=document.querySelector('.mobile-bottom-nav'),navStyle=nav?getComputedStyle(nav):null;
  const topbar=document.querySelector('.app-topbar'),topbarStyle=topbar?getComputedStyle(topbar):null;
  const topbarGreeting=document.querySelector('.app-topbar .topbar-greeting');
  const topbarGreetingColor=topbarGreeting?getComputedStyle(topbarGreeting).color:null;
  const topbarUsername=document.querySelector('.app-topbar .topbar-username,.app-topbar bdi');
  const topbarUsernameColor=topbarUsername?getComputedStyle(topbarUsername).color:null;
  const raw=[...document.querySelectorAll('[role="alert"],.error-message,.login-error')].filter(visible).map(e=>(e.innerText||'').trim()).filter(Boolean);
  return {theme,width,rootTheme,bodyTheme,shellBackground:shellStyle?.backgroundColor||null,
   shellColor:shellStyle?.color||null,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,
   cards,topbarBackground:topbarStyle?.backgroundColor||null,topbarGreetingColor,topbarUsernameColor,
   topbarGreetingContrast:topbarGreetingColor&&topbarStyle?ratio(topbarGreetingColor,topbarStyle.backgroundColor):0,
   topTranslateColor:topIcon?getComputedStyle(topIcon).color:null,bellColor:bell?getComputedStyle(bell).color:null,
   selectedNavColor:activeNav?getComputedStyle(activeNav).color:null,
   selectedNavContrast:activeNav&&navStyle?ratio(getComputedStyle(activeNav).color,navStyle.backgroundColor):0,
   selectedNavLabelColor:activeNavLabel?getComputedStyle(activeNavLabel).color:null,
   selectedNavLabelContrast:activeNavLabel&&navStyle?ratio(getComputedStyle(activeNavLabel).color,navStyle.backgroundColor):0,
   navBackground:navStyle?.backgroundColor||null,navVisible:nav?visible(nav):false,alerts:raw};
 },{theme,width});
}
try{
 for(const viewport of viewports){
  for(const theme of themes){
   for(const role of roles){
    const context=await browser.newContext({viewport:{width:viewport.width,height:viewport.height},deviceScaleFactor:1});
    await context.addInitScript(value=>{try{localStorage.setItem('ward-theme-v1',value)}catch{}},theme);
    const page=await context.newPage();page.setDefaultTimeout(15000);
    page.on('pageerror',e=>runtimeErrors.push({theme,role:role.key,viewport:viewport.name,message:e.message}));
    await login(page,role);
    const routes=await routesFor(page,role);
    for(let index=0;index<routes.length;index++){
     const route=routes[index];await navigate(page,route.href);
     await page.evaluate(()=>window.scrollTo(0,0));await page.waitForTimeout(100);
     const metrics=await inspect(page,theme,viewport.width);
     const screenshot=role.key+'-'+theme+'-'+viewport.name+'-'+String(index).padStart(2,'0')+'.png';
     const viewportScreenshot=viewport.width===390?role.key+'-'+theme+'-'+viewport.name+'-'+String(index).padStart(2,'0')+'-viewport.png':null;
     await page.screenshot({path:path.join(out,screenshot),fullPage:true});
     if(viewportScreenshot)await page.screenshot({path:path.join(out,viewportScreenshot),fullPage:false});
     const item={role:role.key,theme,viewport:viewport.name,route:route.href,label:route.label,screenshot,viewportScreenshot,authentication:'authenticated_supabase',...metrics};
     evidence.push(item);
     fs.writeFileSync(path.join(out,screenshot.replace('.png','.json')),JSON.stringify(item,null,2)+'\n');
     if(metrics.rootTheme!==theme||metrics.bodyTheme!==theme||metrics.documentWidth>viewport.width||metrics.bodyWidth>viewport.width||metrics.alerts.some(x=>/supabase|postgres|stack trace|exception|internal server error/i.test(x)))throw new Error('Theme/responsive/raw-error check failed: '+JSON.stringify(item));
     if(metrics.rootTheme!==theme||metrics.bodyTheme!==theme)throw new Error('Theme toggle did not apply to document root/body: '+JSON.stringify({expected:theme,root:metrics.rootTheme,body:metrics.bodyTheme}));
     if(metrics.shellBackground!==(theme==='dark'?'rgb(26, 30, 34)':'rgb(252, 252, 252)'))throw new Error('Nusuk shell surface mismatch: '+JSON.stringify({theme,shell:metrics.shellBackground}));
     if(metrics.topbarBackground!=='rgb(26, 30, 34)'||metrics.topbarGreetingColor!=='rgb(248, 246, 240)'||metrics.topbarUsernameColor!=='rgb(248, 246, 240)'||metrics.topbarGreetingContrast<4.5||(viewport.width===390&&metrics.selectedNavColor&&(metrics.selectedNavContrast<4.5||metrics.selectedNavLabelContrast<4.5)))throw new Error('Nusuk app bar / selected navigation contrast mismatch: '+JSON.stringify({topbar:metrics.topbarBackground,greeting:metrics.topbarGreetingContrast,nav:metrics.selectedNavContrast}));
     if(viewport.width===390&&!metrics.navVisible)throw new Error('Persistent bottom navigation missing in '+theme+' theme.');
     if(viewport.width===390&&metrics.selectedNavLabelColor&&metrics.selectedNavLabelColor!==(theme==='dark'?'rgb(208, 170, 118)':'rgb(116, 86, 47)'))throw new Error('Nusuk selected navigation label color mismatch: '+JSON.stringify({theme,label:metrics.selectedNavLabelColor}));
     if(metrics.topTranslateColor!=='rgb(200, 160, 112)'||metrics.bellColor!=='rgb(200, 160, 112)')throw new Error('Nusuk app-bar icons must use measured gold: '+JSON.stringify({translate:metrics.topTranslateColor,bell:metrics.bellColor}));
     if(theme==='dark'){
      if(metrics.shellBackground!=='rgb(26, 30, 34)')throw new Error('Dark workspace page must use measured Nusuk charcoal, got '+metrics.shellBackground);
      const brightCard=metrics.cards.find(card=>card.luminance!==null&&card.luminance>.18);
      if(brightCard)throw new Error('Dark workspace contains a light/white card surface: '+JSON.stringify(brightCard));
      const lowContrast=metrics.cards.flatMap(card=>card.texts.filter(t=>t.contrast>0&&t.contrast<4.5).map(t=>({card:card.selector,...t})));
      if(lowContrast.length)throw new Error('Dark workspace text contrast below 4.5:1: '+JSON.stringify(lowContrast.slice(0,12)));
      if(metrics.topTranslateColor!=='rgb(200, 160, 112)'||metrics.bellColor!=='rgb(200, 160, 112)')throw new Error('Dark Nusuk app-bar icons must use the measured gold: '+JSON.stringify({translate:metrics.topTranslateColor,bell:metrics.bellColor}));

     }
     if(theme==='light'){
      if(metrics.shellBackground!=='rgb(252, 252, 252)')throw new Error('Light workspace page must use Nusuk white, got '+metrics.shellBackground);
      const darkCard=metrics.cards.find(card=>card.luminance!==null&&card.luminance<.88&&!String(card.selector).includes('app-topbar'));
      if(darkCard)throw new Error('Light workspace contains an unintended dark card: '+JSON.stringify(darkCard));
      const lowContrast=metrics.cards.flatMap(card=>card.texts.filter(t=>t.contrast>0&&t.contrast<4.5).map(t=>({card:card.selector,...t})));
      if(lowContrast.length)throw new Error('Light workspace text contrast below 4.5:1: '+JSON.stringify(lowContrast.slice(0,12)));
     }
    }
    await page.locator('.top-avatar-button').click();
    await page.locator('#academy-drawer .drawer-logout').click();
    await page.waitForFunction(()=>window.location.pathname==='/login',null,{timeout:15000});
    await context.close();
   }
  }
 }
 if(runtimeErrors.length)throw new Error('Browser runtime errors: '+JSON.stringify(runtimeErrors));
 const summary={status:'passed',origin,themes,viewports,roles:roles.map(x=>x.key),routeCount:evidence.length,evidence,runtimeErrors,authentication:'authenticated_supabase'};
 fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(summary,null,2)+'\n');
 console.log('NUSUK THEME MATRIX PASS '+JSON.stringify({routeCount:evidence.length,themes,viewports}));
}catch(error){
 fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify({status:'failed',origin,evidence,runtimeErrors,error:String(error?.stack||error)},null,2)+'\n');
 throw error;
}finally{await browser.close()}
