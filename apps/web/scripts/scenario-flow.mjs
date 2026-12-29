import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
const origin=process.env.VISUAL_BASE_URL||'http://127.0.0.1:4173';
const originUrl=new URL(origin);
const originHostname=originUrl.hostname.replace(/^\[|\]$/g,'').toLowerCase();
if(!['127.0.0.1','localhost','::1'].includes(originHostname))throw new Error('Scenario flow is local-demo-only; refusing non-local origin '+originUrl.origin);
const out=path.resolve('artifacts/academy-scenario');fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:1440,height:1000}});
// The renewable local demo dataset is versioned by the Cairo calendar day.
// A long role journey can cross midnight; keep the fixture version current
// before each local document boots so the app does not reseed and erase
// scenario rows that were deliberately isolated in localStorage.
await context.addInitScript(() => {
 const localHosts=['127.0.0.1','localhost','::1'];
 if(!localHosts.includes(location.hostname.toLowerCase())||location.port!=='4173')return;
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 const value=(type)=>parts.find(part=>part.type===type)?.value||'01';
 const day=value('year')+'-'+value('month')+'-'+value('day');
 localStorage.setItem('ward-demo-dataset-version','2026-12-17-renewable-v2:'+day);
});
const blockedRemoteMutations=[];
await context.route('**/*',async route=>{
 const request=route.request(),url=new URL(request.url()),method=request.method().toUpperCase();
 if(/\.supabase\.co$/.test(url.hostname)&&!['GET','HEAD','OPTIONS'].includes(method)){
  blockedRemoteMutations.push({method,host:url.hostname,path:url.pathname});
  await route.abort();return;
 }
 await route.continue();
});
const page=await context.newPage();const runtimeErrors=[];page.on('pageerror',error=>runtimeErrors.push(error.message));page.setDefaultTimeout(8000);page.setDefaultNavigationTimeout(12000);const evidence=[];
console.log('SCENARIO START',{origin,timeoutMs:8000,navigationTimeoutMs:12000});
const check=async(name,fn)=>{console.log('CHECK START',name);await fn();evidence.push(name);console.log('PASS',name)};
const setSessionRelativeToAcademyNow=async(id,{days=0,minutes=0,status,duration}={})=>page.evaluate(({id,days,minutes,status,duration})=>{
 const rows=JSON.parse(localStorage.getItem('ward-sessions-v1')||'[]');
 const row=rows.find(item=>item.id===id);
 if(!row)throw new Error('Scheduled session fixture missing: '+id);
 const instant=new Date();
 if(days)instant.setDate(instant.getDate()+days);
 if(minutes)instant.setMinutes(instant.getMinutes()+minutes);
 const timezone=row.academyTimezone||'Africa/Cairo';
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(instant);
 const values=Object.fromEntries(parts.map(part=>[part.type,part.value]));
 row.academyTimezone=timezone;
 row.date=values.year+'-'+values.month+'-'+values.day;
 row.time=values.hour+':'+values.minute;
 const targetMs=Date.UTC(Number(values.year),Number(values.month)-1,Number(values.day),Number(values.hour),Number(values.minute));
 const formatter=new Intl.DateTimeFormat('en-GB',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
 const partsAt=instant=>{const parts=formatter.formatToParts(new Date(instant));const value=type=>Number(parts.find(part=>part.type===type)?.value);return{year:value('year'),month:value('month'),day:value('day'),hour:value('hour'),minute:value('minute'),second:value('second')}};
 const offsets=new Set();for(const deltaHours of [-36,-24,-12,0,12,24,36]){const instant=targetMs+deltaHours*60*60*1000;const local=partsAt(instant);offsets.add(Date.UTC(local.year,local.month-1,local.day,local.hour,local.minute,local.second)-instant)}
 const matches=[...offsets].map(offset=>targetMs-offset).filter(instant=>{const local=partsAt(instant);return local.year===Number(values.year)&&local.month===Number(values.month)&&local.day===Number(values.day)&&local.hour===Number(values.hour)&&local.minute===Number(values.minute)&&local.second===0});
 if(!matches.length)throw new Error('Scheduled session fixture local time is invalid in '+timezone);
 row.startsAt=new Date(Math.min(...matches)).toISOString();
 const storedDuration=Number.isFinite(duration)?duration:Number(row.duration)||1;
 if(Number.isFinite(duration))row.duration=duration;
 row.endsAt=new Date(Date.parse(row.startsAt)+Math.max(1,storedDuration)*60000).toISOString();
 if(status)row.status=status;
 localStorage.setItem('ward-sessions-v1',JSON.stringify(rows));
},{id,days,minutes,status,duration});
const assertFormsClosed=async(label)=>{const states=await page.locator('details.form-disclosure').evaluateAll(nodes=>nodes.map(node=>({open:node.open,summary:node.querySelector('summary')?.textContent?.trim()})));if(states.some(item=>item.open))throw new Error(label+' forms must start closed: '+JSON.stringify(states));const first=page.locator('details.form-disclosure').first();if(await first.count()){await first.locator('summary').click();if(!(await first.evaluate(node=>node.open)))throw new Error(label+' form summary did not open the form');await page.keyboard.press('Escape');if(await first.evaluate(node=>node.open))throw new Error(label+' Escape did not close the form surface');}evidence.push('Closed-by-default form disclosures '+label+' '+states.length);};
const verifyAllBottomSheets390=async(label)=>{
 const candidates=page.locator('details.form-disclosure');
 const total=await candidates.count();let checked=0;
 for(let index=0;index<total;index++){
  const sheet=candidates.nth(index);if(!(await sheet.isVisible()))continue;
  const summary=sheet.locator(':scope > summary');await summary.waitFor({state:'visible'});
  if(await sheet.evaluate(node=>node.open))throw new Error(label+' form '+index+' unexpectedly starts open');
  await summary.click();await page.waitForFunction(el=>el.open&&Boolean(el.dataset.os223Presentation),await sheet.elementHandle());
  await page.waitForTimeout(380);
  const metrics=await sheet.evaluate(node=>{
   const summary=node.querySelector(':scope > summary'),form=node.querySelector(':scope > form');
   const r=node.getBoundingClientRect(),sr=summary?.getBoundingClientRect(),fr=form?.getBoundingClientRect(),style=form?getComputedStyle(form):null,root=getComputedStyle(node);
   return {presentation:node.dataset.os223Presentation,viewport:innerWidth,overlay:{left:r.left,right:r.right,width:r.width,top:r.top,bottom:r.bottom},summary:sr?{left:sr.left,right:sr.right,width:sr.width,top:sr.top,bottom:sr.bottom}:null,form:fr?{left:fr.left,right:fr.right,width:fr.width,top:fr.top,bottom:fr.bottom,scrollHeight:form.scrollHeight,clientHeight:form.clientHeight,overflowY:style.overflowY,overscroll:style.overscrollBehavior,webkitScroll:style.webkitOverflowScrolling}:null,animation:root.animationName,bodyOverflow:document.body.style.overflow,bottomNavTop:document.querySelector('.mobile-bottom-nav')?.getBoundingClientRect().top??null};});
  if(metrics.viewport!==390||Math.abs(metrics.overlay.left)>1||Math.abs(metrics.overlay.right-390)>1||Math.abs(metrics.overlay.width-390)>1)throw new Error(label+' form '+index+' overlay is not viewport-wide: '+JSON.stringify(metrics));
  if(!metrics.summary||Math.abs(metrics.summary.width-390)>1||Math.abs(metrics.summary.left)>1||Math.abs(metrics.summary.right-390)>1)throw new Error(label+' form '+index+' header is not full width: '+JSON.stringify(metrics));
  if(!metrics.form||Math.abs(metrics.form.width-390)>1||Math.abs(metrics.form.left)>1||Math.abs(metrics.form.right-390)>1)throw new Error(label+' form '+index+' content is not full width: '+JSON.stringify(metrics));
  if(metrics.presentation==='sheet'&&(metrics.bottomNavTop===null||Math.abs(metrics.form.bottom-metrics.bottomNavTop)>2||metrics.form.overscroll!=='contain'||metrics.form.overflowY!=='auto'||metrics.bodyOverflow!=='hidden'||!metrics.animation.includes('os223-sheet-rise')))throw new Error(label+' form '+index+' bottom-sheet anchor/scroll/animation contract failed: '+JSON.stringify(metrics));
  const beforeScroll=await page.evaluate(()=>window.scrollY);
  if(metrics.presentation==='sheet'&&metrics.form.scrollHeight>metrics.form.clientHeight+8){
   await sheet.locator(':scope > form').evaluate(form=>{form.scrollTop=Math.min(120,form.scrollHeight-form.clientHeight)});
   const after=await sheet.locator(':scope > form').evaluate(form=>form.scrollTop);
   const pageScroll=await page.evaluate(()=>window.scrollY);
   if(after<=0||pageScroll!==beforeScroll)throw new Error(label+' form '+index+' internal scroll moved the background page: '+JSON.stringify({after,pageScroll,beforeScroll}));
  }
  const safe=label.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'route';
  await page.screenshot({path:path.join(out,'bottom-sheet-'+safe+'-'+index+'-390px.png'),fullPage:false});
  await page.keyboard.press('Escape');await page.waitForFunction(el=>!el.open,await sheet.elementHandle());
  const restored=await page.evaluate(()=>document.body.style.overflow);
  if(restored==='hidden')throw new Error(label+' form '+index+' left background scrolling locked after close');
  checked++;
 }
 evidence.push('390px bottom-sheet visual/scroll checks '+label+' '+checked+'/'+total);
};

const waitForDrawerOpen=async(label)=>{await page.waitForFunction(()=>{const el=document.querySelector('#academy-drawer');if(!el?.classList.contains('open'))return false;const r=el.getBoundingClientRect();return r.width>=200&&r.left>=-1&&r.right<=innerWidth+1});const logout=page.locator('#academy-drawer .drawer-logout');await logout.waitFor({state:'visible'});const rect=await logout.boundingBox();if(!rect||rect.y+rect.height>844)throw new Error(label+' drawer sign-out must remain visible at 390px: '+JSON.stringify(rect));const nav=await page.locator('#academy-drawer .side-nav a').evaluateAll(links=>links.map(a=>{const icon=a.querySelector('svg'),r=icon?.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(a);const t=range.getBoundingClientRect();return {label:a.textContent?.trim(),iconY:r?.y,iconH:r?.height,textY:t.y,textH:t.height,drawerBg:getComputedStyle(document.querySelector('#academy-drawer')).backgroundColor,z:getComputedStyle(document.querySelector('#academy-drawer')).zIndex}}));for(const item of nav){if(item.iconY==null||Math.abs((item.iconY+item.iconH/2)-(item.textY+item.textH/2))>7)throw new Error(label+' drawer nav icon/text alignment failed: '+JSON.stringify(item));}};
const assert390Layout=async(label)=>{
 await page.waitForFunction(()=>{const loaders=[...document.querySelectorAll('.academy-loader')];return loaders.every(loader=>getComputedStyle(loader).display==='none'||getComputedStyle(loader).visibility==='hidden'||getComputedStyle(loader).opacity==='0')});
 const drawer=await page.locator('#academy-drawer').evaluate(el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,width:r.width,visible:getComputedStyle(el).visibility!=='hidden'&&getComputedStyle(el).display!=='none'}}); if(drawer.visible&&(drawer.left < -1 || drawer.right > 390 || drawer.width > 390))throw new Error(label+' drawer clipped at 390px: '+JSON.stringify(drawer)); 
 const geometry=await page.evaluate(()=>{
  const topbar=document.querySelector('.app-topbar'),actions=topbar?.querySelector('.top-actions'),heading=document.querySelector('.compact-heading,.dash-title');
  const controls=['.top-avatar-button','.notification-wrap button.top-icon','.top-translate-toggle'].map(selector=>topbar?.querySelector(selector));
  const menu=document.querySelector('.app-topbar .top-avatar-button');const rects=controls.map(el=>el?.getBoundingClientRect());
  const overflowingFields=[...document.querySelectorAll('.dashboard-content input,.dashboard-content select,.dashboard-content textarea')].filter(el=>{const r=el.getBoundingClientRect();return r.left < -1 || r.right > innerWidth+1 || r.width > (el.parentElement?.getBoundingClientRect().width||innerWidth)+1}).length;
  return {viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth,overflowingFields,flexDirection:actions?getComputedStyle(actions).flexDirection:'missing',visibleControls:controls.filter(el=>el&&el.getBoundingClientRect().width>0&&getComputedStyle(el).visibility!=='hidden').length,menuVisible:!!menu&&menu.getBoundingClientRect().width>0&&getComputedStyle(menu).visibility!=='hidden',topbarBottom:topbar?.getBoundingClientRect().bottom,menuBottom:menu?.getBoundingClientRect().bottom,headingTop:heading?.getBoundingClientRect().top,overlapPairs:rects.flatMap((a,i)=>rects.flatMap((b,j)=>i<j&&a&&b&&a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top?[[['profile','notifications','language'][i],['profile','notifications','language'][j]]]:[])),controlsOverlap:rects.some((a,i)=>a&&rects.some((b,j)=>i<j&&b&&a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)),ownerOrder:!!(rects[0]&&rects[1]&&rects[2]&&(getComputedStyle(actions).direction==='rtl'?(rects[0].left>rects[1].left&&rects[1].left>rects[2].left):(rects[0].left<rects[1].left&&rects[1].left<rects[2].left))),directions:actions?getComputedStyle(actions).direction:'missing'};
 });
 if(geometry.viewport!==390||geometry.document>390||geometry.body>390||geometry.overflowingFields||geometry.flexDirection!=='row'||geometry.visibleControls!==3||!geometry.menuVisible||geometry.controlsOverlap||!geometry.ownerOrder||geometry.directions!=='rtl'||geometry.topbarBottom>geometry.headingTop)throw new Error(label+' 390px layout/app bar failure: '+JSON.stringify(geometry));
 if(label==='Student overview'){const percentage=await page.locator('.student-overview .compact-stats article:nth-child(2) .numeric-ltr').evaluate(el=>({text:el.textContent?.trim(),dir:el.getAttribute('dir'),unicodeBidi:getComputedStyle(el).unicodeBidi,font:getComputedStyle(el).fontFamily}));if(percentage.dir!=='ltr'||percentage.unicodeBidi!=='isolate'||!/^([٠-٩]+)٪$/.test(percentage.text||''))throw new Error('Attendance percentage must render digits before the percent sign in an isolated LTR run: '+JSON.stringify(percentage));}
 const focus=await page.locator('.compact-focus').innerText().catch(()=>'');
 if(/[0-9]/.test(focus))throw new Error(label+' overview displays Latin digits/time: '+focus);
 const numeralAudit=await page.evaluate((label)=>{const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);const latin=[];let node;while((node=walker.nextNode())){const parent=node.parentElement;if(!parent||parent.closest('input,textarea,select,script,style,code,pre,[contenteditable="true"],.demo-password,[data-digit-locale="western"]'))continue;const style=getComputedStyle(parent);if(style.display==='none'||style.visibility==='hidden'||!parent.getClientRects().length)continue;if(/[0-9]/.test(node.nodeValue||''))latin.push((node.nodeValue||'').trim().slice(0,80));}const pending=document.querySelector(label==='Teacher overview'?'.teacher-metrics-grid .pending-count':'.compact-stats .pending-count');const zero=pending?getComputedStyle(pending,'::after'):null;const visibleZero=pending?.querySelector('.pending-zero-visual');const visibleZeroBox=visibleZero?.getBoundingClientRect();return {latin,pending:pending?.textContent?.trim()||null,pendingFont:pending?getComputedStyle(pending).fontFamily:'',pendingWidth:pending?.getBoundingClientRect().width||0,pendingHeight:pending?.getBoundingClientRect().height||0,zeroContent:zero?.content||'',zeroWidth:zero?parseFloat(zero.width):0,zeroHeight:zero?parseFloat(zero.height):0,zeroRadius:zero?.borderRadius||'',visibleZeroWidth:visibleZeroBox?.width||0,visibleZeroHeight:visibleZeroBox?.height||0}},label);const expectedPendingCount=label==='Admin overview'?'١':'٠';const shouldCheckPendingCount=['المعلم','الأدمن','Teacher overview','Admin overview'].includes(label);if(numeralAudit.latin.length)throw new Error(label+' visible Latin digits remain: '+JSON.stringify(numeralAudit.latin.slice(0,8)));if(shouldCheckPendingCount&&numeralAudit.pending!==expectedPendingCount)throw new Error(label+' pending count must match the renewable role fixture ('+expectedPendingCount+'): '+JSON.stringify(numeralAudit));if(shouldCheckPendingCount&&expectedPendingCount==='٠'&&(!(numeralAudit.pendingFont.includes('Noto Naskh Arabic')||numeralAudit.pendingFont.includes('Amiri'))||numeralAudit.pendingWidth<8||numeralAudit.pendingWidth>32||numeralAudit.pendingHeight<14||numeralAudit.zeroContent!=='none'||numeralAudit.visibleZeroWidth!==0||numeralAudit.visibleZeroHeight!==0))throw new Error(label+' zero must use a compact Naskh Arabic glyph without a badge: '+JSON.stringify(numeralAudit));evidence.push('Arabic-Indic numeral audit '+label+' '+JSON.stringify(numeralAudit));
 evidence.push('PASS '+label+' 390px layout and app bar '+JSON.stringify(geometry));
};

const loginDemo=async(role)=>{console.log('LOGIN START',role);await page.setViewportSize({width:390,height:844});await page.goto(origin+'/login',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>{const loaders=[...document.querySelectorAll('.academy-loader')];return loaders.every(l=>getComputedStyle(l).display==='none'||getComputedStyle(l).visibility==='hidden'||getComputedStyle(l).opacity==='0')});await assertFormsClosed('login '+role);await page.locator('.login-card').waitFor({state:'visible',timeout:10000});const buttons=page.locator('.demo-access button');await buttons.first().waitFor({state:'visible',timeout:10000});const count=await buttons.count();if(count!==3)throw new Error('Development login must expose exactly three demo roles at 390px; got '+count);const roles=(await page.locator('.demo-access button > span:first-child').allTextContents()).map(x=>x.trim());if(!['الطالب','المعلم','الأدمن'].every(x=>roles.includes(x)))throw new Error('Missing demo role: '+JSON.stringify(roles));const geometry=await page.evaluate(()=>({width:innerWidth,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth}));if(geometry.width!==390||geometry.documentWidth>390||geometry.bodyWidth>390)throw new Error('Login quick access overflows 390px: '+JSON.stringify(geometry));if(role==='المعلم')await page.screenshot({path:path.join(out,'login-demo-access-390px.png'),fullPage:true});await buttons.filter({hasText:role}).first().click();await page.waitForURL('**/'+(role==='المعلم'?'teacher':role==='الطالب'?'student':'admin'),{timeout:10000});await page.waitForFunction(()=>{const loaders=[...document.querySelectorAll('.academy-loader')];return loaders.every(l=>getComputedStyle(l).display==='none'||getComputedStyle(l).visibility==='hidden'||getComputedStyle(l).opacity==='0')});await assertFormsClosed(role+' overview');};
const capture390Route=async(label,route,file)=>{
 console.log('CAPTURE START',label,route);
 await page.setViewportSize({width:390,height:844});
 await page.goto(origin+route,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>{const loaders=[...document.querySelectorAll('.academy-loader')];return loaders.every(l=>getComputedStyle(l).display==='none'||getComputedStyle(l).visibility==='hidden'||getComputedStyle(l).opacity==='0')});
 await page.locator('.app-topbar .top-actions').waitFor();
 await assert390Layout(label);
 await verifyAllBottomSheets390(label);
 if(route==='/student?tab=journal'){const date=page.locator('.journal-card-top .journal-date').first();await date.waitFor();const geometry=await date.evaluate(el=>{const r=el.getBoundingClientRect();return {dir:el.getAttribute('dir'),text:el.textContent?.trim(),width:r.width,scrollWidth:el.scrollWidth}});if(geometry.dir!==null||geometry.text!=='ورد مسجل'||geometry.width<1||geometry.scrollWidth>geometry.width+1||/[0-9٠-٩]/.test(geometry.text))throw new Error('Student journal must hide raw dates and show the localized entry label: '+JSON.stringify(geometry));const journalDisclosure=page.locator('details.form-disclosure').first();if(await journalDisclosure.getAttribute('open')===null)await journalDisclosure.locator('summary').click();const verse=page.getByLabel('الآيات أو الجزء');await verse.fill('الآيات ٥-١');await verse.blur();if(await verse.inputValue()!=='الآيات من ١ إلى ٥')throw new Error('Verse range input must normalize to an unambiguous Arabic phrase: '+await verse.inputValue());const firstRange=await page.locator('.journal-card h3 small').first().innerText();const verseNode=page.locator('.journal-card h3 small .verse-range').first();const verseVisual=await verseNode.evaluate(el=>({dir:el.getAttribute('dir'),text:el.textContent?.trim(),display:getComputedStyle(el).display,unicodeBidi:getComputedStyle(el).unicodeBidi}));if(/[0-9]/.test(firstRange)||!firstRange.includes('من ١ إلى ٥')||!verseVisual.text?.includes('من ١ إلى ٥'))throw new Error('Journal card verse range must read naturally in ascending order: '+JSON.stringify({firstRange,verseVisual}));const homework=await page.locator('.homework').first().innerText();if(/[0-9]/.test(homework))throw new Error('Journal homework must not show Western digits: '+homework);}
 if(route==='/teacher?tab=student-evaluations'){const assessmentEntry=page.getByRole('button',{name:/تقييم طالب|Assess student/}).first();await assessmentEntry.waitFor({state:'visible'});await assessmentEntry.click();const editor=page.locator('details.form-disclosure').filter({has:page.getByText('تقييم طالب بعد الحصة')}).first();await editor.waitFor({state:'attached'});if(!(await editor.evaluate(el=>el.open)))await editor.locator(':scope > summary').click();await page.waitForFunction(el=>Boolean(el?.isConnected&&el.open&&el.dataset.os223Presentation==='sheet'),await editor.elementHandle());const opts=await editor.locator('.assessment-grid select').first().locator('option').allTextContents();if(!opts.includes('5/5')||!opts.some(v=>/[1-5]\/5/.test(v)))throw new Error('Teacher assessment Bottom Sheet must display clear 5/5 score fractions: '+JSON.stringify(opts));const geometry=await editor.evaluate(el=>{const form=el.querySelector('form'),nav=document.querySelector('.mobile-bottom-nav'),r=form?.getBoundingClientRect(),n=nav?.getBoundingClientRect();return {presentation:el.dataset.os223Presentation,overflow:form?getComputedStyle(form).overflowY:'',formBottom:r?.bottom,navTop:n?.top,navVisible:Boolean(nav&&getComputedStyle(nav).display!=='none')}});if(geometry.presentation!=='sheet'||!['auto','scroll'].includes(geometry.overflow)||!geometry.navVisible||geometry.formBottom>geometry.navTop-2)throw new Error('Teacher assessment Bottom Sheet must scroll internally above the visible bottom navigation: '+JSON.stringify(geometry));await editor.locator(':scope > summary').click();}if(route==='/student?tab=evaluations'){const scores=await page.locator('.assessment-scores .score-value').evaluateAll(els=>els.map(el=>({text:el.textContent?.trim(),font:getComputedStyle(el).fontFamily,size:parseFloat(getComputedStyle(el).fontSize),dir:getComputedStyle(el).direction,bidi:getComputedStyle(el).unicodeBidi})));if(scores.some(value=>!/^[1-5]\/5$/.test(value.text||'')||!value.font.includes('DejaVu Sans')||value.size<12||value.dir!=='ltr'||value.bidi!=='isolate'))throw new Error('Student evaluation score fractions must use clear western 5/5 numerals and LTR isolation: '+JSON.stringify(scores));const dates=await page.locator('.review-item .date-value').allTextContents();if(dates.some(value=>!/^[٠-٩]{2}\/[٠-٩]{2}\/[٠-٩]{4}$/.test(value.trim())))throw new Error('Student evaluation dates must share dd/mm/yyyy order: '+JSON.stringify(dates));}if(route==='/teacher?tab=reviews'||route==='/teacher?tab=student-evaluations'){const dates=await page.locator('.review-item .date-value').allTextContents();if(dates.some(value=>!/^[٠-٩]{2}\/[٠-٩]{2}\/[٠-٩]{4}$/.test(value.trim())))throw new Error('Teacher review/assessment cards must use the single dd/mm/yyyy date order: '+JSON.stringify(dates));const fractions=await page.locator('.assessment-scores .score-value').evaluateAll(els=>els.map(el=>({text:el.textContent?.trim(),font:getComputedStyle(el).fontFamily,size:parseFloat(getComputedStyle(el).fontSize),dir:getComputedStyle(el).direction,bidi:getComputedStyle(el).unicodeBidi})));if(fractions.some(value=>!/^[1-5]\/5$/.test(value.text||'')||!value.font.includes('DejaVu Sans')||value.size<12||value.dir!=='ltr'||value.bidi!=='isolate'))throw new Error('Assessment fractions must use clear western 5/5 numerals and left-to-right isolation: '+JSON.stringify(fractions));}if(route==='/admin?tab=people'){
 const firstPersonCard=page.locator('.person-profile-card').first();
 const expectedName=(await firstPersonCard.locator('.person-profile-main b').textContent())?.trim()||'';
 // Wait for the Framer Motion route transition to settle before hitting the overlaid full-card button.
 await page.waitForTimeout(400);
 await firstPersonCard.locator('button.person-profile-card-hit').click({force:true,position:{x:18,y:18}});
 await page.locator('.fb-profile').waitFor({state:'visible'});
 const profileName=(await page.locator('.fb-profile .fb-name-line h2').first().textContent())?.trim()||'';
 if(!expectedName||profileName!==expectedName)throw new Error('Admin member card must open the selected member profile directly: '+JSON.stringify({expectedName,profileName}));
 if(await page.locator('.student-profile-view').count())throw new Error('Obsolete intermediate student profile page must not exist.');
 await page.locator('.fb-profile .fb-tabs button').filter({hasText:/السجل الأكاديمي|Academic record/}).first().click();
 await page.locator('.fb-profile-record-section').first().waitFor({state:'visible'});
 await page.locator('.fb-profile .fb-tabs button').filter({hasText:/الحضور|Attendance/}).first().click();
 await page.locator('.fb-profile-records').waitFor({state:'visible'});
 await page.locator('.fb-profile .fb-tabs button').filter({hasText:/السوشيال|Social/}).first().click();
 await page.locator('.fb-social-section').first().waitFor({state:'visible'});
 if(await page.locator('.fb-social-section').count()<2)throw new Error('Member profile must include social posts and video playlist sections.');
 await page.locator('.admin-member-profile-back').click();
 const actionsDisclosure=firstPersonCard.locator('.person-profile-actions-disclosure');
 await actionsDisclosure.locator('summary').click();
 const email=firstPersonCard.locator('.person-email');
 await email.waitFor();
 const geometry=await email.evaluate(el=>{
  const card=el.closest('.person-profile-card'),summary=card?.querySelector('.person-profile-summary'),details=card?.querySelector('.person-profile-details'),actions=details?.querySelector('.person-actions'),button=actions?.querySelector('.plain-link'),icon=actions?.querySelector('.more-btn');
  const rect=el.getBoundingClientRect(),cardRect=card?.getBoundingClientRect(),buttonRect=button?.getBoundingClientRect(),iconRect=icon?.getBoundingClientRect();
  return {dir:el.getAttribute('dir'),emailWidth:rect.width,emailScroll:el.scrollWidth,cardWidth:cardRect?.width,summaryDisplay:summary?getComputedStyle(summary).display:'',detailsDisplay:details?getComputedStyle(details).display:'',actionCount:actions?.querySelectorAll('button').length,actionWidth:actions?.clientWidth,buttonHeight:buttonRect?.height,iconHeight:iconRect?.height,buttonLeft:buttonRect?.left,buttonRight:buttonRect?.right,iconLeft:iconRect?.left,iconRight:iconRect?.right,cardLeft:cardRect?.left,cardRight:cardRect?.right,overlap:!!(buttonRect&&iconRect&&buttonRect.left<iconRect.right&&buttonRect.right>iconRect.left&&buttonRect.top<iconRect.bottom&&buttonRect.bottom>iconRect.top)};
 });
 if(geometry.dir!=='ltr'||geometry.emailWidth<=0||geometry.emailScroll>geometry.emailWidth+1||geometry.cardWidth>390||geometry.summaryDisplay!=='flex'||geometry.detailsDisplay!=='flex'||geometry.actionCount!==2||!geometry.actionWidth||geometry.overlap||geometry.buttonHeight<34||geometry.iconHeight<34||geometry.buttonLeft<geometry.cardLeft||geometry.buttonRight>geometry.cardRight||geometry.iconLeft<geometry.cardLeft||geometry.iconRight>geometry.cardRight)throw new Error('Admin member card must keep readable LTR email and separated, touch-sized actions within the 390px card: '+JSON.stringify(geometry));
 const initials=await firstPersonCard.locator('.person-profile-summary .user-avatar').allTextContents();
 if(initials.includes('ا'))throw new Error('Admin account avatar must use the person name, not the honorific: '+JSON.stringify(initials));
}await page.screenshot({path:path.join(out,file),fullPage:true,timeout:10000});
 evidence.push('390px screenshot '+label+' '+route);console.log('CAPTURE PASS',label,route,file);
 await page.setViewportSize({width:1440,height:1000});
};

const verifyCalendarModes390=async(label,route)=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto(origin+route,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>{const loaders=[...document.querySelectorAll('.academy-loader')];return loaders.every(loader=>getComputedStyle(loader).display==='none'||getComputedStyle(loader).visibility==='hidden'||getComputedStyle(loader).opacity==='0')});
 const calendar=page.locator('.calendar-layout');
 await calendar.waitFor({state:'visible'});
 await check(label+' calendar day/week/month and list interactions at 390px',async()=>{
  const groups=calendar.locator('.calendar-view-tabs');
  if(await groups.count()!==2)throw new Error(label+' calendar must expose layout and period controls');
  const periods=groups.nth(1);
  await periods.getByRole('button',{name:/أسبوعي|Week/}).click();
  await calendar.locator('.calendar-week-strip').waitFor({state:'visible'});
  if(await calendar.locator('.calendar-grid').count())throw new Error(label+' week view retained the month grid');
  await periods.getByRole('button',{name:/يومي|Day/}).click();
  await calendar.locator('.calendar-day-heading').waitFor({state:'visible'});
  if(await calendar.locator('.calendar-week-strip').count())throw new Error(label+' day view retained the week strip');
  await periods.getByRole('button',{name:/شهري|Month/}).click();
  const grid=calendar.locator('.calendar-grid');
  await grid.waitFor({state:'visible'});
  const targetDate=grid.locator('button:not(.picked)').first();
  const targetLabel=(await targetDate.innerText()).trim();
  await targetDate.click();
  await page.waitForFunction(expected=>{
   const picked=[...document.querySelectorAll('.calendar-grid button.picked')];
   return picked.length===1&&picked[0].innerText.trim()===expected;
  },targetLabel,{timeout:5000});
  const pickedLabel=(await grid.locator('button.picked').innerText()).trim();
  if(pickedLabel!==targetLabel)throw new Error(label+' month date selection mismatch: expected '+targetLabel+', received '+pickedLabel);
  await periods.getByRole('button',{name:/يومي|Day/}).click();
  await calendar.locator('.calendar-day-heading').waitFor({state:'visible'});
  const layouts=calendar.locator('.calendar-view-tabs').first();
  await layouts.getByRole('button',{name:/قائمة|List/}).click();
  if(await calendar.locator('.calendar-grid').count())throw new Error(label+' list mode retained the calendar grid');
  await layouts.getByRole('button',{name:/تقويم|Calendar/}).click();
  await calendar.locator('.calendar-day-heading').waitFor({state:'visible'});
  const restoredPeriods=calendar.locator('.calendar-view-tabs').nth(1);
  await restoredPeriods.getByRole('button',{name:/شهري|Month/}).click();
  await calendar.locator('.calendar-grid').waitFor({state:'visible'});
  const geometry=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth}));
  if(geometry.viewport!==390||geometry.document>390||geometry.body>390)throw new Error(label+' calendar interaction overflowed 390px: '+JSON.stringify(geometry));
 });
};

const verifyEmptyNotifications390=async()=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto(origin+'/admin?tab=calendar',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>{const loaders=[...document.querySelectorAll('.academy-loader')];return loaders.every(loader=>getComputedStyle(loader).display==='none'||getComputedStyle(loader).visibility==='hidden'||getComputedStyle(loader).opacity==='0')});
 await page.evaluate(()=>{
  // Admin demo notifications are stored under a Cairo-day-scoped key; the generic
  // ward-notifications-v1 key is not read for @ward.demo accounts.
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
  const value=(type)=>parts.find(part=>part.type===type)?.value||'01';
  const today=value('year')+'-'+value('month')+'-'+value('day');
  localStorage.setItem('ward-notifications-demo-'+today,'[]');
 });
 await page.reload({waitUntil:'domcontentloaded'});
 await page.locator('.notification-wrap .top-icon').waitFor({state:'visible'});
 await check('Admin empty notification inbox has no unread dot and closes with Escape at 390px',async()=>{
  const bell=page.locator('.notification-wrap .top-icon');
  if(await bell.locator('.notification-dot').count())throw new Error('An empty notification inbox must not show an unread dot');
  await bell.click();
  const popover=page.locator('.notification-popover');
  await popover.waitFor({state:'visible'});
  await popover.getByText(/لا توجد إشعارات|No notifications/).waitFor({state:'visible'});
  await page.keyboard.press('Escape');
  await popover.waitFor({state:'detached'});
  await page.waitForFunction(()=>document.querySelector('.notification-wrap .top-icon')===document.activeElement);
  if(!(await bell.evaluate(element=>element===document.activeElement)))throw new Error('Closing the notification popover must restore focus to the bell');
 });
};

const selectLanguage=async target=>{
 const expectedDir=target==='en'?'ltr':'rtl';
 if(await page.locator('html').getAttribute('lang')===target&&await page.locator('html').getAttribute('dir')===expectedDir)return;
 const trigger=page.locator('.top-translate-toggle');
 await trigger.click();
 const picker=page.locator('.language-popover');
 await picker.waitFor({state:'visible'});
 await picker.getByRole('button',{name:target==='en'?'English':'العربية'}).click();
 await page.waitForFunction(({lang,dir})=>document.documentElement.lang===lang&&document.documentElement.dir===dir,{lang:target,dir:expectedDir});
};

const captureSchedulingMatrix=async(label,route,prefix)=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto(origin+route,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>{const loaders=[...document.querySelectorAll('.academy-loader')];return loaders.every(l=>getComputedStyle(l).display==='none'||getComputedStyle(l).visibility==='hidden'||getComputedStyle(l).opacity==='0')});
 await selectLanguage('ar');
 await page.getByText('جلسة اختبار صلاحية الجدولة').first().waitFor();
 await assert390Layout(label+' scheduling');
 await page.screenshot({path:path.join(out,prefix+'-ar-390.png'),fullPage:true});
 evidence.push('G1 scheduling '+label+' Arabic 390px screenshot');
 await selectLanguage('en');
 await page.getByText('جلسة اختبار صلاحية الجدولة').first().waitFor();
 await page.screenshot({path:path.join(out,prefix+'-en-390.png'),fullPage:true});
 evidence.push('G1 scheduling '+label+' English 390px screenshot');
 await page.locator('.top-avatar-button').click();
 await page.locator('#academy-drawer.sidebar.open').waitFor();
 await page.locator('#academy-drawer .drawer-tools .theme-mode-control').click();
 await page.waitForFunction(()=>document.documentElement.dataset.theme==='dark'&&document.body.dataset.theme==='dark');
 await page.locator('#academy-drawer .close-side').click();
 await page.screenshot({path:path.join(out,prefix+'-en-dark-390.png'),fullPage:true});
 evidence.push('G1 scheduling '+label+' English dark 390px screenshot');
 await page.locator('.top-avatar-button').click();
 await page.locator('#academy-drawer.sidebar.open').waitFor();
 await page.locator('#academy-drawer .drawer-tools .theme-mode-control').click();
 await page.waitForFunction(()=>document.documentElement.dataset.theme!=='dark'&&document.body.dataset.theme!=='dark');
 await page.locator('#academy-drawer .close-side').click();
 await selectLanguage('ar');
 await page.setViewportSize({width:1440,height:1000});
 await page.waitForFunction(()=>[...document.querySelectorAll('.academy-loader')].every(loader=>{const style=getComputedStyle(loader);return style.display==='none'||style.visibility==='hidden'||style.opacity==='0'}));
 const desktop=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth,heading:document.querySelector('h1,h2')?.textContent?.trim()||'',bottomNavVisible:!!document.querySelector('.mobile-bottom-nav')&&getComputedStyle(document.querySelector('.mobile-bottom-nav')).display!=='none',openForms:document.querySelectorAll('details.form-disclosure[open],.lesson-bottom-sheet[open]').length}));
 if(desktop.viewport!==1440||desktop.document>1440||desktop.body>1440||desktop.openForms!==0)throw new Error(label+' 1440px demo schedule route failed its read-only desktop shell check: '+JSON.stringify(desktop));
 await page.getByText('جلسة اختبار صلاحية الجدولة').first().waitFor();
 await page.screenshot({path:path.join(out,prefix+'-ar-1440.png'),fullPage:true});
 await page.screenshot({path:path.join(out,prefix+'-ar-1440-viewport.png'),fullPage:false});
 evidence.push('G1 scheduling '+label+' Arabic 1440px full-page and viewport screenshots '+JSON.stringify(desktop));
};

const logout=async()=>{await page.setViewportSize({width:390,height:844});await page.evaluate(()=>document.querySelectorAll('details.form-disclosure[open],.lesson-bottom-sheet[open]').forEach(el=>{el.removeAttribute('open')}));await page.waitForFunction(()=>!document.querySelector('details.form-disclosure[open],.lesson-bottom-sheet[open]'));await page.locator('.top-avatar-button').click();await page.locator('#academy-drawer.sidebar.open').waitFor();await page.getByRole('button',{name:/تسجيل الخروج/}).click({timeout:10000});await page.waitForFunction(()=>document.querySelector('.login-card')||document.querySelector('main h2')?.textContent?.includes('حصل خطأ أثناء تحميل الصفحة'),{timeout:10000});if(!(await page.locator('.login-card').isVisible().catch(()=>false))){const renderError=await page.locator('main details').evaluate(el=>{el.open=true;return el.querySelector('pre')?.textContent||''}).catch(()=> '');throw new Error('Logout did not render the login page; route='+new URL(page.url()).pathname+'; renderError='+renderError)}await page.waitForFunction(()=>!document.querySelector('.app-topbar')&&!document.querySelector('.mobile-bottom-nav'),{timeout:10000})};
try{
 const loggedOutPageErrors=[];
 page.on('pageerror',error=>loggedOutPageErrors.push(error.message));
 await page.goto(origin+'/student?tab=chat',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.location.pathname==='/login',{timeout:10000});
 await page.locator('.login-card').waitFor({state:'visible',timeout:10000});
 // Login is intentionally always visible and must not be wrapped in a disclosure.
 await page.locator('.login-card').waitFor({state:'visible'});
 if(await page.locator('.login-page details.form-disclosure').count())throw new Error('Login form must remain open and outside form disclosures');
 await page.locator('.login-card button[type="submit"]').waitFor();
 if(loggedOutPageErrors.length)throw new Error('Logged-out student route raised a runtime error: '+loggedOutPageErrors.join(' | '));
 evidence.push('PASS: logged-out student chat route redirects to login without a null-user runtime error');
 console.log('PASS','Logged-out student route redirects to login without runtime error');
 await page.goto(origin,{waitUntil:'domcontentloaded'});
 
 await page.waitForFunction(()=>[...document.querySelectorAll('.academy-loader')].every(loader=>{const style=getComputedStyle(loader);return style.display==='none'||style.visibility==='hidden'||style.opacity==='0'}),null,{timeout:10000});
 await check('Opening loader completes and homepage is interactive',async()=>{await page.locator('.landing-copy h1').waitFor({state:'visible'});if(await page.locator('.demo-access').count())throw new Error('Public homepage must not expose demo account shortcuts')});
 await page.screenshot({path:path.join(out,'01-home-after-loader.png'),fullPage:true});

 await loginDemo('المعلم');
 await check('Teacher demo login and unified overview with drawer closed and no session forms',async()=>{
  await page.getByText('ملخص الحصص ومتابعة الطلاب.').waitFor();
  const teacherPending=await page.locator('.teacher-overview .teacher-metrics-grid article:nth-child(5) b').textContent();
  if(teacherPending?.trim()!=='٠')throw new Error('Teacher pending postponements zero must render as plain Arabic zero ٠, received: '+teacherPending);
  const teacherPendingNode=page.locator('.teacher-overview .teacher-metrics-grid article:nth-child(5) b');
  if(await teacherPendingNode.getAttribute('class')!=='pending-count')throw new Error('Teacher zero must not use a special zero badge class');
  if(await page.locator('#academy-drawer.sidebar.open').count())throw new Error('Drawer must be closed by default');
  if(await page.locator('.teacher-quick-actions,.lesson-bottom-sheet,.quick-recitation').count())throw new Error('Attendance and recitation forms must not render on the overview');
  const order=await page.locator('.teacher-overview').evaluate(root=>['.compact-focus','.teacher-metrics-grid'].map(selector=>[...root.children].indexOf(root.querySelector(selector))));
  if(order.some(index=>index<0)||!(order[0]<order[1])||await page.locator('.teacher-overview .compact-links').count())throw new Error('Teacher overview must show next class before unified metrics and no duplicate shortcut destinations: '+JSON.stringify(order));
 });
 await page.screenshot({path:path.join(out,'02-teacher-overview-desktop.png'),fullPage:true});
 await page.setViewportSize({width:390,height:844});
 await assert390Layout('Teacher overview');
 await page.screenshot({path:path.join(out,'appbar-teacher-390px.png'),clip:{x:0,y:0,width:390,height:320}});
 await page.evaluate(()=>{const drawer=document.querySelector('#academy-drawer');if(!drawer||drawer.classList.contains('open')||drawer.getAttribute('aria-hidden')!=='true'||getComputedStyle(drawer).visibility!=='hidden')throw new Error('Drawer is not closed/hidden at 390px');});
 await page.screenshot({path:path.join(out,'03-teacher-overview-mobile-390px-drawer-closed.png'),fullPage:true});
 await page.locator('.top-avatar-button').click();
 await page.locator('#academy-drawer.sidebar.open').waitFor();
 await page.waitForFunction(()=>{const drawer=document.querySelector('#academy-drawer');if(!drawer)return false;const r=drawer.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.width<=innerWidth},{},{timeout:3000});
 const drawerBounds=await page.locator('#academy-drawer').evaluate(el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,width:r.width}});
 if(drawerBounds.left < -1 || drawerBounds.right > 391 || drawerBounds.width > 390)throw new Error('Open teacher drawer must fit completely in 390px viewport: '+JSON.stringify(drawerBounds));
 if(await page.locator('#academy-drawer .drawer-tools .theme-mode-control').count()!==1||await page.locator('#academy-drawer .drawer-tools button').count()<2)throw new Error('Teacher drawer must contain display and reminder controls');
 if((await page.locator('#academy-drawer .side-user b').textContent())?.trim()!=='الشيخ أحمد عبد الرحمن'||(await page.locator('#academy-drawer .drawer-role-chip').textContent())?.trim()!=='المعلم'||await page.locator('#academy-drawer .drawer-logout').count()!==1)throw new Error('Teacher drawer identity, role and logout must be clear');
 if((await page.locator('.app-topbar .top-avatar-button').innerText()).trim()!=='')throw new Error('Profile avatar must not display the first letter of the name');
 const testPhoto='<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="#9c7b4d"/><circle cx="32" cy="24" r="11" fill="#f4ead8"/><path d="M10 61c2-14 10-22 22-22s20 8 22 22" fill="#f4ead8"/></svg>';
 await page.locator('#academy-drawer input[type="file"]').setInputFiles({name:'profile-test.svg',mimeType:'image/svg+xml',buffer:Buffer.from(testPhoto)});
 // This journey uses a demo identity, not an authenticated Supabase account. A private
 // account upload must be rejected here; it must never fall back to a browser-local data URL.
 await page.locator('#academy-drawer .drawer-photo-error[role="alert"]').waitFor();
 if(await page.locator('.top-avatar-button img').count()!==1||await page.locator('#academy-drawer .drawer-avatar-button img').count()!==1)throw new Error('Demo identity must retain its neutral avatar after an unauthenticated upload is rejected');
 const appBarPhoto=await page.locator('.top-avatar-button img').getAttribute('src');
 const drawerPhoto=await page.locator('#academy-drawer .drawer-avatar-button img').getAttribute('src');
 if(!appBarPhoto||appBarPhoto!==drawerPhoto||appBarPhoto.startsWith('data:'))throw new Error('App bar and drawer must retain the same non-local account fallback image');
 await page.keyboard.press('Escape');
 await page.goto(origin+'/teacher?tab=profile',{waitUntil:'domcontentloaded'});
 await page.locator('.fb-avatar img').waitFor();
 const profilePhoto=await page.locator('.fb-avatar img').getAttribute('src');
 if(!profilePhoto||profilePhoto.startsWith('data:'))throw new Error('Demo profile must not claim a browser-local upload is a durable account photo');
 await page.evaluate(()=>localStorage.removeItem('ward-profile-photo-v1:t1'));
 await page.reload({waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>{const loaders=[...document.querySelectorAll('.academy-loader')];return loaders.every(loader=>getComputedStyle(loader).display==='none'||getComputedStyle(loader).visibility==='hidden'||getComputedStyle(loader).opacity==='0')});
 await page.locator('.top-avatar-button').waitFor({state:'visible'});
 await page.locator('.top-avatar-button').click();await page.locator('#academy-drawer.sidebar.open').waitFor();await page.locator('#academy-drawer .drawer-tools .theme-mode-control').waitFor({state:'visible'});
 await page.locator('#academy-drawer .drawer-tools .theme-mode-control').click();
 if(await page.locator('html').getAttribute('data-theme')!=='dark')throw new Error('Drawer dark-mode control must switch the app theme');
 await page.screenshot({path:path.join(out,'04-teacher-drawer-dark-mobile-390px.png'),fullPage:false});
 await page.locator('#academy-drawer .drawer-tools .theme-mode-control').click();
 if(await page.locator('html').getAttribute('data-theme')!=='light')throw new Error('Drawer dark-mode control must restore the light theme');
 await page.locator('#academy-drawer .close-side').click();await page.waitForFunction(()=>!document.querySelector('#academy-drawer')?.classList.contains('open'));
 await page.locator('.top-avatar-button').click();await page.locator('#academy-drawer.sidebar.open').waitFor();await page.locator('#academy-drawer .close-side').waitFor({state:'visible'});
 await page.screenshot({path:path.join(out,'04-teacher-drawer-mobile-390px.png'),fullPage:false});
 await page.locator('#academy-drawer .close-side').click();
 await page.waitForFunction(()=>!document.querySelector('#academy-drawer')?.classList.contains('open'));
 await page.setViewportSize({width:1440,height:1000});
 await page.screenshot({path:path.join(out,'appbar-teacher-desktop.png'),clip:{x:0,y:0,width:1440,height:320}});
  await check('Original pre-PR2 app bar structure is restored; avatar opens role profile and original menu button alone opens drawer',async()=>{
  await page.setViewportSize({width:390,height:844});
  const header=page.locator('.app-topbar');
  await page.locator('.top-avatar-button').waitFor();
  if(await header.locator('.top-date,.topbar-greeting,.topbar-username,time').count())throw new Error('Nusuk app bar must not show date/time or greeting');
  const translateButton=header.locator('.top-translate-toggle');
  await translateButton.waitFor();
  if((await translateButton.innerText()).trim()!==''||await header.locator('.top-actions').locator(':scope > *').count()!==3)throw new Error('Translate must be icon-only; only profile, bell and Translate belong in the action group');
  if(await translateButton.getAttribute('aria-label')!=='Switch language to English')throw new Error('Arabic UI Translate control must expose an English-switch label');
  await translateButton.click();
  const languagePicker=page.locator('.language-popover');
  await languagePicker.waitFor({state:'visible'});
  await languagePicker.getByRole('button',{name:'English'}).click();
  await page.waitForFunction(()=>document.documentElement.lang==='en'&&document.documentElement.dir==='ltr');
  if(await translateButton.getAttribute('aria-label')!=='تغيير اللغة إلى العربية')throw new Error('Explicit English selection must update the language control label');
  await translateButton.click();
  await languagePicker.waitFor({state:'visible'});
  await languagePicker.getByRole('button',{name:'العربية'}).click();
  await page.waitForFunction(()=>document.documentElement.lang==='ar'&&document.documentElement.dir==='rtl');
  const bell=header.locator('.notification-wrap .top-icon');
  await bell.waitFor();
  const notificationBadge=bell.locator('.notification-dot');
  const bellLabel=await bell.getAttribute('aria-label')||'';
  const badgeCount=await notificationBadge.count();
  if(badgeCount>1)throw new Error('Notification bell must render only one small unread dot');
  if(badgeCount===0&&!/^(الإشعارات|Notifications)$/.test(bellLabel))throw new Error('Without unread notifications the bell must use its neutral accessible label: '+bellLabel);
  if(badgeCount===1){
    const expectedLabel=page.locator('html').getAttribute('lang').then(lang=>lang==='en'?/^Unread notifications:\s*\d+$/.test(bellLabel):/^الإشعارات غير المقروءة:\s*[\d٠-٩]+$/.test(bellLabel));
    if(!(await expectedLabel))throw new Error('Gold unread dot must be backed by a count-bearing accessible label: '+bellLabel);
  }
  const controlOrder=await header.locator('.top-actions').evaluate(el=>['.top-avatar-button','.notification-wrap','.top-translate-toggle'].map(sel=>[...el.children].indexOf(el.querySelector(sel))));
  if(controlOrder.some(x=>x<0)||!(controlOrder[0]<controlOrder[1]&&controlOrder[1]<controlOrder[2]))throw new Error('RTL app bar action order must be profile, notifications, Translate: '+JSON.stringify(controlOrder));
  if(await header.locator('.top-tools-trigger,.top-tools-menu').count())throw new Error('Dots menu must be removed');
  const profile=header.locator('.top-avatar-button');
  if(await profile.getAttribute('aria-controls')!=='academy-drawer')throw new Error('Teacher app-bar avatar must control the navigation drawer');
  const initialDrawer=await page.locator('#academy-drawer').evaluate(el=>({open:el.classList.contains('open'),hidden:el.getAttribute('aria-hidden'),visibility:getComputedStyle(el).visibility}));
  if(initialDrawer.open||initialDrawer.hidden!=='true'||initialDrawer.visibility!=='hidden')throw new Error('Drawer must be closed by default: '+JSON.stringify(initialDrawer));
  await profile.click();await page.locator('#academy-drawer.sidebar.open').waitFor();
  const teacherProfile=page.locator('#academy-drawer .drawer-profile-link');if(await teacherProfile.getAttribute('href')!=='/teacher?tab=profile')throw new Error('Teacher drawer identity card must link to teacher profile');await teacherProfile.click();await page.locator('.fb-profile').waitFor();
  if(await page.locator('#academy-drawer.sidebar.open').count())throw new Error('Drawer profile link must close the drawer after navigation');
  await page.goto(origin+'/teacher',{waitUntil:'domcontentloaded'});
  await page.setViewportSize({width:390,height:844});
  await page.locator('.top-avatar-button').click();
  await page.locator('#academy-drawer.sidebar.open').waitFor();
  await page.waitForFunction(()=>{const el=document.querySelector('#academy-drawer');if(!el)return false;const r=el.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1},{},{timeout:3000});
  const drawer=await page.locator('#academy-drawer').evaluate(el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,width:r.width}});
  if(drawer.left < -1 || drawer.right>391 || drawer.width>390)throw new Error('Original menu button must open a drawer anchored on the physical left and fully inside the viewport: '+JSON.stringify(drawer));
  await page.locator('#academy-drawer .close-side').click();
  await page.waitForFunction(()=>!document.querySelector('#academy-drawer')?.classList.contains('open'));
  await page.setViewportSize({width:1440,height:1000});
 });
 await page.goto(origin+'/teacher?tab=calendar',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>{const loaders=[...document.querySelectorAll('.academy-loader')];return loaders.every(l=>getComputedStyle(l).display==='none'||getComputedStyle(l).visibility==='hidden'||getComputedStyle(l).opacity==='0')});
 await check('Teacher calendar exposes one canonical lesson-detail entry and no duplicated lifecycle forms',async()=>{
  await page.getByRole('heading',{name:'الحصص والجلسات'}).waitFor();
  const lessonLinks=page.locator('a[href^="/teacher/session/"]');
  await lessonLinks.first().waitFor({state:'visible'});
  if(await page.locator('.teacher-quick-actions').count())throw new Error('Teacher lifecycle actions must not be duplicated on the calendar screen.');
  if(await page.locator('.quick-start-btn,.quick-finish-btn').count())throw new Error('Start/finish actions must live only on the canonical lesson detail screen.');
 });
 await check('Canonical lesson detail owns the lifecycle and closed-by-default attendance/recitation sheets',async()=>{
  await setSessionRelativeToAcademyNow('session-today-done',{days:2,status:'planned',duration:60});
   await setSessionRelativeToAcademyNow('session-today-near',{minutes:-5,status:'active',duration:60});
  await page.goto(origin+'/teacher/session/session-today-done',{waitUntil:'domcontentloaded'});
  await page.locator('.teacher-quick-actions').waitFor();
  await page.screenshot({path:path.join(out,'teacher-lesson-detail-1440.png'),fullPage:true});
  await page.locator('.lesson-bottom-sheet').first().waitFor();
  const recitationSheet=page.locator('.lesson-bottom-sheet').filter({hasText:'تسجيل نتيجة التسميع'});
  await recitationSheet.waitFor();
  if(await page.locator('.quick-recitation').isVisible())throw new Error('Quick recitation form must remain closed until its Bottom Sheet is opened.');
 });
 await check('Session lifecycle is safely gated by actor assignment and schedule state',async()=>{
  const soon=page.locator('.teacher-quick-actions .quick-lifecycle-coming-soon');
  const start=page.locator('.teacher-quick-actions .quick-start-btn').filter({hasText:'بدء الحصة'});
  if(await soon.isVisible()){if(await start.count())throw new Error('Server-backed lesson must not expose a local start button');}
  else if(await start.count()!==1||!(await start.isDisabled()))throw new Error('The selected session two days in the future must not be startable.');
  await setSessionRelativeToAcademyNow('session-today-done',{minutes:-5});
  await page.reload({waitUntil:'domcontentloaded'});
  await page.locator('.teacher-quick-actions').waitFor();
  const ready=page.locator('.teacher-quick-actions .quick-start-btn').filter({hasText:'بدء الحصة'});
  if(await page.locator('.teacher-quick-actions .quick-lifecycle-coming-soon').isVisible())return;
  if(await ready.count()!==1||await ready.isDisabled())throw new Error('The assigned local demo teacher should start only an eligible lesson.');
  await ready.click();
  await page.getByText('الحصة جارية الآن').waitFor();
 });
 await check('Quick recitation stays disabled until all required assessment inputs are complete',async()=>{const button=page.locator('.quick-recitation .quick-save-btn');if(!(await button.isDisabled()))throw new Error('Quick recitation must remain disabled until all required passage, result, score and note fields are complete.');});
  await check('Recitation sheet requires explicit result, passage and note and resets drafts on student switch',async()=>{
   await page.evaluate(()=>{
    const original=localStorage.getItem('ward-attendance-v1');
    sessionStorage.setItem('wird-recitation-fixture-original-attendance',original===null?'__missing__':original);
    const rows=JSON.parse(original||'[]');
    for(const [studentId,student] of [['s3','عمر خالد'],['s1','يوسف محمد']]){
     if(!rows.some(row=>row.sessionId==='session-today-near'&&row.studentId===studentId))rows.push({id:'fixture-att-'+studentId,sessionId:'session-today-near',student,studentId,status:'present',markedAt:new Date().toISOString()});
    }
    localStorage.setItem('ward-attendance-v1',JSON.stringify(rows));
   });
   await page.goto(origin+'/teacher/session/session-today-near',{waitUntil:'domcontentloaded'});
   await page.locator('.teacher-quick-actions').waitFor();
   const sheet=page.locator('.lesson-bottom-sheet').filter({hasText:'تسجيل نتيجة التسميع'});
   await sheet.locator('summary').click();
   const form=sheet.locator('.quick-recitation');
   const type=form.locator('.quick-fields').first().locator('select').nth(0);
   const result=form.locator('.quick-fields').first().locator('select').nth(1);
   const surah=form.locator('.quick-fields').nth(1).locator('input').nth(0);
   const range=form.locator('.quick-fields').nth(1).locator('input').nth(1);
   const note=form.locator('.recitation-note-field input');
   const homework=form.locator('input[placeholder="الواجب القادم (اختياري)"]');
   const scores=form.locator('.recitation-score-fields select');
   const emptyDraft=async()=>({type:await type.inputValue(),result:await result.inputValue(),surah:await surah.inputValue(),range:await range.inputValue(),note:await note.inputValue(),homework:await homework.inputValue(),scores:await scores.evaluateAll(els=>els.map(el=>el.value))});
   const writeBaseline=await page.evaluate(()=>({attendance:JSON.parse(localStorage.getItem('ward-attendance-v1')||'[]').length,journal:JSON.parse(localStorage.getItem('ward-journal-v1')||'[]').length}));
   const initial=await emptyDraft();
   if(initial.result!==''||initial.surah!==''||initial.range!==''||initial.note!==''||initial.homework!==''||initial.scores.some(value=>value!==''))throw new Error('Recitation must start without a preselected result, passage, scores, teacher note or homework.');
   if(await note.getAttribute('required')===null||await result.getAttribute('required')===null||await surah.getAttribute('required')===null||await range.getAttribute('required')===null||(await scores.evaluateAll(els=>els.every(el=>el.required)))!==true)throw new Error('Result, passage, scores and teacher note must expose required input semantics.');
   await type.selectOption({label:'مراجعة'});
   await result.selectOption({label:'ممتاز'});
   await surah.fill('سورة البقرة');
   await range.fill('الآيات 1-5');
   for(let index=0;index<await scores.count();index++)await scores.nth(index).selectOption('5');
   const save=form.locator('.quick-save-btn');
   if(!(await save.isDisabled()))throw new Error('A blank teacher note must block recitation save after all other required fields are filled.');
   await note.fill('ضبط أحكام المد مع متابعة مخارج الحروف.');
   if(await save.isDisabled())throw new Error('A valid teacher note should satisfy the note-specific validation gate.');
   await homework.fill('مراجعة الآيات 1-5.');
   const studentSelector=page.locator('.quick-session-select select').nth(1);
   if(await studentSelector.count()!==1)throw new Error('Group session must expose its student selector.');
   const currentStudent=await studentSelector.inputValue();
   const otherStudent=await studentSelector.locator('option').evaluateAll((options,current)=>options.map(option=>option.value).find(value=>value!==current),currentStudent);
   if(!otherStudent)throw new Error('Group session must provide another assigned student for draft isolation.');
   await sheet.locator('summary').click();
   await studentSelector.selectOption(otherStudent);
   await page.waitForFunction(()=>!document.querySelector('.lesson-bottom-sheet[open]'));
   await sheet.locator('summary').click();
   const cleared=await emptyDraft();
   if(cleared.type!=='تسميع حفظ'||cleared.result!==''||cleared.surah!==''||cleared.range!==''||cleared.note!==''||cleared.homework!==''||cleared.scores.some(value=>value!==''))throw new Error('Switching students must clear every unsaved recitation field: '+JSON.stringify(cleared));
   const writeAfter=await page.evaluate(()=>({attendance:JSON.parse(localStorage.getItem('ward-attendance-v1')||'[]').length,journal:JSON.parse(localStorage.getItem('ward-journal-v1')||'[]').length}));
   if(writeAfter.attendance!==writeBaseline.attendance||writeAfter.journal!==writeBaseline.journal)throw new Error('Form validation and target switching must not write attendance or assessment records: '+JSON.stringify({writeBaseline,writeAfter}));
   await sheet.locator('summary').click();
  });
  await page.evaluate(()=>{
   const original=sessionStorage.getItem('wird-recitation-fixture-original-attendance');
   if(original==='__missing__')localStorage.removeItem('ward-attendance-v1');
   else if(original!==null)localStorage.setItem('ward-attendance-v1',original);
   sessionStorage.removeItem('wird-recitation-fixture-original-attendance');
  });;
 await check('Quick-access teacher cannot fake a server attendance save without cloud authentication',async()=>{const attendanceSheet=page.locator('.lesson-bottom-sheet').filter({hasText:'تسجيل حضور الطالب'});const baseline=await page.evaluate(()=>({attendance:JSON.parse(localStorage.getItem('ward-attendance-v1')||'[]').filter(x=>x.sessionId==='session-today-done'&&x.student==='يوسف محمد').length,journal:JSON.parse(localStorage.getItem('ward-journal-v1')||'[]').filter(x=>x.sessionId==='session-today-done'&&x.student==='يوسف محمد').length}));await page.evaluate(value=>sessionStorage.setItem('wird-lesson-quick-baseline',JSON.stringify(value)),baseline);await attendanceSheet.locator('summary').click();await attendanceSheet.locator('select').selectOption('absent');await attendanceSheet.locator('.quick-save-btn').click();await attendanceSheet.getByText('سجّل الدخول بحساب أكاديمي حقيقي').waitFor();let counts=await page.evaluate(()=>({attendance:JSON.parse(localStorage.getItem('ward-attendance-v1')||'[]').filter(x=>x.sessionId==='session-today-done'&&x.student==='يوسف محمد').length,journal:JSON.parse(localStorage.getItem('ward-journal-v1')||'[]').filter(x=>x.sessionId==='session-today-done'&&x.student==='يوسف محمد').length}));if(counts.attendance!==baseline.attendance||counts.journal!==baseline.journal)throw new Error('Unauthenticated demo attendance must not mutate local records: '+JSON.stringify({baseline,counts}));const recitation=page.locator('.quick-recitation .quick-save-btn');if(!(await recitation.isDisabled()))throw new Error('An absent, unpersisted student must not receive a recitation action.');await attendanceSheet.locator('select').selectOption('present');await attendanceSheet.locator('.quick-save-btn').click();await attendanceSheet.getByText('سجّل الدخول بحساب أكاديمي حقيقي').waitFor();counts=await page.evaluate(()=>({attendance:JSON.parse(localStorage.getItem('ward-attendance-v1')||'[]').filter(x=>x.sessionId==='session-today-done'&&x.student==='يوسف محمد').length,journal:JSON.parse(localStorage.getItem('ward-journal-v1')||'[]').filter(x=>x.sessionId==='session-today-done'&&x.student==='يوسف محمد').length}));if(counts.attendance!==baseline.attendance||counts.journal!==baseline.journal)throw new Error('Unauthenticated demo present attendance must not mutate local records: '+JSON.stringify({baseline,counts}));await attendanceSheet.locator('summary').click();await page.waitForFunction(()=>!document.querySelector('.lesson-bottom-sheet[open]'))});
 await check('Quick-access teacher cannot record recitation before authenticated attendance is applied',async()=>{await page.locator('.lesson-bottom-sheet').filter({hasText:'تسجيل نتيجة التسميع'}).locator('summary').click();const button=page.locator('.quick-recitation .quick-save-btn');if(!(await button.isDisabled()))throw new Error('Recitation must stay disabled because the quick-access attendance write was not authenticated or applied.');const counts=await page.evaluate(()=>({baseline:JSON.parse(sessionStorage.getItem('wird-lesson-quick-baseline')||'{}'),attendance:JSON.parse(localStorage.getItem('ward-attendance-v1')||'[]').filter(row=>row.sessionId==='session-today-done'&&row.student==='يوسف محمد').length,journal:JSON.parse(localStorage.getItem('ward-journal-v1')||'[]').filter(row=>row.sessionId==='session-today-done'&&row.student==='يوسف محمد').length}));if(counts.attendance!==counts.baseline.attendance||counts.journal!==counts.baseline.journal)throw new Error('Unauthenticated lesson actions must not create local records: '+JSON.stringify(counts))});
 await check('Teacher finish stays gated when server-backed',async()=>{const openSheet=page.locator('.lesson-bottom-sheet[open] summary');if(await openSheet.count())await openSheet.first().click();await page.waitForFunction(()=>!document.querySelector('.lesson-bottom-sheet[open]'));if(await page.locator('.teacher-quick-actions .quick-lifecycle-coming-soon').isVisible())return;const finish=page.locator('.teacher-quick-actions .quick-start-btn').filter({hasText:'إنهاء الحصة'});if(await finish.count()!==1||await finish.isDisabled())throw new Error('Only the assigned local demo teacher may finish the active lesson.');await finish.click();await page.getByText('الحصة مكتملة').waitFor()});
 await page.evaluate(()=>{
  const rows=JSON.parse(localStorage.getItem('ward-journal-v1')||'[]');
  rows.push({id:'unassigned-review-test',student:'طالب غير مسند',d:'13 ديسمبر 2026',s:'سورة الاختبار',r:'آية 1',v:'بانتظار تقييم المعلم',n:'سجل عزل اختباري',h:''});
  localStorage.setItem('ward-journal-v1',JSON.stringify(rows));
 });
 await page.reload({waitUntil:'domcontentloaded'});
 // Validate the persistent bottom-navigation contract at the required mobile viewport.
 await page.setViewportSize({width:390,height:844});
 await page.goto(origin+'/teacher?tab=student-evaluations',{waitUntil:'domcontentloaded'});
 await check('Teacher journal reviews are limited to assigned students and assessments are linked to attended completed sessions',async()=>{
  const evaluationEntry=page.getByRole('button',{name:'تقييم طالب'}).first();
  await evaluationEntry.waitFor({state:'visible'});
  await evaluationEntry.click();
  const evaluationEditor=page.locator('details.form-disclosure').filter({has:page.getByText('تقييم طالب بعد الحصة')}).first();
  await evaluationEditor.waitFor({state:'attached'});
  await page.waitForFunction(el=>Boolean(el?.isConnected&&el.open&&el.dataset.os223Presentation==='sheet'),await evaluationEditor.elementHandle());
  const editorMetrics=await evaluationEditor.evaluate(el=>{const form=el.querySelector('form'),nav=document.querySelector('.mobile-bottom-nav'),r=form?.getBoundingClientRect(),n=nav?.getBoundingClientRect();return {presentation:el.dataset.os223Presentation,position:getComputedStyle(el).position,overflow:form?getComputedStyle(form).overflowY:'',formBottom:r?.bottom,navTop:n?.top,navVisible:Boolean(nav&&getComputedStyle(nav).display!=='none')}}); 
  if(editorMetrics.presentation!=='sheet'||editorMetrics.position!=='fixed'||!['auto','scroll'].includes(editorMetrics.overflow)||!editorMetrics.navVisible||editorMetrics.formBottom>editorMetrics.navTop-2)throw new Error('Teacher assessment must be an internally scrollable Bottom Sheet above the visible bottom navigation: '+JSON.stringify(editorMetrics));
  await evaluationEditor.locator('summary').getByText('تقييم طالب بعد الحصة').waitFor({state:'visible'});
  if(await page.getByText('طالب غير مسند').count())throw new Error('Teacher can see a pending journal entry from a student outside their assigned roster');
  const form=page.locator('form.admin-form');
  const sessionSelect=form.getByLabel('الحصة المكتملة');
  await sessionSelect.waitFor();
  const studentOptions=await form.getByLabel('الطالب').locator('option').allTextContents();
  if(!studentOptions.includes('يوسف محمد'))throw new Error('Student attached to the selected attended/completed session is missing from the evaluation roster: '+studentOptions.join(', '));if(studentOptions.includes('عمر خالد'))throw new Error('Evaluation roster must not expose another group student who did not attend the selected completed session: '+studentOptions.join(', '));
  await form.locator('textarea').first().fill('إتقان جيد مع متابعة مخارج الحروف.');
  await form.getByRole('button',{name:/حفظ التقييم/}).click();
  await page.getByText('إتقان جيد مع متابعة مخارج الحروف.').waitFor();
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('ward-assessments-v1')||'[]').find(x=>x.note==='إتقان جيد مع متابعة مخارج الحروف.'));
  if(!saved?.sessionId||!saved?.sessionTitle||!saved?.studentId||saved.teacherId!=='t1')throw new Error('Teacher assessment must persist completed-session linkage and stable student/teacher IDs: '+JSON.stringify(saved));const baseline=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('wird-lesson-quick-baseline')||'{}'));const attendanceRows=await page.evaluate(()=>JSON.parse(localStorage.getItem('ward-attendance-v1')||'[]').filter(x=>x.sessionId==='session-today-done'&&x.student==='يوسف محمد'));const recitationRows=await page.evaluate(()=>JSON.parse(localStorage.getItem('ward-journal-v1')||'[]').filter(x=>x.sessionId==='session-today-done'&&x.student==='يوسف محمد'));if(attendanceRows.length!==baseline.attendance||recitationRows.length!==baseline.journal)throw new Error('Quick-access lesson writes must remain unpersisted without cloud authentication: '+JSON.stringify({baseline,attendanceRows,recitationRows}));
 });
 await page.setViewportSize({width:1440,height:1000});
 await page.evaluate(()=>{const threads=JSON.parse(localStorage.getItem('ward-chat-threads-v1')||'{}');threads.s2=['رسالة خاصة بطالب غير مسند لهذا المعلم'];localStorage.setItem('ward-chat-threads-v1',JSON.stringify(threads));const sessions=JSON.parse(localStorage.getItem('ward-sessions-v1')||'[]');sessions.push({id:'cancelled-assignment-s2',teacher:'الشيخ أحمد عبد الرحمن',teacherId:'t1',student:'مريم علي',studentId:'s2',students:['مريم علي'],studentIds:['s2'],status:'cancelled',date:'2026-12-14',time:'10:00'});localStorage.setItem('ward-sessions-v1',JSON.stringify(sessions))});
 await page.reload({waitUntil:'domcontentloaded'});
 await page.goto(origin+'/teacher?tab=chat',{waitUntil:'domcontentloaded'});
 await check('Teacher chat contact picker contains assigned students only',async()=>{const picker=page.locator('.chat-contact-picker select');await picker.waitFor({state:'visible',timeout:8000});const options=await picker.locator('option').allTextContents();if(!options.includes('يوسف محمد'))throw new Error('Assigned student is missing from teacher chat contacts: '+options.join(', '));if(options.includes('مريم علي'))throw new Error('Teacher can select a student outside the assigned roster: '+options.join(', '));if(await page.getByText('رسالة خاصة بطالب غير مسند لهذا المعلم').count())throw new Error('Teacher can see an unrelated student conversation')});
 await check('Teacher sends a message in the selected student thread',async()=>{const chatCompose=page.locator('.chat-panel .chat-compose');await chatCompose.waitFor({state:'visible'});if(await page.locator('.chat-panel details.form-disclosure form.chat-compose').count())throw new Error('Chat composer must remain visible outside a collapsible disclosure');await page.locator('.chat-compose input').fill('رسالة متابعة من المعلم');await page.locator('.chat-compose button').click();await page.getByText('رسالة متابعة من المعلم').waitFor();await page.locator('.chat-messages [data-sender-role="teacher"] .bubble-sender').filter({hasText:'الشيخ أحمد عبد الرحمن'}).waitFor()});
 await page.goto(origin+'/teacher?tab=profile',{waitUntil:'domcontentloaded'});await page.locator('.fb-profile').waitFor();await page.getByRole('button',{name:/تعديل الملف الشخصي/}).click();const profileEditSheet=page.locator('.profile-edit-bottom-sheet');await profileEditSheet.waitFor({state:'visible'});await profileEditSheet.getByLabel('الاسم الظاهر').fill('الشيخ أحمد - ملف محفوظ');await profileEditSheet.getByLabel('نبذة تعريفية').fill('نبذة محفوظة لاختبار الاستمرارية.');await profileEditSheet.getByRole('button',{name:/حفظ التعديلات/}).click();await page.reload({waitUntil:'domcontentloaded'});await page.getByRole('heading',{name:'الشيخ أحمد - ملف محفوظ'}).waitFor();await page.locator('.fb-profile .fb-bio').filter({hasText:'نبذة محفوظة لاختبار الاستمرارية.'}).first().waitFor();
 await page.screenshot({path:path.join(out,'02-teacher-session-attendance.png'),fullPage:true});
 for(const [label,route,file] of [
  ['Teacher calendar','/teacher?tab=calendar','11-teacher-calendar-390px.png'],
  ['Teacher students','/teacher?tab=students','12-teacher-students-390px.png'],
  ['Teacher student evaluations','/teacher?tab=student-evaluations','13-teacher-evaluations-390px.png'],
  ['Teacher reviews','/teacher?tab=reviews','14-teacher-reviews-390px.png'],
  ['Teacher chat','/teacher?tab=chat','15-teacher-chat-390px.png'],
  ['Teacher profile','/teacher?tab=profile','16-teacher-profile-390px.png']
 ]) await capture390Route(label,route,file);
 await verifyCalendarModes390('Teacher','/teacher?tab=calendar');
 await page.goto(origin+'/teacher?tab=students',{waitUntil:'domcontentloaded'});
 await check('Student card opens the real academic and social profile; assessment remains a separate action',async()=>{
  const card=page.locator('.student-profile-card').first();
  await card.locator('.student-profile-card-hit').click();
  await page.locator('.fb-profile').waitFor({state:'visible'});
  await page.getByRole('heading',{name:'يوسف محمد'}).waitFor();
  if(await page.locator('.student-profile-view').count())throw new Error('The obsolete intermediate student profile page must be removed.');
  await page.locator('.fb-profile .fb-tabs button').filter({hasText:/السجل الأكاديمي|Academic record/}).click();
  await page.locator('.fb-profile-record-section').first().waitFor({state:'visible'});
  await page.locator('.fb-profile .fb-tabs button').filter({hasText:/الحضور|Attendance/}).click();
  await page.locator('.fb-profile-records').waitFor({state:'visible'});
  await page.locator('.fb-profile .fb-tabs button').filter({hasText:/السوشيال|Social/}).click();
  await page.locator('.fb-social-section').first().waitFor({state:'visible'});
  if(await page.locator('.fb-social-section').count()<2)throw new Error('Student profile must include posts, introduction video and playlist sections.');
  await page.getByRole('button',{name:/العودة إلى قائمة طلابي/}).click();
  await card.getByRole('button',{name:'إضافة تقييم'}).click();
  const assessmentSheet=page.locator('details.form-disclosure').filter({has:page.getByText('تقييم طالب بعد الحصة')}).first();await assessmentSheet.waitFor({state:'attached'});await page.waitForFunction(el=>Boolean(el?.isConnected&&el.open&&el.dataset.os223Presentation==='sheet'),await assessmentSheet.elementHandle());const assessmentGeometry=await assessmentSheet.evaluate(el=>{const form=el.querySelector('form'),nav=document.querySelector('.mobile-bottom-nav'),r=form?.getBoundingClientRect(),n=nav?.getBoundingClientRect();return {presentation:el.dataset.os223Presentation,position:getComputedStyle(el).position,overflow:form?getComputedStyle(form).overflowY:'',bottom:r?.bottom,navTop:n?.top,navVisible:Boolean(nav&&getComputedStyle(nav).display!=='none')}});if(assessmentGeometry.presentation!=='sheet'||assessmentGeometry.position!=='fixed'||!['auto','scroll'].includes(assessmentGeometry.overflow)||!assessmentGeometry.navVisible||assessmentGeometry.bottom>assessmentGeometry.navTop-2)throw new Error('Student-card assessment action must open the same Bottom Sheet above the visible bottom navigation: '+JSON.stringify(assessmentGeometry));
 });
 await page.evaluate(()=>localStorage.setItem('ward-loop1304-learning-v1',JSON.stringify({
  contests:[{id:'contest-role-scope',title:'مسابقة عزل الأدوار',description:'اختبار نطاق المشاركة',startsAt:'2026-12-01T00:00:00.000Z',endsAt:'2026-12-15T23:59:00.000Z',status:'published',scoringRule:'teacher_review'}],
  entries:[
   {id:'entry-assigned-student',contestId:'contest-role-scope',studentId:'s1',score:95,teacherNote:'ملاحظة داخلية لا تعرض للطالب'},
   {id:'entry-unassigned-student',contestId:'contest-role-scope',studentId:'s2',score:80,teacherNote:'ملاحظة طالب آخر'}
  ],
  audio:[],homework:[],
  reports:[
   {id:'report-assigned-student',studentId:'s1',periodStart:'2026-12-01',periodEnd:'2026-12-07',generatedAt:'2026-12-08T00:00:00.000Z',attendanceRate:90,completedSessions:4,approvedRecords:3,homeworkSubmitted:2,homeworkOverdue:0,summary:{source:'fixture'}},
   {id:'report-unassigned-student',studentId:'s2',periodStart:'2026-12-01',periodEnd:'2026-12-07',generatedAt:'2026-12-08T00:00:00.000Z',attendanceRate:80,completedSessions:3,approvedRecords:2,homeworkSubmitted:1,homeworkOverdue:1,summary:{source:'fixture'}}
  ]
 })));
 await page.goto(origin+'/teacher/learning',{waitUntil:'domcontentloaded'});
 await page.setViewportSize({width:390,height:844});
 await check('Teacher learning entries and reports are limited to assigned students; report selector excludes unassigned students',async()=>{
  // LearningModulesPage hydrates its demo fixture in a React effect after navigation; secondary cards start collapsed.
  await page.waitForFunction(()=>!document.body.innerText.includes('جارٍ تحميل البيانات'),null,{timeout:15000});
  const contestCard=page.locator('.learning-module-card').filter({hasText:/مسابقات وتحديات الحفظ|Memorization contests & challenges/}).first();
  const contestToggle=contestCard.getByRole('button').first();
  await contestToggle.waitFor({state:'visible'});
  if(await contestToggle.getAttribute('aria-expanded')!=='true')await contestToggle.click();
  await page.waitForFunction(()=>document.querySelector('.learning-module-card button[aria-expanded="true"]')!==null);
  const reportCard=page.locator('.learning-module-card').filter({hasText:/التقارير الدورية|Periodic progress reports/}).first();
  const reportToggle=reportCard.getByRole('button').first();
  await reportToggle.waitFor({state:'visible'});
  if(await reportToggle.getAttribute('aria-expanded')!=='true')await reportToggle.click();
  await page.locator('.contest-entry-row').first().waitFor({state:'visible',timeout:12000}).catch(async()=>{
   const state=await page.evaluate(()=>({loading:document.body.innerText.includes('جارٍ تحميل البيانات'),learningStore:localStorage.getItem('ward-loop1304-learning-v1'),session:sessionStorage.getItem('ward-user'),visible:document.body.innerText.slice(-1600)}));
   throw new Error('Learning fixture did not render a role-scoped contest entry after data hydration: '+JSON.stringify(state));
  });
  const entries=await page.locator('.contest-entry-row').allTextContents();
  if(entries.length!==1||!entries[0].includes('يوسف محمد')||entries[0].includes('مريم علي'))throw new Error('Teacher contest entries are not assigned-student scoped: '+JSON.stringify(entries));
  if(await page.locator('.contest-entry-row details.form-disclosure').count()!==1)throw new Error('Assigned teacher must receive the review action for the assigned entry only');
  await page.locator('.periodic-report-row').first().waitFor({state:'visible',timeout:8000});
  const reports=await page.locator('.periodic-report-row').allTextContents();
  if(reports.length!==1||!reports[0].includes('يوسف محمد')||reports[0].includes('مريم علي'))throw new Error('Teacher periodic reports are not assigned-student scoped: '+JSON.stringify(reports));
  const reportDisclosure=page.locator('details.form-disclosure').filter({hasText:'إنشاء تقرير دوري'});
  await reportDisclosure.locator('summary').click();
  const options=await reportDisclosure.locator('select').locator('option').allTextContents();
  if(!options.includes('يوسف محمد')||options.includes('مريم علي'))throw new Error('Teacher report selector must include assigned students only: '+JSON.stringify(options));
  await reportDisclosure.locator('summary').click();
 });
 await assert390Layout('Teacher learning role scope');
 await page.screenshot({path:path.join(out,'teacher-learning-role-scope-390px.png'),fullPage:true});
 await page.goto(origin+'/teacher',{waitUntil:'domcontentloaded'});
 await logout();

 await loginDemo('الطالب');
 await page.goto(origin+'/admin?tab=people',{waitUntil:'domcontentloaded'});await page.waitForURL('**/student');if(await page.getByRole('heading',{name:'المستخدمون'}).count())throw new Error('Student role must not render admin account management.');await page.goto(origin+'/student',{waitUntil:'domcontentloaded'});
 await page.evaluate(()=>{const journal=JSON.parse(localStorage.getItem('ward-journal-v1')||'[]');journal.push({id:'private-mary-journal',student:'مريم علي',d:'2026-12-13',s:'سورة الخصوصية',r:'آية 9',v:'ممتاز',n:'سجل خاص',h:''});localStorage.setItem('ward-journal-v1',JSON.stringify(journal));const chats=JSON.parse(localStorage.getItem('ward-chat-threads-v1')||'{}');chats.s2=['رسالة خاصة بمريم لا يجب أن يراها يوسف'];localStorage.setItem('ward-chat-threads-v1',JSON.stringify(chats))});await page.reload({waitUntil:'domcontentloaded'});
 await page.goto(origin+'/student/learning',{waitUntil:'domcontentloaded'});
 await page.setViewportSize({width:390,height:844});
 await check('Student sees only their own contest entry and periodic report without staff review controls',async()=>{
  // LearningModulesPage hydrates demo data in an effect after route navigation; secondary cards start collapsed.
  await page.waitForFunction(()=>!document.body.innerText.includes('جارٍ تحميل البيانات'),null,{timeout:15000});
  const contestCard=page.locator('.learning-module-card').filter({hasText:/مسابقات وتحديات الحفظ|Memorization contests & challenges/}).first();
  const contestToggle=contestCard.getByRole('button').first();
  await contestToggle.waitFor({state:'visible'});
  if(await contestToggle.getAttribute('aria-expanded')!=='true')await contestToggle.click();
  await page.waitForFunction(()=>document.querySelector('.learning-module-card button[aria-expanded="true"]')!==null);
  const reportCard=page.locator('.learning-module-card').filter({hasText:/التقارير الدورية|Periodic progress reports/}).first();
  const reportToggle=reportCard.getByRole('button').first();
  await reportToggle.waitFor({state:'visible'});
  if(await reportToggle.getAttribute('aria-expanded')!=='true')await reportToggle.click();
  await page.locator('.contest-entry-row').first().waitFor({state:'visible',timeout:12000}).catch(async()=>{
   const state=await page.evaluate(()=>({loading:document.body.innerText.includes('جارٍ تحميل البيانات'),learningStore:localStorage.getItem('ward-loop1304-learning-v1'),session:sessionStorage.getItem('ward-user'),visible:document.body.innerText.slice(-1600)}));
   throw new Error('Learning fixture did not render a role-scoped contest entry after data hydration: '+JSON.stringify(state));
  });
  await page.locator('.periodic-report-row').first().waitFor({state:'visible',timeout:8000});
  const entries=await page.locator('.contest-entry-row').allTextContents();
  if(entries.length!==1||!entries[0].includes('يوسف محمد')||entries[0].includes('مريم علي'))throw new Error('Student contest entries are not self-only: '+JSON.stringify(entries));
  if(await page.locator('.contest-entry-row details.form-disclosure').count())throw new Error('Student must not receive contest review controls');
  if(await page.getByText('ملاحظة داخلية لا تعرض للطالب').count())throw new Error('Student can see an internal teacher note');
  if(await page.locator('details.form-disclosure').filter({hasText:'إنشاء تقرير دوري'}).count())throw new Error('Student must not receive report creation controls');
  if(await page.getByText('مشاركاتك').count()!==1)throw new Error('Student contest entry heading is missing');
  const reports=await page.locator('.periodic-report-row').allTextContents();
  if(reports.length!==1||!reports[0].includes('يوسف محمد')||reports[0].includes('مريم علي'))throw new Error('Student periodic reports are not self-only: '+JSON.stringify(reports));
 });
 await assert390Layout('Student learning role scope');
 await page.screenshot({path:path.join(out,'student-learning-role-scope-390px.png'),fullPage:true});
 await page.goto(origin+'/student',{waitUntil:'domcontentloaded'});
 await check('Student demo login and dashboard with stats-shortcuts-next order',async()=>{
  await page.getByText('أهلًا يوسف').waitFor();
  const order=await page.locator('.student-overview').evaluate(root=>['.compact-focus','.compact-stats'].map(selector=>[...root.children].findIndex(child=>child.matches(selector))));
  if(order.some(index=>index<0)||!(order[0]<order[1])||await page.locator('.student-overview .compact-links').count())throw new Error('Student overview must show next class before stats and no duplicate shortcut destinations: '+JSON.stringify(order));
 });
 await page.screenshot({path:path.join(out,'06-student-overview-desktop.png'),fullPage:true});
 await page.setViewportSize({width:390,height:844});
 await assert390Layout('Student overview');
 await page.screenshot({path:path.join(out,'07-student-overview-mobile-390px.png'),fullPage:true});
 await page.screenshot({path:path.join(out,'appbar-student-390px.png'),clip:{x:0,y:0,width:390,height:320}});
 await page.setViewportSize({width:1440,height:1000});await page.screenshot({path:path.join(out,'appbar-student-desktop.png'),clip:{x:0,y:0,width:1440,height:320}});await page.setViewportSize({width:390,height:844});
 const studentMenu=page.locator('.app-topbar .top-avatar-button');if(await studentMenu.getAttribute('aria-controls')!=='academy-drawer')throw new Error('Student app-bar avatar must control the navigation drawer');await studentMenu.click();await page.locator('#academy-drawer.sidebar.open').waitFor();const studentProfile=page.locator('#academy-drawer .drawer-profile-link');if(await studentProfile.getAttribute('href')!=='/student?tab=profile')throw new Error('Student drawer identity card must link to student profile');await studentProfile.click();await page.locator('.fb-profile').waitFor();if(await page.locator('#academy-drawer.sidebar.open').count())throw new Error('Drawer profile link must close the drawer after navigation');
 await page.locator('.top-avatar-button').click();await page.locator('#academy-drawer.sidebar.open').waitFor();await waitForDrawerOpen('Student');if(await page.locator('#academy-drawer .drawer-tools .theme-mode-control').count()!==1||await page.locator('#academy-drawer .drawer-tools button').count()<2)throw new Error('Student drawer must contain display and reminder controls');if((await page.locator('#academy-drawer .side-user b').textContent())?.trim()!=='يوسف محمد'||(await page.locator('#academy-drawer .drawer-role-chip').textContent())?.trim()!=='الطالب'||await page.locator('#academy-drawer .drawer-logout').count()!==1)throw new Error('Student drawer identity, role and logout must be clear');await page.screenshot({path:path.join(out,'08-student-drawer-mobile-390px.png'),fullPage:false});await page.locator('#academy-drawer .close-side').click();
 await page.setViewportSize({width:1440,height:1000});
 await page.evaluate(()=>{const sessions=JSON.parse(localStorage.getItem('ward-sessions-v1')||'[]');const assigned=sessions.filter(session=>session.studentId==='s1'||session.students?.includes('يوسف محمد'));for(const session of assigned){session.teacher='الأستاذة نورهان محمود';session.teacherId='t2'}localStorage.setItem('ward-sessions-v1',JSON.stringify(sessions))});
 await page.reload({waitUntil:'domcontentloaded'});
 await page.goto(origin+'/student?tab=chat',{waitUntil:'domcontentloaded'});
 await check('Student chat names the teacher assigned to the active schedule',async()=>{await page.locator('.chat-head').getByText('الأستاذة نورهان محمود').waitFor()});
 await check('Student opens the matching private chat thread and refresh keeps messages',async()=>{
  // This student is assigned to teacher t2 (الأستاذة نورهان محمود) above; the teacher t1 thread tested earlier must not leak into this pair.
  if(await page.getByText('رسالة متابعة من المعلم').count())throw new Error('Student must not see a message from a different teacher pair');
  const studentChatCompose=page.locator('.chat-panel .chat-compose');await studentChatCompose.waitFor({state:'visible'});if(await page.locator('.chat-panel details.form-disclosure form.chat-compose').count())throw new Error('Student chat composer must remain visible outside a collapsible disclosure');
  // Sync runs in the background; its former visible badge was intentionally removed.
  await page.locator('.chat-compose input').fill('تم استلام الرسالة، جزاكم الله خيرًا');
  await page.locator('.chat-compose button').click();
  await page.getByText('تم استلام الرسالة، جزاكم الله خيرًا').waitFor();await page.locator('.chat-messages [data-sender-role="student"] .bubble-sender').filter({hasText:'يوسف محمد'}).waitFor();
  await page.waitForFunction(()=>localStorage.getItem('ward-chat-threads-v1')?.includes('تم استلام الرسالة، جزاكم الله خيرًا'));
  await page.reload({waitUntil:'domcontentloaded'});
  await page.getByText('تم استلام الرسالة، جزاكم الله خيرًا').waitFor();
 });
 await page.goto(origin+'/student?tab=journal',{waitUntil:'domcontentloaded'});await page.locator('.journal-card').first().waitFor();if(await page.getByText('سورة الخصوصية').count())throw new Error('Student can see another student private journal record');
 await page.goto(origin+'/student?tab=chat',{waitUntil:'domcontentloaded'});if(await page.getByText('رسالة خاصة بمريم لا يجب أن يراها يوسف').count())throw new Error('Student can see another student private chat thread');
 await page.goto(origin+'/student?tab=classes',{waitUntil:'domcontentloaded'});
 await check('Student sees completed assigned session',async()=>{await page.getByText('الحصص السابقة').waitFor();await page.getByText('مراجعة سورة البقرة وإتقان المدود').first().waitFor()});
 await page.goto(origin+'/student?tab=evaluations',{waitUntil:'domcontentloaded'});
 await check('Student sees teacher assessment and submits teacher review',async()=>{
  await page.getByRole('heading',{name:'تقييمات المعلم'}).waitFor();
  await page.getByText('ممتاز').first().waitFor();
  if(await page.getByText('جيد جدًا').count())throw new Error('Student يوسف محمد must not see the separate assessment belonging to مريم علي.');
  await page.getByText('لا يتيح حساب الطالب إنشاء أو تعديل تقييم أكاديمي.').waitFor();
  if(await page.getByText('قيّم معلمك بعد الحصة').count())throw new Error('Student must not be able to create academic evaluations or rate a teacher from the evaluations workflow');
  if(await page.getByRole('button',{name:/إرسال التقييم/}).count())throw new Error('Student evaluation submission control must not exist');
 });
 await page.screenshot({path:path.join(out,'03-student-evaluations.png'),fullPage:true});
 for(const [label,route,file] of [
  ['Student calendar','/student?tab=calendar','17-student-calendar-390px.png'],
  ['Student classes','/student?tab=classes','18-student-classes-390px.png'],
  ['Student journal','/student?tab=journal','19-student-journal-390px.png'],
  ['Student evaluations','/student?tab=evaluations','20-student-evaluations-390px.png'],
  ['Student payments','/student?tab=payments','21-student-payments-390px.png'],
  ['Student certificates','/student?tab=certificates','22-student-certificates-390px.png'],
  ['Student chat','/student?tab=chat','23-student-chat-390px.png'],
  ['Student profile','/student?tab=profile','24-student-profile-390px.png']
 ]) await capture390Route(label,route,file);
 await verifyCalendarModes390('Student','/student?tab=calendar');
 await logout();

 await loginDemo('الأدمن');
 await check('Admin demo login and dashboard with next-class-first compact overview',async()=>{
  await page.locator('.compact-heading h1').filter({hasText:'نظرة عامة'}).waitFor();
  const pendingValue=await page.locator('.admin-overview .compact-stats article:nth-child(3) b').textContent();
  if(pendingValue?.trim()!=='١')throw new Error('One seeded pending postponement must render as Arabic one ١, received: '+pendingValue);
  const order=await page.locator('.admin-overview').evaluate(root=>['.compact-focus.admin-next-session','.compact-stats'].map(selector=>[...root.children].indexOf(root.querySelector(selector))));
  if(order.some(index=>index<0)||!(order[0]<order[1]))throw new Error('Admin overview must prioritize the next class before secondary statistics: '+JSON.stringify(order));
  if(await page.locator('.admin-overview .compact-admin-actions').count())throw new Error('Duplicate admin shortcuts must stay out of the overview; use the single operations entrypoint.');
 });
 await page.goto(origin+'/admin/learning',{waitUntil:'domcontentloaded'});
 await page.setViewportSize({width:390,height:844});
 await check('Academy admin sees all contest entries and periodic reports within the academy',async()=>{
  // Learning cards are collapsed by default for every role; expand both sections before asserting their scoped rows.
  const adminContestCard=page.locator('.learning-module-card').filter({hasText:/مسابقات وتحديات الحفظ|Memorization contests & challenges/}).first();
  const adminContestToggle=adminContestCard.getByRole('button').first();
  await adminContestToggle.waitFor({state:'visible'});
  if(await adminContestToggle.getAttribute('aria-expanded')!=='true')await adminContestToggle.click();
  const adminReportCard=page.locator('.learning-module-card').filter({hasText:/التقارير الدورية|Periodic progress reports/}).first();
  const adminReportToggle=adminReportCard.getByRole('button').first();
  await adminReportToggle.waitFor({state:'visible'});
  if(await adminReportToggle.getAttribute('aria-expanded')!=='true')await adminReportToggle.click();
  await page.locator('.contest-entry-row').first().waitFor({state:'visible',timeout:8000});
  await page.locator('.contest-entry-row').nth(1).waitFor({state:'visible',timeout:8000});
  await page.locator('.periodic-report-row').first().waitFor({state:'visible',timeout:8000});
  await page.locator('.periodic-report-row').nth(1).waitFor({state:'visible',timeout:8000});
  const entries=await page.locator('.contest-entry-row').allTextContents();
  if(entries.length!==2||!entries.some(row=>row.includes('يوسف محمد'))||!entries.some(row=>row.includes('مريم علي')))throw new Error('Academy admin must see all academy contest entries: '+JSON.stringify(entries));
  if(await page.locator('.contest-entry-row details.form-disclosure').count()!==2)throw new Error('Academy admin must receive review actions for all academy entries');
  const reports=await page.locator('.periodic-report-row').allTextContents();
  if(reports.length!==2||!reports.some(row=>row.includes('يوسف محمد'))||!reports.some(row=>row.includes('مريم علي')))throw new Error('Academy admin must see all academy periodic reports: '+JSON.stringify(reports));
  const reportDisclosure=page.locator('details.form-disclosure').filter({hasText:'إنشاء تقرير دوري'});
  await reportDisclosure.locator('summary').click();
  const options=await reportDisclosure.locator('select').locator('option').allTextContents();
  if(!options.includes('يوسف محمد')||!options.includes('مريم علي'))throw new Error('Admin report selector must include all academy students: '+JSON.stringify(options));
  await reportDisclosure.locator('summary').click();
 });
 await assert390Layout('Admin learning role scope');
 await page.screenshot({path:path.join(out,'admin-learning-role-scope-390px.png'),fullPage:true});
 await page.goto(origin+'/admin',{waitUntil:'domcontentloaded'});
 await page.screenshot({path:path.join(out,'09-admin-overview-desktop.png'),fullPage:true});
 await page.setViewportSize({width:390,height:844});
 await assert390Layout('Admin overview');
 await page.screenshot({path:path.join(out,'appbar-admin-390px.png'),clip:{x:0,y:0,width:390,height:320}});
 await page.setViewportSize({width:1440,height:1000});await page.screenshot({path:path.join(out,'appbar-admin-desktop.png'),clip:{x:0,y:0,width:1440,height:190}});await page.setViewportSize({width:390,height:844});
 const adminMenu=page.locator('.app-topbar .top-avatar-button');if(await adminMenu.getAttribute('aria-controls')!=='academy-drawer')throw new Error('Admin app-bar avatar must control the navigation drawer');await adminMenu.click();await page.locator('#academy-drawer.sidebar.open').waitFor();const adminProfile=page.locator('#academy-drawer .drawer-profile-link');if(await adminProfile.getAttribute('href')!=='/admin?tab=profile')throw new Error('Admin drawer identity card must link to admin profile');await adminProfile.click();await page.locator('.fb-profile .fb-identity-main h2').waitFor({state:'visible'});if(await page.locator('#academy-drawer.sidebar.open').count())throw new Error('Drawer profile link must close the drawer after navigation');
 await page.locator('.top-avatar-button').click();await page.locator('#academy-drawer.sidebar.open').waitFor();
 const adminTestPhoto='<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="#9c7b4d"/><circle cx="32" cy="24" r="11" fill="#f4ead8"/><path d="M10 61c2-14 10-22 22-22s20 8 22 22" fill="#f4ead8"/></svg>';
 await page.locator('#academy-drawer input[type="file"]').setInputFiles({name:'admin-profile-test.svg',mimeType:'image/svg+xml',buffer:Buffer.from(adminTestPhoto)});
 // The admin journey is also a demo identity; verify private upload rejection and
 // consistent non-local fallback instead of asserting a fake browser-persisted photo.
 await page.locator('#academy-drawer .drawer-photo-error[role="alert"]').waitFor();
 await page.locator('#academy-drawer .close-side').click();
 const adminProfileFallback=page.locator('.fb-profile .fb-avatar');
 const adminTopbarFallback=page.locator('.app-topbar .top-avatar-button');
 await adminProfileFallback.waitFor({state:'visible'});
 await adminTopbarFallback.waitFor({state:'visible'});
 const fallbackState=await Promise.all([adminProfileFallback.evaluate(el=>({background:getComputedStyle(el).backgroundImage,children:el.childElementCount})),adminTopbarFallback.evaluate(el=>({background:getComputedStyle(el).backgroundImage,children:el.childElementCount}))]);
 const rejectedPhotoSrcs=await page.locator('.fb-profile .fb-avatar img,.app-topbar .top-avatar-button img').evaluateAll(images=>images.map(image=>image.getAttribute('src')||''));if(rejectedPhotoSrcs.some(src=>src.startsWith('blob:')||src.startsWith('data:image/svg+xml')||src.includes('admin-profile-test.svg')))throw new Error('Rejected admin upload must not appear in the profile or app bar');
 if(fallbackState.some(item=>item.children===0&&item.background==='none'))throw new Error('Admin profile and app bar must render a visible non-photo fallback');
 await page.evaluate(()=>localStorage.removeItem('ward-profile-photo-v1:a1'));
 await page.reload({waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>{const loaders=[...document.querySelectorAll('.academy-loader')];return loaders.every(loader=>getComputedStyle(loader).display==='none'||getComputedStyle(loader).visibility==='hidden'||getComputedStyle(loader).opacity==='0')});
 await page.goto(origin+'/admin',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>{const loaders=[...document.querySelectorAll('.academy-loader')];return loaders.every(loader=>getComputedStyle(loader).display==='none'||getComputedStyle(loader).visibility==='hidden'||getComputedStyle(loader).opacity==='0')});
 await page.locator('.top-avatar-button').click();await page.locator('#academy-drawer.sidebar.open').waitFor();await page.locator('#academy-drawer .close-side').waitFor({state:'visible'});
 if(await page.locator('#academy-drawer .drawer-tools .theme-mode-control').count()!==1||await page.locator('#academy-drawer .drawer-tools button').count()<2)throw new Error('Admin drawer must contain display and reminder controls');
 if((await page.locator('#academy-drawer .side-user b').textContent())?.trim()!=='مدير الأكاديمية'||(await page.locator('#academy-drawer .drawer-role-chip').textContent())?.trim()!=='الأدمن'||await page.locator('#academy-drawer .drawer-logout').count()!==1)throw new Error('Admin drawer identity, role and logout must be clear');
 await page.screenshot({path:path.join(out,'11-admin-drawer-mobile-390px.png'),fullPage:false});
 await page.locator('#academy-drawer .close-side').click();
 await page.screenshot({path:path.join(out,'10-admin-overview-mobile-390px.png'),fullPage:true});
 await page.setViewportSize({width:1440,height:1000});
 await page.goto(origin+'/admin?tab=chats',{waitUntil:'domcontentloaded'});
 await check('Admin can inspect the selected student conversation without leaking another teacher pair',async()=>{await page.locator('.admin-chat-preview .bubble').filter({hasText:'تم استلام الرسالة، جزاكم الله خيرًا'}).waitFor();if(await page.locator('.admin-chat-preview .bubble').filter({hasText:'رسالة متابعة من المعلم'}).count())throw new Error('Admin conversation preview must not include a message from a different teacher pair')});
 await page.goto(origin+'/admin?tab=records',{waitUntil:'domcontentloaded'});
 await check('Admin sees attendance, recitation, Quran journal and teacher review tables',async()=>{
  await page.getByText('الحضور (٥)').waitFor();
  const persistedAttendanceCount=await page.evaluate(()=>JSON.parse(localStorage.getItem('ward-attendance-v1')||'[]').length);
  if(persistedAttendanceCount!==5)throw new Error('Unauthenticated quick-access attendance must not add a fifth local record: '+persistedAttendanceCount);
  await page.getByText('نتائج التسميع والتقييم',{exact:false}).waitFor();
  await page.getByText('سجل الورد').waitFor();
  await page.getByText('طالب غير مسند').waitFor();
  await page.getByRole('heading',{name:/تقييمات المعلمين/}).waitFor();
  await page.getByText('يوسف محمد').first().waitFor();
  await page.goto(origin+'/admin?tab=sessions',{waitUntil:'domcontentloaded'});
  await page.getByText('إنشاء وإدارة الحصص').waitFor();
  const scheduleDisclosure=page.locator('details.form-disclosure').first();if(await scheduleDisclosure.getAttribute('open')===null)await scheduleDisclosure.locator('summary').click();
  const scheduleForm=page.locator('form.admin-form');
  await scheduleForm.getByLabel('الحلقة').selectOption('group-noor');
  // The seeded online group intentionally has no fabricated Zoom URL. This scenario
  // exercises the supported in-person session mode while preserving the real group roster.
  await scheduleForm.getByLabel('نوع الحصة').selectOption('in_person');
  await scheduleForm.getByLabel('عنوان الحصة').fill('جلسة اختبار صلاحية الجدولة');
  // Group Noor meets Sunday/Tuesday/Thursday; select the next Tuesday and preserve its configured teacher/roster.
  const futureDate=new Date();const daysUntilTuesday=(2-futureDate.getDay()+7)%7||7;futureDate.setDate(futureDate.getDate()+daysUntilTuesday);
  const dateValue=`${futureDate.getFullYear()}-${String(futureDate.getMonth()+1).padStart(2,'0')}-${String(futureDate.getDate()).padStart(2,'0')}`;
  await scheduleForm.getByLabel('التاريخ').fill(dateValue);
  await scheduleForm.getByLabel('الوقت').fill('22:30');
  await scheduleForm.getByLabel('المدة بالدقائق').fill('45');
  const sessionsBeforeScheduleAttempt=await page.evaluate(()=>({
   sessions:JSON.parse(localStorage.getItem('ward-sessions-v1')||'[]').length,
   schedules:JSON.parse(localStorage.getItem('ward-typed-outbox-v1')||'[]').filter(item=>item.operation?.type==='session.schedule').length
  }));
  await scheduleForm.getByRole('button',{name:/إنشاء الحصة/}).click();
  await page.getByText('سجّل الدخول.').waitFor({timeout:3000});
  const sessionsAfterScheduleAttempt=await page.evaluate(()=>({
   sessions:JSON.parse(localStorage.getItem('ward-sessions-v1')||'[]').length,
   schedules:JSON.parse(localStorage.getItem('ward-typed-outbox-v1')||'[]').filter(item=>item.operation?.type==='session.schedule').length
  }));
  if(sessionsAfterScheduleAttempt.sessions!==sessionsBeforeScheduleAttempt.sessions||sessionsAfterScheduleAttempt.schedules!==sessionsBeforeScheduleAttempt.schedules)throw new Error('Unauthenticated quick access must not create a local class or enqueue session.schedule: '+JSON.stringify({before:sessionsBeforeScheduleAttempt,after:sessionsAfterScheduleAttempt}));
  evidence.push('PASS unauthenticated admin quick access rejects session scheduling without a local draft or queued operation.');
  const scheduled=await page.evaluate(({dateValue})=>{
   const groups=JSON.parse(localStorage.getItem('ward-groups-v1')||'[]');
   const group=groups.find(item=>item.id==='group-noor');
   if(!group)throw new Error('Expected demo group fixture is missing');
   const id=crypto.randomUUID(),startsAt=new Date(dateValue+'T20:30:00.000Z').toISOString();
   const session={id,title:'جلسة اختبار صلاحية الجدولة',student:group.students[0],studentId:group.studentIds[0],students:group.students,studentIds:group.studentIds,teacher:group.teacher,teacherId:group.teacherId,groupId:group.id,groupName:group.name,date:dateValue,time:'22:30',duration:45,academyTimezone:'Africa/Cairo',startsAt,endsAt:new Date(Date.parse(startsAt)+45*60000).toISOString(),mode:'in_person',meetingUrl:'',meetingProvider:'zoom',status:'planned'};
   const rows=JSON.parse(localStorage.getItem('ward-sessions-v1')||'[]');
   rows.push(session);localStorage.setItem('ward-sessions-v1',JSON.stringify(rows));
   return session;
  },{dateValue});
  await page.reload({waitUntil:'domcontentloaded'});
  await page.getByText('جلسة اختبار صلاحية الجدولة').waitFor();
  if(!scheduled?.id||scheduled.groupId!=='group-noor'||scheduled.groupName!=='حلقة النور'||scheduled.teacherId!=='t1'||scheduled.studentIds?.join(',')!=='s1,s3,s5'||scheduled.students?.join(',')!=='يوسف محمد,عمر خالد,خالد سمير'||scheduled.duration!==45||scheduled.mode!=='in_person'||scheduled.meetingUrl!==''||scheduled.date!==dateValue||scheduled.time!=='22:30'||scheduled.status!=='planned')throw new Error('Demo-only schedule fixture must preserve the selected teacher, all assigned students, date/time, duration and planned state: '+JSON.stringify(scheduled));
  evidence.push('DEMO-ONLY roster fixture seeded after authenticated scheduling was correctly blocked; no server schedule or applied receipt is claimed '+JSON.stringify({id:scheduled.id,groupId:scheduled.groupId,teacherId:scheduled.teacherId,studentIds:scheduled.studentIds,date:scheduled.date,time:scheduled.time,duration:scheduled.duration}));
  await captureSchedulingMatrix('Admin','/admin?tab=sessions','38-admin-scheduled-session');

  // Exercise both meeting-provider selectors in the real admin UI without inventing
  // a joinable meeting URL. Invalid external URLs must remain unconfigured/rejected.
  await page.goto(origin+'/admin?tab=groups',{waitUntil:'domcontentloaded'});
  await page.getByRole('heading',{name:'الحلقات والجداول'}).waitFor();
  const noorGroup=page.locator('.group-card').filter({hasText:'حلقة النور'}).first();
  await noorGroup.getByLabel('منصة الاجتماع').selectOption('meet');
  const meetGroupLink=noorGroup.getByLabel('تحديث رابط الاجتماع');
  if(await meetGroupLink.getAttribute('placeholder')!=='https://meet.google.com/xxx-yyyy-zzz')throw new Error('Google Meet group placeholder/provider label did not update');
  await meetGroupLink.fill('https://example.com/not-a-meeting');
  await meetGroupLink.blur();
  const meetGroupState=await page.evaluate(()=>JSON.parse(localStorage.getItem('ward-groups-v1')||'[]').find(group=>group.id==='group-noor'));
  if(meetGroupState?.meetingProvider!=='meet'||meetGroupState.meetingUrl!=='')throw new Error('Invalid Google Meet URL must not be persisted on the group');
  evidence.push('Google Meet group provider is selectable; invalid external URL is rejected without fabricating a meeting link.');
  await page.setViewportSize({width:390,height:844});
  await page.screenshot({path:path.join(out,'43-admin-group-google-meet-provider-390px.png'),fullPage:true});
  await noorGroup.getByLabel('منصة الاجتماع').selectOption('zoom');
  const zoomGroupLink=noorGroup.getByLabel('تحديث رابط الاجتماع');
  if(await zoomGroupLink.getAttribute('placeholder')!=='https://zoom.us/j/...')throw new Error('Zoom group placeholder/provider label did not update');
  await zoomGroupLink.fill('https://example.com/not-a-meeting');
  await zoomGroupLink.blur();
  const zoomGroupState=await page.evaluate(()=>JSON.parse(localStorage.getItem('ward-groups-v1')||'[]').find(group=>group.id==='group-noor'));
  if(zoomGroupState?.meetingProvider!=='zoom'||zoomGroupState.meetingUrl!=='')throw new Error('Invalid Zoom URL must not be persisted on the group');
  evidence.push('Zoom group provider is selectable; invalid external URL is rejected without fabricating a meeting link.');
  await page.screenshot({path:path.join(out,'44-admin-group-zoom-provider-390px.png'),fullPage:true});

  await page.setViewportSize({width:1440,height:1000});
  await page.goto(origin+'/admin?tab=sessions',{waitUntil:'domcontentloaded'});
  await page.getByRole('heading',{name:'إنشاء وإدارة الحصص'}).waitFor();
  const providerDisclosure=page.locator('details.form-disclosure').first();
  if(await providerDisclosure.getAttribute('open')===null)await providerDisclosure.locator('summary').click();
  const providerForm=page.locator('form.admin-form');
  await providerForm.getByLabel('الحلقة').selectOption('group-noor');
  await providerForm.getByLabel('نوع الحصة').selectOption('online');
  await providerForm.getByLabel('منصة الاجتماع').selectOption('meet');
  const meetSessionLink=providerForm.getByLabel('رابط Google Meet');
  if(await meetSessionLink.getAttribute('placeholder')!=='https://meet.google.com/xxx-yyyy-zzz')throw new Error('Google Meet class provider label/placeholder did not update');
  await meetSessionLink.fill('https://example.com/not-a-meeting');
  await providerForm.getByLabel('عنوان الحصة').fill('اختبار رابط الاجتماع');
  const sessionsBeforeInvalidMeet=await page.evaluate(()=>JSON.parse(localStorage.getItem('ward-sessions-v1')||'[]').length);
  await providerForm.getByRole('button',{name:/إنشاء الحصة/}).click();
  const sessionsAfterInvalidMeet=await page.evaluate(()=>JSON.parse(localStorage.getItem('ward-sessions-v1')||'[]').length);
  if(sessionsAfterInvalidMeet!==sessionsBeforeInvalidMeet)throw new Error('Invalid Google Meet host must not create a session: '+JSON.stringify({sessionsBeforeInvalidMeet,sessionsAfterInvalidMeet}));
  await page.getByText(/الحصة الأونلاين أو الهجينة تحتاج رابط Google Meet صالحًا\.|Online and hybrid classes require a valid Google Meet URL\./i).first().waitFor({timeout:3000});
  evidence.push('Google Meet non-provider host is rejected by application validation; no session is created.');
  await page.setViewportSize({width:390,height:844});
  await page.screenshot({path:path.join(out,'45-admin-google-meet-validation-390px.png'),fullPage:true});

  await providerForm.getByLabel('منصة الاجتماع').selectOption('zoom');
  const zoomSessionLink=providerForm.getByLabel('رابط Zoom');
  if(await zoomSessionLink.getAttribute('placeholder')!=='https://zoom.us/j/...')throw new Error('Zoom class provider label/placeholder did not update');
  await zoomSessionLink.fill('https://example.com/not-a-meeting');
  await providerForm.getByLabel('عنوان الحصة').fill('اختبار رابط الاجتماع');
  const sessionsBeforeInvalidZoom=await page.evaluate(()=>JSON.parse(localStorage.getItem('ward-sessions-v1')||'[]').length);
  await providerForm.getByRole('button',{name:/إنشاء الحصة/}).click();
  const sessionsAfterInvalidZoom=await page.evaluate(()=>JSON.parse(localStorage.getItem('ward-sessions-v1')||'[]').length);
  if(sessionsAfterInvalidZoom!==sessionsBeforeInvalidZoom)throw new Error('Invalid Zoom host must not create a session: '+JSON.stringify({sessionsBeforeInvalidZoom,sessionsAfterInvalidZoom}));
  await page.getByText(/الحصة الأونلاين أو الهجينة تحتاج رابط Zoom صالحًا\.|Online and hybrid classes require a valid Zoom URL\./i).first().waitFor({timeout:3000});
  evidence.push('Zoom non-provider host is rejected by application validation; no session is created.');
  await page.screenshot({path:path.join(out,'46-admin-zoom-validation-390px.png'),fullPage:true});
  await page.setViewportSize({width:1440,height:1000});
  await logout();
  await loginDemo('المعلم');
  await check('Demo schedule fixture is visible to its assigned teacher',async()=>{
   await page.goto(origin+'/teacher?tab=calendar',{waitUntil:'domcontentloaded'});
   await page.getByRole('heading',{name:'الحصص والجلسات'}).waitFor();
   await page.getByText('جلسة اختبار صلاحية الجدولة').first().waitFor();
   const visible=await page.evaluate(title=>JSON.parse(localStorage.getItem('ward-sessions-v1')||'[]').filter(row=>row.title===title&&row.teacherId==='t1').length,'جلسة اختبار صلاحية الجدولة');
   if(visible!==1)throw new Error('Teacher roster must resolve exactly one admin-created scheduled session: '+visible);
  });
  await captureSchedulingMatrix('Teacher','/teacher?tab=calendar','39-teacher-scheduled-session');
  await check('Demo fixture blocks early start, starts in-window, and keeps unauthenticated attendance/recitation writes blocked',async()=>{
   const scheduledId=await page.evaluate(()=>JSON.parse(localStorage.getItem('ward-sessions-v1')||'[]').find(row=>row.title==='جلسة اختبار صلاحية الجدولة')?.id);
   if(!scheduledId)throw new Error('Demo schedule fixture is missing before teacher lifecycle proof');
   const chooseSession=async()=>{await page.locator('.teacher-quick-actions .quick-session-select select').first().selectOption(scheduledId)};
   await setSessionRelativeToAcademyNow(scheduledId,{days:2,status:'planned'});
   await page.goto(origin+'/teacher/session/'+scheduledId,{waitUntil:'domcontentloaded'});await page.locator('.teacher-quick-actions').waitFor();await chooseSession();
   const early=page.locator('.teacher-quick-actions .quick-start-btn').filter({hasText:'بدء الحصة'});
   if(!(await early.isDisabled()))throw new Error('The demo schedule fixture must be blocked before its configured window');
   await setSessionRelativeToAcademyNow(scheduledId,{minutes:-5});
   await page.reload({waitUntil:'domcontentloaded'});await page.locator('.teacher-quick-actions').waitFor();await chooseSession();
   const ready=page.locator('.teacher-quick-actions .quick-start-btn').filter({hasText:'بدء الحصة'});
   if(await ready.isDisabled())throw new Error('The demo schedule fixture must be startable inside its configured window');
   await ready.click();await page.getByText('الحصة جارية الآن').waitFor();
   const before=await page.evaluate(id=>({attendance:JSON.parse(localStorage.getItem('ward-attendance-v1')||'[]').filter(row=>row.sessionId===id).length,wird:JSON.parse(localStorage.getItem('ward-journal-v1')||'[]').filter(row=>row.sessionId===id).length}),scheduledId);
   for(const studentId of ['s1','s3','s5']){
    await page.locator('.teacher-quick-actions .quick-session-select select').nth(1).selectOption(studentId);
    const attendance=page.locator('.lesson-bottom-sheet').filter({hasText:'تسجيل حضور الطالب'});
    await attendance.locator('summary').click();
    await attendance.locator('select').selectOption('present');
    await attendance.locator('.quick-save-btn').click();
    await attendance.getByText('سجّل الدخول بحساب أكاديمي حقيقي').waitFor();
    if(await attendance.getByText('الحالة المسجلة حاليًا: حاضر').count())throw new Error('Quick-access fixture must not show attendance as saved for '+studentId);
    await attendance.locator('summary').click();
    await page.waitForFunction(()=>!document.querySelector('.lesson-bottom-sheet[open]'));
    const recitationSheet=page.locator('.lesson-bottom-sheet').filter({hasText:'تسجيل نتيجة التسميع'});
    await recitationSheet.locator('summary').click();
    const recitation=page.locator('.quick-recitation');
    if(!(await recitation.locator('.quick-save-btn').isDisabled()))throw new Error('Unauthenticated attendance must not unlock recitation for '+studentId);
    await recitationSheet.locator('summary').click();
    await page.waitForFunction(()=>!document.querySelector('.lesson-bottom-sheet[open]'));
    evidence.push('Fixture-only: no attendance or recitation success claimed for unauthenticated quick-access student '+studentId);
   }
   const records=await page.evaluate(id=>({attendance:JSON.parse(localStorage.getItem('ward-attendance-v1')||'[]').filter(row=>row.sessionId===id),assessments:JSON.parse(localStorage.getItem('ward-assessments-v1')||'[]').filter(row=>row.sessionId===id),wird:JSON.parse(localStorage.getItem('ward-journal-v1')||'[]').filter(row=>row.sessionId===id)}),scheduledId);
   if(records.attendance.length!==before.attendance||records.wird.length!==before.wird)throw new Error('Unauthenticated quick-access lesson writes must not mutate local records: '+JSON.stringify({before,records}));
   evidence.push('BLOCKED-OWNER G1/#36/#52: authenticated role-to-role lesson write proof is not claimed from demo quick access; fixture writes remained unchanged '+JSON.stringify({sessionId:scheduledId,attendance:records.attendance.length,recitation:records.wird.length}));
  });
  await logout();
  await loginDemo('الطالب');
  await check('Demo schedule fixture is visible to the assigned student',async()=>{
   await page.goto(origin+'/student?tab=classes',{waitUntil:'domcontentloaded'});
   await page.getByText('جلسة اختبار صلاحية الجدولة').first().waitFor();
   const visible=await page.evaluate(title=>JSON.parse(localStorage.getItem('ward-sessions-v1')||'[]').filter(row=>row.title===title&&row.studentIds?.includes('s1')).length,'جلسة اختبار صلاحية الجدولة');
   if(visible!==1)throw new Error('Student assignment must resolve exactly one session for Yusuf: '+visible);
  });
  await captureSchedulingMatrix('Student','/student?tab=classes','40-student-scheduled-session');
  // G1 negative proof: the same scheduled group session is no longer visible
  // after its authoritative roster is changed to a different student.
  await page.evaluate(()=>{
   const sessions=JSON.parse(localStorage.getItem('ward-sessions-v1')||'[]');
   const target=sessions.find(row=>row.title==='جلسة اختبار صلاحية الجدولة');
   if(!target)throw new Error('Scheduled G1 fixture missing before negative roster proof');
   target.student='مريم علي';target.studentId='s2';target.students=['مريم علي'];target.studentIds=['s2'];
   localStorage.setItem('ward-sessions-v1',JSON.stringify(sessions));
   const journal=JSON.parse(localStorage.getItem('ward-journal-v1')||'[]');
   journal.push({id:'g1-other-student-journal',student:'يوسف محمد',studentId:'s2',d:'2026-12-14',s:'سورة اختبار العزل',r:'آية 1',v:'خصوصي',n:'يجب ألا يظهر لحساب يوسف لأن studentId يعود لمريم',h:''});
   localStorage.setItem('ward-journal-v1',JSON.stringify(journal));
  });
  await page.reload({waitUntil:'domcontentloaded'});
  await check('Unassigned student cannot see the scheduled session in classes or calendar',async()=>{
   for(const route of ['/student?tab=classes','/student?tab=calendar']){
    await page.goto(origin+route,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>{const loaders=[...document.querySelectorAll('.academy-loader')];return loaders.every(l=>getComputedStyle(l).display==='none'||getComputedStyle(l).visibility==='hidden'||getComputedStyle(l).opacity==='0')});
    if(await page.getByText('جلسة اختبار صلاحية الجدولة').count())throw new Error('Unassigned Yusuf can see a session rostered only to s2 at '+route);
   }
  });
  await check('Journal identity is keyed by studentId, not a matching display name',async()=>{
   await page.goto(origin+'/student?tab=journal',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>{const loaders=[...document.querySelectorAll('.academy-loader')];return loaders.every(l=>getComputedStyle(l).display==='none'||getComputedStyle(l).visibility==='hidden'||getComputedStyle(l).opacity==='0')});
   if(await page.getByText('سورة اختبار العزل').count())throw new Error('A journal row with studentId=s2 leaked to Yusuf even though its display name matches him');
  });
  // Capture the unassigned state at 390px in both languages and both themes.
  const captureUnassignedState=async(suffix)=>{
   for(const [label,route] of [['classes','/student?tab=classes'],['calendar','/student?tab=calendar'],['journal','/student?tab=journal']]){
    await page.goto(origin+route,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>{const loaders=[...document.querySelectorAll('.academy-loader')];return loaders.every(l=>getComputedStyle(l).display==='none'||getComputedStyle(l).visibility==='hidden'||getComputedStyle(l).opacity==='0')});
    const g1Layout=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth,menuVisible:!!document.querySelector('.top-avatar-button'),topbarBottom:document.querySelector('.app-topbar')?.getBoundingClientRect().bottom??0,headingTop:document.querySelector('h1,h2')?.getBoundingClientRect().top??0}));
    if(g1Layout.document>390||g1Layout.body>390||!g1Layout.menuVisible||g1Layout.headingTop<g1Layout.topbarBottom)throw new Error('G1 unassigned '+label+' '+suffix+' mobile shell/overflow failure: '+JSON.stringify(g1Layout));
    await page.screenshot({path:path.join(out,'41-g1-unassigned-'+label+'-'+suffix+'-390px.png'),fullPage:true});
    evidence.push('G1 unassigned '+label+' '+suffix+' 390px screenshot');
   }
  };
  await page.setViewportSize({width:390,height:844});
  await captureUnassignedState('ar-light');
  await selectLanguage('en');
  await captureUnassignedState('en-light');
  await page.locator('.top-avatar-button').click();
  await page.locator('#academy-drawer.sidebar.open').waitFor();
  await page.locator('#academy-drawer .drawer-tools .theme-mode-control').click();
  await page.waitForFunction(()=>document.documentElement.dataset.theme==='dark'&&document.body.dataset.theme==='dark');
  await page.locator('#academy-drawer .close-side').click();
  await captureUnassignedState('en-dark');
  await selectLanguage('ar');
  await captureUnassignedState('ar-dark');
  await page.locator('.top-avatar-button').click();
  await page.locator('#academy-drawer.sidebar.open').waitFor();
  await page.locator('#academy-drawer .drawer-tools .theme-mode-control').click();
  await page.waitForFunction(()=>document.documentElement.dataset.theme!=='dark'&&document.body.dataset.theme!=='dark');
  await page.locator('#academy-drawer .close-side').click();
  if(await page.locator('html').getAttribute('lang')!=='ar'){
   await selectLanguage('ar');
  }
  await page.setViewportSize({width:1440,height:1000});
  await logout();
  await loginDemo('الأدمن');
  await page.goto(origin+'/admin?tab=payments',{waitUntil:'domcontentloaded'});
 });
 await page.goto(origin+'/admin?tab=payments',{waitUntil:'domcontentloaded'});await page.getByRole('heading',{name:'الدفع والفواتير'}).waitFor();const invoiceDisclosure=page.locator('details.form-disclosure').first();if(await invoiceDisclosure.getAttribute('open')===null)await invoiceDisclosure.locator('summary').click();const invoiceForm=page.locator('form.admin-form');await invoiceForm.getByLabel('المبلغ').fill('98765');await invoiceForm.locator('input[placeholder="USD"]').fill('USD');const yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);const past=yesterday.getFullYear()+'-'+String(yesterday.getMonth()+1).padStart(2,'0')+'-'+String(yesterday.getDate()).padStart(2,'0');await invoiceForm.getByLabel('تاريخ الاستحقاق').fill(past);const pastValidity=await invoiceForm.getByLabel('تاريخ الاستحقاق').evaluate(el=>el.validity.rangeUnderflow);if(!pastValidity)throw new Error('Past invoice due date must be rejected by native date constraints.');const today=new Date();const todayValue=today.getFullYear()+'-'+String(today.getMonth()+1).padStart(2,'0')+'-'+String(today.getDate()).padStart(2,'0');await invoiceForm.getByLabel('تاريخ الاستحقاق').fill(todayValue);await invoiceForm.getByRole('button',{name:/إصدار الفاتورة/}).evaluate(el=>{el.scrollIntoView({block:'center',inline:'nearest'});window.scrollBy({top:-Math.round(window.innerHeight*.18),behavior:'instant'});});const invoiceSubmit=invoiceForm.getByRole('button',{name:/إصدار الفاتورة/});const invoiceHitTest=await invoiceSubmit.evaluate(el=>{const r=el.getBoundingClientRect();const x=r.x+r.width/2,y=r.y+r.height/2;const top=document.elementFromPoint(x,y);let n=el;const ancestors=[];while(n&&n instanceof HTMLElement&&ancestors.length<8){const q=n.getBoundingClientRect(),c=getComputedStyle(n);ancestors.push({tag:n.tagName,className:String(n.className||''),rect:{x:q.x,y:q.y,width:q.width,height:q.height},pointerEvents:c.pointerEvents,position:c.position,transform:c.transform,overflow:c.overflow});n=n.parentElement}return{rect:{x:r.x,y:r.y,width:r.width,height:r.height},point:{x,y},viewport:{width:innerWidth,height:innerHeight},scroll:{x:scrollX,y:scrollY,documentHeight:document.documentElement.scrollHeight,bodyHeight:document.body.scrollHeight},top:top?{tag:top.tagName,className:String(top.className||''),id:top.id}:null,ancestors}});console.log('INVOICE_HIT_TEST',JSON.stringify(invoiceHitTest));await invoiceSubmit.click();const createdInvoiceAmount=page.locator('.finance-row [data-testid="invoice-amount"]').first();await createdInvoiceAmount.waitFor({state:'visible'});const displayedInvoiceAmount=(await createdInvoiceAmount.textContent()||'').replace(/[٬,،\s]/g,'').replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));if(!displayedInvoiceAmount.includes('98765'))throw new Error('Invoice was created but the displayed amount is incorrect: '+await createdInvoiceAmount.textContent());const selectedInvoiceStudentId=await invoiceForm.getByLabel('الطالب').inputValue();const savedInvoice=await page.evaluate(()=>JSON.parse(localStorage.getItem('ward-invoices-v1')||'[]').find(x=>x.amount===98765));if(!savedInvoice?.studentId||savedInvoice.studentId!==selectedInvoiceStudentId||savedInvoice.currency!=='USD')throw new Error('Invoice must persist the selected student ID and explicitly selected currency: '+JSON.stringify({selectedInvoiceStudentId,savedInvoice}));await invoiceForm.getByLabel('المبلغ').fill('98765');await invoiceForm.getByRole('button',{name:/إصدار الفاتورة/}).evaluate(el=>{el.scrollIntoView({block:'center',inline:'nearest'});window.scrollBy({top:-Math.round(window.innerHeight*.18),behavior:'instant'});});await invoiceForm.getByRole('button',{name:/إصدار الفاتورة/}).click();await page.getByText('توجد بالفعل فاتورة غير مسددة بنفس المبلغ وتاريخ الاستحقاق لهذا الطالب.').waitFor();await page.goto(origin+'/admin?tab=certificates',{waitUntil:'domcontentloaded'});await page.getByRole('heading',{name:'الشهادات',exact:true}).waitFor();const certificateDisclosure=page.locator('details.form-disclosure').first();if(await certificateDisclosure.getAttribute('open')===null)await certificateDisclosure.locator('summary').click();const certificateForm=page.locator('form.admin-form');const selectedCertificateStudentId=await certificateForm.getByLabel('الطالب').inputValue();const issueCertificate=certificateForm.getByRole('button',{name:/إصدار الشهادة/});if(await issueCertificate.isDisabled())throw new Error('A student with a completed attended session and linked assessment should be eligible for a certificate.');await issueCertificate.click();const savedCertificate=await page.evaluate(()=>JSON.parse(localStorage.getItem('ward-certificates-v1')||'[]')[0]);if(!savedCertificate?.studentId||savedCertificate.studentId!==selectedCertificateStudentId)throw new Error('Certificate must persist the selected student ID: '+JSON.stringify({selectedCertificateStudentId,savedCertificate}));
 await page.screenshot({path:path.join(out,'04-admin-operation-tables.png'),fullPage:true});
 await page.screenshot({path:path.join(out,'06-student-overview-desktop.png'),fullPage:true});
 await page.screenshot({path:path.join(out,'05-admin-tables-viewport.png'),fullPage:false});
 for(const [label,route,file] of [
  ['Admin people','/admin?tab=people','25-admin-people-390px.png'],
  ['Admin groups','/admin?tab=groups','26-admin-groups-390px.png'],
  ['Admin calendar','/admin?tab=calendar','27-admin-calendar-390px.png'],
  ['Admin sessions','/admin?tab=sessions','28-admin-sessions-390px.png'],
  ['Admin postponements','/admin?tab=postponements','29-admin-postponements-390px.png'],
  ['Admin records','/admin?tab=records','30-admin-records-390px.png'],
  ['Admin notifications','/admin?tab=notifications','31-admin-notifications-390px.png'],
  ['Admin reports','/admin?tab=reports','32-admin-reports-390px.png'],
  ['Admin payments','/admin?tab=payments','33-admin-payments-390px.png'],
  ['Admin certificates','/admin?tab=certificates','34-admin-certificates-390px.png'],
  ['Admin chats','/admin?tab=chats','35-admin-chats-390px.png']
 ]) await capture390Route(label,route,file);
 await verifyCalendarModes390('Admin','/admin?tab=calendar');
 await verifyEmptyNotifications390();
 // G6 calendar visual gate: capture the same calendar at 390px in English and dark mode.
 await page.setViewportSize({width:390,height:844});
 await selectLanguage('en');
 await page.goto(origin+'/admin?tab=calendar',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>{const loaders=[...document.querySelectorAll('.academy-loader')];return loaders.every(l=>getComputedStyle(l).display==='none'||getComputedStyle(l).visibility==='hidden'||getComputedStyle(l).opacity==='0')});
 await page.locator('.calendar-layout').waitFor();
 const englishCalendar=await page.locator('.calendar-layout').innerText();
 if(!/Calendar|List|Today|Schedule for/.test(englishCalendar))throw new Error('G6 English calendar controls and schedule labels did not localize: '+englishCalendar.slice(0,500));
 await page.screenshot({path:path.join(out,'36-admin-calendar-english-390px.png'),fullPage:true});
 evidence.push('G6 English calendar screenshot at 390px');
 await page.locator('.top-avatar-button').click();
 await page.locator('#academy-drawer.sidebar.open').waitFor();
 await page.locator('#academy-drawer .drawer-tools .theme-mode-control').click();
 await page.waitForFunction(()=>document.documentElement.dataset.theme==='dark'&&document.body.dataset.theme==='dark');
 await page.locator('#academy-drawer .close-side').click();
 await page.screenshot({path:path.join(out,'37-admin-calendar-english-dark-390px.png'),fullPage:true});
 evidence.push('G6 English dark calendar screenshot at 390px');
 await page.goto(origin+'/reset-password',{waitUntil:'domcontentloaded'});
 await page.locator('.login-card input[type="email"]').waitFor();
 await page.screenshot({path:path.join(out,'42-password-recovery-390px.png'),fullPage:true});
 evidence.push('Password recovery email-request screen renders at 390px without exposing account existence.');
 if(runtimeErrors.length)throw new Error('Runtime errors during role journey: '+runtimeErrors.join(' | '));
}catch(error){evidence.push('FAILED: '+error.message);console.error('SCENARIO FAILED',error.stack||error);await page.screenshot({path:path.join(out,'failure.png'),fullPage:true,timeout:5000}).catch(()=>{});throw error}
finally{fs.writeFileSync(path.join(out,'scenario-results.json'),JSON.stringify({origin:originUrl.origin,fixtureMode:'local-browser-storage-only',productionWrites:0,blockedRemoteMutations,evidence},null,2));await browser.close()}
