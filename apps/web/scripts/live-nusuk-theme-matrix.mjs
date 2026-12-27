import { waitForSupabaseAuthSuccess } from './live-auth-retry.mjs';
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { clickSpaAndWaitForURL } from './live-spa-navigation.mjs';

const baselineOrigin=(process.env.LIVE_VISUAL_BASE_URL||'https://wirdacademy.pages.dev').replace(/\/$/,'');
const candidateOrigin=(process.env.VISUAL_BASE_URL||baselineOrigin).replace(/\/$/,'');
const origins=[{key:'baseline',origin:baselineOrigin},{key:'candidate',origin:candidateOrigin}].filter((item,index,array)=>array.findIndex(other=>other.origin===item.origin)===index);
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
  const loaderSettled=!loader||getComputedStyle(loader).display==='none'||getComputedStyle(loader).visibility==='hidden'||getComputedStyle(loader).opacity==='0';
  const workspaceSettled=!state||getComputedStyle(state).display==='none'||getComputedStyle(state).visibility==='hidden'||getComputedStyle(state).opacity==='0';
  return loaderSettled&&workspaceSettled;
 },null,{timeout:60000});
 try{await waitForReady()}catch(error){
  if(!/Timeout/.test(String(error?.message||error)))throw error;
  await page.waitForTimeout(1000);
  await page.evaluate(()=>window.dispatchEvent(new Event('ward-workspace-refresh')));
  await waitForReady();
 }
}
async function login(page,role,siteOrigin){
 const email=process.env[`LIVE_DEMO_${role.key.toUpperCase()}_EMAIL`]?.trim();
 const password=process.env[`LIVE_DEMO_${role.key.toUpperCase()}_PASSWORD`];
 if(!email||!password)throw new Error('BLOCKED-OWNER: authenticated Nusuk theme proof requires LIVE_DEMO_'+role.key.toUpperCase()+'_EMAIL and _PASSWORD.');
 await page.goto(siteOrigin+'/login',{waitUntil:'domcontentloaded'});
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
 }),{role:role.key,timeoutMs:30000,maxAttempts:5});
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
async function routesFor(page,role,siteOrigin){
 await page.locator('.top-avatar-button').click();
 const drawer=page.locator('#academy-drawer.sidebar.open');
 await drawer.waitFor({state:'visible',timeout:10000});
 const hrefs=await drawer.locator('.side-nav a').evaluateAll(nodes=>nodes.filter(node=>{
  const r=node.getBoundingClientRect(),s=getComputedStyle(node);
  return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility==='visible';
 }).map(node=>({href:node.href,label:(node.innerText||'').trim()})));
 await page.keyboard.press('Escape');
 await page.waitForFunction(()=>!document.querySelector('#academy-drawer.sidebar.open'));
 const seen=new Set();
 return [{href:siteOrigin+role.route,label:'Role home'},...hrefs].filter(item=>{
  const u=new URL(item.href,siteOrigin),key=u.pathname+u.search+u.hash;
  if(u.origin!==new URL(siteOrigin).origin||!(u.pathname===role.route||u.pathname.startsWith(role.route+'/'))||seen.has(key))return false;
  seen.add(key);return true;
 });
}
async function navigate(page,target,siteOrigin){
 const u=new URL(target,siteOrigin),path=u.pathname+u.search+u.hash;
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
  const topbarHasDateTime=Boolean(topbar?.querySelector('.top-date,.topbar-greeting,.topbar-username,time'));
  const raw=[...document.querySelectorAll('[role="alert"],.error-message,.login-error')].filter(visible).map(e=>(e.innerText||'').trim()).filter(Boolean);
  const measure=selector=>{const el=document.querySelector(selector);if(!el||!visible(el))return null;const s=getComputedStyle(el),r=el.getBoundingClientRect();return {width:r.width,height:r.height,left:r.left,right:r.right,top:r.top,bottom:r.bottom,padding:s.padding,paddingInlineStart:s.paddingInlineStart,paddingInlineEnd:s.paddingInlineEnd,gap:s.gap,borderRadius:s.borderRadius,borderWidth:s.borderWidth,fontSize:s.fontSize,fontWeight:s.fontWeight,color:s.color,background:s.backgroundColor};};
  const icon=selector=>{const el=document.querySelector(selector);if(!el||!visible(el))return null;const s=getComputedStyle(el),r=el.getBoundingClientRect();return {width:r.width,height:r.height,strokeWidth:s.strokeWidth,color:s.color};};
  const geometry={appBar:measure('.app-topbar'),avatar:measure('.top-avatar-button'),topActions:measure('.app-topbar .top-actions'),main:measure('.app-main'),content:measure('.dashboard-content'),overview:measure('.overview-compact'),heroCard:measure('.compact-focus'),regularCard:measure('.compact-card:not(.compact-focus)'),primaryButton:measure('.btn.primary:not(.small),.compact-join,.compact-focus .session-control-btn'),bottomNav:measure('.mobile-bottom-nav'),bottomNavItem:measure('.mobile-bottom-nav a'),bottomNavIcon:icon('.mobile-bottom-nav a svg'),appBarBell:measure('.app-topbar .notification-wrap .top-icon'),appBarTranslate:measure('.app-topbar .top-translate-toggle'),appBarBellIcon:icon('.app-topbar .notification-wrap .top-icon svg'),appBarTranslateIcon:icon('.app-topbar .top-translate-toggle svg'),heroTitle:measure('.compact-heading h1,.dash-title h1'),cardTitle:measure('.compact-card-head h2'),sectionTitle:measure('.compact-heading h2,.section-title'),bodyCopy:measure('.compact-card p,.panel p'),secondaryCopy:measure('.compact-card small,.panel small'),bottomNavLabel:measure('.mobile-bottom-nav a span'),notificationDot:measure('.app-topbar .notification-wrap .notification-dot'),paginationDot:measure('.swiper-pagination-bullet,.carousel-dot,.pagination-dot'),cardIcon:measure('.achievement-icon'),cardIconGlyph:icon('.achievement-icon svg'),sheet:measure('details.form-disclosure[open][data-os223-presentation="sheet"]'),form:measure('details.form-disclosure[open][data-os223-presentation="sheet"]>form')};
  return {theme,width,rootTheme,bodyTheme,shellBackground:shellStyle?.backgroundColor||null,geometry,
   shellColor:shellStyle?.color||null,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,
   cards,topbarBackground:topbarStyle?.backgroundColor||null,topbarHasDateTime,
   topTranslateColor:topIcon?getComputedStyle(topIcon).color:null,bellColor:bell?getComputedStyle(bell).color:null,
   selectedNavColor:activeNav?getComputedStyle(activeNav).color:null,
   selectedNavContrast:activeNav&&navStyle?ratio(getComputedStyle(activeNav).color,navStyle.backgroundColor):0,
   selectedNavLabelColor:activeNavLabel?getComputedStyle(activeNavLabel).color:null,
   selectedNavLabelContrast:activeNavLabel&&navStyle?ratio(getComputedStyle(activeNavLabel).color,navStyle.backgroundColor):0,
   navBackground:navStyle?.backgroundColor||null,navVisible:nav?visible(nav):false,alerts:raw};
 },{theme,width});
}
async function validateMetrics(metrics,theme,viewport,role,site){
 const item={site,theme,viewport:viewport.name,role:role.key,metrics};
 if(metrics.rootTheme!==theme||metrics.bodyTheme!==theme||metrics.documentWidth>viewport.width||metrics.bodyWidth>viewport.width||metrics.alerts.some(x=>/supabase|postgres|stack trace|exception|internal server error/i.test(x)))throw new Error('Theme/responsive/raw-error check failed: '+JSON.stringify(item));
 if(viewport.width===390&&!metrics.navVisible)throw new Error('Persistent bottom navigation missing in '+theme+' theme.');
 // The baseline is intentionally the pre-redesign production UI. Apply new Nusuk
 // acceptance targets to the candidate only; baseline remains the measured comparator.
 // The light candidate uses the neutral near-white surface sampled from the official Nusuk reference, not the legacy cream production baseline.
 if(site==='candidate'&&process.env.UI_UX_ONLY!=='true'){
  const expectedShell=theme==='dark'?'rgb(26, 29, 34)':'rgb(253, 253, 253)';
  if(metrics.shellBackground!==expectedShell)throw new Error('Nusuk shell surface mismatch: '+JSON.stringify({item,expectedShell}));
  if(metrics.topbarBackground!=='rgb(26, 29, 34)'||metrics.topbarHasDateTime||(viewport.width===390&&metrics.selectedNavColor&&(metrics.selectedNavContrast<4.5||metrics.selectedNavLabelContrast<4.5)))throw new Error('Nusuk app bar / selected navigation contrast mismatch: '+JSON.stringify(item));
  if(viewport.width===390&&metrics.selectedNavLabelColor&&metrics.selectedNavLabelColor!==(theme==='dark'?'rgb(208, 170, 118)':'rgb(116, 86, 47)'))throw new Error('Nusuk selected navigation label color mismatch: '+JSON.stringify(item));
  if(metrics.topTranslateColor!=='rgb(180, 146, 100)'||metrics.bellColor!=='rgb(180, 146, 100)')throw new Error('Nusuk app-bar icons must use measured gold: '+JSON.stringify(item));
  if(theme==='dark'){
   const brightCard=metrics.cards.find(card=>card.luminance!==null&&card.luminance>.18);
   if(brightCard)throw new Error('Dark workspace contains a light/white card surface: '+JSON.stringify({item,brightCard}));
   const lowContrast=metrics.cards.flatMap(card=>card.texts.filter(t=>t.contrast>0&&t.contrast<4.5).map(t=>({card:card.selector,...t})));
   if(lowContrast.length)throw new Error('Dark workspace text contrast below 4.5:1: '+JSON.stringify({item,lowContrast:lowContrast.slice(0,12)}));
  }
  if(theme==='light'){
   const darkCard=metrics.cards.find(card=>card.luminance!==null&&card.luminance<.78&&!String(card.selector).includes('app-topbar'));
   if(darkCard)throw new Error('Light workspace contains an unintended dark card: '+JSON.stringify({item,darkCard}));
   const lowContrast=metrics.cards.flatMap(card=>card.texts.filter(t=>t.contrast>0&&t.contrast<4.5).map(t=>({card:card.selector,...t})));
   if(lowContrast.length)throw new Error('Light workspace text contrast below 4.5:1: '+JSON.stringify({item,lowContrast:lowContrast.slice(0,12)}));
  }
  if(viewport.width===390){
   const g=metrics.geometry||{},bad=[];
   const check=(name,actual,min,max)=>{if(actual!==null&&actual!==undefined&&(actual<min||actual>max))bad.push({name,actual,expected:min===max?min:[min,max]});};
   const px=value=>value?Number.parseFloat(value):null;
   check('page side padding',px(g.content?.paddingInlineStart),19.5,20.5);
   check('card gap',px(g.overview?.gap),11.5,12.5);
   check('hero card radius',px(g.heroCard?.borderRadius),19.5,20.5);
   check('hero card padding',px(g.heroCard?.padding),19.5,20.5);
   check('regular card radius',px(g.regularCard?.borderRadius),15.5,16.5);
   check('regular card padding',px(g.regularCard?.padding),15.5,16.5);
   check('app bar height',px(g.appBar?.height),55.5,56.5);
   check('profile avatar width',px(g.avatar?.width),39.5,40.5);
   check('profile avatar height',px(g.avatar?.height),39.5,40.5);
   check('app bar action gap',px(g.topActions?.gap),15.5,16.5);
   check('bottom bar height',px(g.bottomNav?.height),63.5,88);
   check('bottom nav icon',px(g.bottomNavIcon?.width),23.5,24.5);
   check('bottom nav label',px(g.bottomNavLabel?.fontSize),11.5,12.5);
   check('bell touch target width',px(g.appBarBell?.width),43.5,44.5);
   check('bell touch target height',px(g.appBarBell?.height),43.5,44.5);
   check('translate touch target width',px(g.appBarTranslate?.width),43.5,44.5);
   check('translate touch target height',px(g.appBarTranslate?.height),43.5,44.5);
   check('primary button height',px(g.primaryButton?.height),44,48);
   check('primary button font size',px(g.primaryButton?.fontSize),15.5,16.5);
   check('notification dot',px(g.notificationDot?.width),7.5,8.5);
   check('card icon size',px(g.cardIcon?.width),32,36);
   check('card icon stroke',px(g.cardIconGlyph?.strokeWidth),1.4,1.6);
   check('pagination dot',px(g.paginationDot?.width),7.5,8.5);
   check('hero title font',px(g.heroTitle?.fontSize),28,32);
   check('card title font',px(g.cardTitle?.fontSize),19.5,20.5);
   check('section title font',px(g.sectionTitle?.fontSize),17.5,18.5);
   check('body copy font',px(g.bodyCopy?.fontSize),15,16);
   check('secondary copy font',px(g.secondaryCopy?.fontSize),13,14);
   if(bad.length)throw new Error('Nusuk 390px geometry/type mismatch: '+JSON.stringify({site,role:role.key,theme,route:metrics.width,bad,geometry:g}));
  }
 }
}
async function captureComparison(baselinePath,candidatePath,filename,role,theme,routeLabel){
 const baseline=fs.readFileSync(baselinePath).toString('base64'),candidate=fs.readFileSync(candidatePath).toString('base64');
 const referencePath=path.resolve('artifacts/nusuk-reference-comparison/nusuk-reference-'+theme+'-390.png');
 const reference=fs.readFileSync(referencePath).toString('base64');
 const page=await browser.newPage({viewport:{width:1210,height:900},deviceScaleFactor:1});
 await page.setContent('<!doctype html><html><head><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;padding:10px;background:#ece8df;color:#252729;font:12px Arial,sans-serif}.meta{display:flex;justify-content:space-between;gap:8px;padding:0 4px 8px;font-weight:700}.grid{display:grid;grid-template-columns:repeat(3,390px);gap:10px}.pane{background:#fff;border:1px solid #d9d2c5;border-radius:8px;padding:5px}.pane img{display:block;width:100%;height:auto}.caption{padding:4px 2px;color:#5b625b;font-size:11px}</style></head><body><div class="meta"><span>'+role+' · '+theme+' · '+routeLabel+'</span><span>390px Nusuk reference ← → production baseline ← → PR candidate</span></div><main class="grid"><section class="pane"><div class="caption">NUSUK REFERENCE — '+theme.toUpperCase()+'</div><img src="data:image/png;base64,'+reference+'" /></section><section class="pane"><div class="caption">PRODUCTION BASELINE</div><img src="data:image/png;base64,'+baseline+'" /></section><section class="pane"><div class="caption">PR CANDIDATE</div><img src="data:image/png;base64,'+candidate+'" /></section></main></body></html>',{waitUntil:'load'});
 await page.waitForFunction(()=>[...document.images].every(image=>image.complete&&image.naturalWidth>0));
 await page.screenshot({path:path.join(out,filename),fullPage:true});
 await page.close();
}
try{
 let comparisonCount=0;
 for(const viewport of viewports){
  for(const theme of themes){
   for(const role of roles){
    const sites=[];
    for(const site of origins){
     const context=await browser.newContext({viewport:{width:viewport.width,height:viewport.height},deviceScaleFactor:1});
     const page=await context.newPage();page.setDefaultTimeout(15000);
     page.on('pageerror',e=>runtimeErrors.push({site:site.key,theme,role:role.key,viewport:viewport.name,message:e.message}));
     const auth=await login(page,role,site.origin);
     if(site.key==='baseline'){
      const accountThemeKey='ward-account-v2:'+encodeURIComponent(auth.userId)+':theme';
      await page.locator('.top-avatar-button').click();
      const drawer=page.locator('#academy-drawer.sidebar.open');
      await drawer.waitFor({state:'visible',timeout:10000});
      const themeControl=drawer.locator('.theme-mode-control');
      await themeControl.waitFor({state:'attached',timeout:10000});
      const currentTheme=await themeControl.getAttribute('aria-checked');
      if(currentTheme!==(theme==='dark'?'true':'false'))await themeControl.click();
      await page.waitForFunction(({expected,key})=>document.documentElement.dataset.theme===expected&&localStorage.getItem(key)===expected,{expected:theme,key:accountThemeKey},{timeout:15000});
      if(await themeControl.getAttribute('aria-checked')!==(theme==='dark'?'true':'false'))throw new Error(role.key+' baseline account-scoped theme control did not apply '+theme+'.');
      await page.keyboard.press('Escape');
      await page.waitForFunction(()=>!document.querySelector('#academy-drawer.sidebar.open'));
     }
     if(site.key==='candidate'){
      const accountThemeKey='ward-account-v2:'+encodeURIComponent(auth.userId)+':theme';
      await page.locator('.top-avatar-button').click();
      const drawer=page.locator('#academy-drawer.sidebar.open');
      await drawer.waitFor({state:'visible',timeout:10000});
      const themeControl=drawer.locator('.theme-mode-control');
      await themeControl.waitFor({state:'attached',timeout:10000});
      const currentTheme=await themeControl.getAttribute('aria-checked');
      if(currentTheme!==(theme==='dark'?'true':'false'))await themeControl.click();
      await page.waitForFunction(({expected,key})=>document.documentElement.dataset.theme===expected&&localStorage.getItem(key)===expected,{expected:theme,key:accountThemeKey},{timeout:15000});
      if(await themeControl.getAttribute('aria-checked')!==(theme==='dark'?'true':'false'))throw new Error(role.key+' account-scoped theme control did not apply '+theme+'.');
      await page.keyboard.press('Escape');
      await page.waitForFunction(()=>!document.querySelector('#academy-drawer.sidebar.open'));
     }
     const routes=await routesFor(page,role,site.origin);
     sites.push({...site,context,page,auth,routes});
    }
    const routeMap=new Map();
    for(const site of sites)for(const route of site.routes){const u=new URL(route.href,site.origin);const key=u.pathname+u.search+u.hash;if(!routeMap.has(key))routeMap.set(key,{path:key,label:route.label});}
    const routeList=[...routeMap.values()];
    for(let index=0;index<routeList.length;index++){
     const route=routeList[index],captured={};
     for(const site of sites){
      const page=site.page;
      const matching=site.routes.find(item=>{const u=new URL(item.href,site.origin);return u.pathname+u.search+u.hash===route.path;});
      if(!matching)throw new Error('A route exists on one comparison side but is missing on '+site.key+': '+route.path);
      await navigate(page,matching.href,site.origin);
      await page.evaluate(()=>window.scrollTo(0,0));await page.waitForTimeout(100);
      const metrics=await inspect(page,theme,viewport.width);
      await validateMetrics(metrics,theme,viewport,role,site.key);
      const screenshot=site.key+'-'+role.key+'-'+theme+'-'+viewport.name+'-'+String(index).padStart(2,'0')+'.png';
      const viewportScreenshot=viewport.width===390?site.key+'-'+role.key+'-'+theme+'-'+viewport.name+'-'+String(index).padStart(2,'0')+'-viewport.png':null;
      await page.screenshot({path:path.join(out,screenshot),fullPage:true});
      if(viewportScreenshot)await page.screenshot({path:path.join(out,viewportScreenshot),fullPage:false});
      const item={site:site.key,origin:site.origin,role:role.key,theme,viewport:viewport.name,route:site.origin+route.path,label:matching.label,screenshot,viewportScreenshot,authentication:'authenticated_supabase',...metrics};
      evidence.push(item);
      fs.writeFileSync(path.join(out,screenshot.replace('.png','.json')),JSON.stringify(item,null,2)+'\n');
      captured[site.key]=viewportScreenshot||screenshot;
     }
     // The owner-approved UI/UX batch uses the separate official-store comparison
     // script. Do not fall back to the retired synthetic nusuk-reference-*-390.png
     // files here; keep capturing all authenticated candidate/baseline viewports.
     if(process.env.UI_UX_ONLY!=='true'&&viewport.width===390&&captured.baseline&&captured.candidate){
      await captureComparison(path.join(out,captured.baseline),path.join(out,captured.candidate),role.key+'-'+theme+'-390-'+String(index).padStart(2,'0')+'-side-by-side.png',role.key,theme,route.label);
      comparisonCount++;
     }
    }
    for(const site of sites){
     await site.page.locator('.top-avatar-button').click();
     await clickSpaAndWaitForURL(site.page, site.page.locator('#academy-drawer .drawer-logout'), '/login', { timeout: 15000 });
     await site.context.close();
    }
   }
  }
 }
 if(runtimeErrors.length)throw new Error('Browser runtime errors: '+JSON.stringify(runtimeErrors));
 const summary={status:'passed',mode:process.env.UI_UX_ONLY==='true'?'authenticated_capture_only_no_parity_signoff':'theme_parity_diagnostics',baselineOrigin,candidateOrigin,themes,viewports,roles:roles.map(x=>x.key),routeCount:evidence.length,comparisonCount,legacyComparisonSkipped:process.env.UI_UX_ONLY==='true',officialComparisonDelegated:process.env.UI_UX_ONLY==='true',parityStatus:process.env.UI_UX_ONLY==='true'?'not_signed_off':'diagnostic_only',evidence,runtimeErrors,authentication:'authenticated_supabase'};
 fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(summary,null,2)+'\n');
 console.log('NUSUK THEME MATRIX PASS '+JSON.stringify({routeCount:evidence.length,comparisonCount,themes,viewports,baselineOrigin,candidateOrigin}));
}catch(error){
 fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify({status:'failed',baselineOrigin,candidateOrigin,evidence,runtimeErrors,error:String(error?.stack||error)},null,2)+'\n');
 throw error;
}finally{await browser.close()}
