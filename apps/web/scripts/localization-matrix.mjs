import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir=path.dirname(fileURLToPath(import.meta.url));
const arabicClassification=JSON.parse(fs.readFileSync(path.join(scriptDir,'localization-visible-arabic-allowlist.json'),'utf8')).classifications;
const englishClassification=JSON.parse(fs.readFileSync(path.join(scriptDir,'localization-visible-english-allowlist.json'),'utf8')).classifications;

const origin=process.env.VISUAL_BASE_URL||'http://127.0.0.1:4173';
const out=path.resolve('artifacts/localization-matrix');
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1});
const page=await context.newPage();
page.setDefaultTimeout(8000);
page.setDefaultNavigationTimeout(12000);
const errors=[];
page.on('pageerror',error=>errors.push(error.message));

const roles=[
 {key:'student',label:'الطالب',labelEn:'Student',home:'/student',routes:[
  ['overview','/student'],['calendar','/student?tab=calendar'],['classes','/student?tab=classes'],
  ['journal','/student?tab=journal'],['evaluations','/student?tab=evaluations'],['chat','/student?tab=chat'],
  ['profile','/student?tab=profile'],['payments','/student?tab=payments'],['certificates','/student?tab=certificates'],['learning','/student/learning']
 ],screens:['overview','calendar','classes','journal','evaluations','chat','profile','payments','certificates','learning']},
 {key:'teacher',label:'المعلم',labelEn:'Teacher',home:'/teacher',routes:[
  ['overview','/teacher'],['calendar','/teacher?tab=calendar'],['students','/teacher?tab=students'],
  ['assessments','/teacher?tab=student-evaluations'],['reviews','/teacher?tab=reviews'],
  ['chat','/teacher?tab=chat'],['profile','/teacher?tab=profile'],['learning','/teacher/learning']
 ],screens:['overview','calendar','students','assessments','reviews','chat','profile','learning']},
 {key:'admin',label:'الأدمن',labelEn:'Admin',home:'/admin',routes:[
  ['overview','/admin'],['people','/admin?tab=people'],['groups','/admin?tab=groups'],
  ['calendar','/admin?tab=calendar'],['sessions','/admin?tab=sessions'],
  ['postponements','/admin?tab=postponements'],['records','/admin?tab=records'],
  ['notifications','/admin?tab=notifications'],['reports','/admin?tab=reports'],
  ['payments','/admin?tab=payments'],['certificates','/admin?tab=certificates'],['chats','/admin?tab=chats'],['learning','/admin/learning']
 ],screens:['overview','people','groups','calendar','sessions','postponements','records','notifications','reports','payments','certificates','chats','learning']}
];

const waitReady=async()=>page.waitForFunction(()=>{
 const loader=document.querySelector('.academy-loader');
 return !loader||getComputedStyle(loader).visibility==='hidden'||getComputedStyle(loader).opacity==='0';
});
const setLanguage=async(lang)=>{
 const current=await page.locator('html').getAttribute('lang');
 if(current!==lang){
  const appToggle=page.locator('.top-translate-toggle');
  if(await appToggle.count()&&await appToggle.isVisible()){
   await appToggle.click();
   const picker=page.locator('.language-popover');
   await picker.waitFor({state:'visible'});
   await picker.getByRole('button',{name:lang==='en'?'English':'العربية'}).click();
  }else{
   // Public login keeps its own immediate language toggle; the authenticated shell requires an explicit choice.
   const publicToggle=page.locator('.public-language-toggle');
   await publicToggle.waitFor({state:'visible'});
   await publicToggle.click();
  }
 }
 await page.waitForFunction(expected=>document.documentElement.lang===expected&&document.documentElement.dir===(expected==='ar'?'rtl':'ltr'),lang);
 // The last role route remains mounted while switching into the next locale. Assert
 // its visible page heading changes immediately, before navigating to the next route.
 if(new URL(page.url()).pathname.endsWith('/learning')){
  const heading=lang==='en'?'Contests, recitations, assignments & reports':'المسابقات والصوتيات والواجبات والتقارير';
  await page.getByRole('heading',{name:heading,exact:true}).waitFor({state:'visible',timeout:5000});
 }
};
const setTheme=async(theme)=>{
 const current=await page.locator('html').evaluate(el=>el.dataset.theme||'light');
 if(current!==theme){
  const menu=page.locator('#academy-drawer');
  if(!(await menu.evaluate(el=>el.classList.contains('open')))) await page.locator('.top-avatar-button').click();
  await page.locator('.theme-mode-control').click();
  await page.waitForFunction(expected=>document.documentElement.dataset.theme===expected,theme);
 }
 const menu=page.locator('#academy-drawer');
 if(await menu.evaluate(el=>el.classList.contains('open'))) await page.locator('.close-side').click();
};
const assertShell=async(label,lang,theme)=>{
 await waitReady();
 const result=await page.evaluate(()=>{
  const top=document.querySelector('.app-topbar');
  const main=document.querySelector('.dashboard-content');
  const controls=['.top-avatar-button','.notification-wrap button','.top-translate-toggle'];
  const missing=controls.filter(s=>!top?.querySelector(s));
  if(top?.querySelector('.mobile-toggle'))missing.push('legacy-mobile-menu');
  const html=document.documentElement;
  return {width:innerWidth,documentWidth:html.scrollWidth,bodyWidth:document.body.scrollWidth,
    lang:html.lang,dir:html.dir,theme:html.dataset.theme,missing,
    appBarOrder:(()=>{const nodes=['.top-avatar-button','.notification-wrap button','.top-translate-toggle'].map(selector=>top?.querySelector(selector));return nodes.every(Boolean)&&nodes[0].compareDocumentPosition(nodes[1])&Node.DOCUMENT_POSITION_FOLLOWING&&nodes[1].compareDocumentPosition(nodes[2])&Node.DOCUMENT_POSITION_FOLLOWING})(),
    overflowingFields:[...document.querySelectorAll('.dashboard-content input,.dashboard-content select,.dashboard-content textarea')]
      .filter(el=>{const r=el.getBoundingClientRect();return r.left < -1||r.right>innerWidth+1||r.width>(el.parentElement?.getBoundingClientRect().width||innerWidth)+1}).length,
    openForms:[...document.querySelectorAll('details.form-disclosure[open]')].length};
 });
 if(result.width!==390||result.documentWidth>390||result.bodyWidth>390||result.lang!==lang||result.dir!==(lang==='ar'?'rtl':'ltr')||result.theme!==theme||result.missing.length||!result.appBarOrder||result.overflowingFields||result.openForms)
  throw new Error(label+' shell/overflow/forms failure: '+JSON.stringify(result));
 return result;
};
const captureDrawer=async(role,lang,theme)=>{
 await page.locator('.top-avatar-button').click();
 const drawer=page.locator('#academy-drawer');
 await page.waitForFunction(()=>{
  const el=document.querySelector('#academy-drawer');
  if(!el?.classList.contains('open')) return false;
  const r=el.getBoundingClientRect();
  return r.width>=200&&r.left>=-1&&r.right<=innerWidth+1;
 });
 const box=await drawer.boundingBox();
 if(!box||box.x < -1||box.x+box.width>391||box.width>391) throw new Error('Drawer outside 390px viewport: '+JSON.stringify(box));
 await page.screenshot({path:path.join(out,'drawer-'+role+'-'+lang+'-'+theme+'.png'),fullPage:true});
 await page.locator('.close-side').click();
};
const visibleArabic=async()=>page.evaluate((classification)=>{
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 const values=[];let node;
 while((node=walker.nextNode())){
  const el=node.parentElement;
  if(!el||el.closest('script,style,svg,code,pre,input,textarea,select,[contenteditable="true"],[hidden],[aria-hidden="true"]'))continue;
  // Text inside a closed disclosure is not visible UI; keep its visible summary.
  const closedDisclosure=el.closest('details:not([open])');
  if(closedDisclosure&&!el.closest('details:not([open]) summary'))continue;
  const style=getComputedStyle(el);
  if(style.display==='none'||style.visibility==='hidden'||!el.getClientRects().length)continue;
  const text=(node.nodeValue||'').trim();
  // Only the two exact, reviewed Wird wordmark fragments are exempt, and only inside the brand component.
  const isScopedWirdBrand=Boolean(el.closest('.app-topbar-brand'))&&
   ((text==='وِرد'&&classification[text]==='wird_brand_wordmark')||
    (text==='أكاديمي'&&classification[text]==='wird_brand_descriptor'));
  if(/[\u0600-\u06FF]/u.test(text)&&!isScopedWirdBrand)values.push(text.slice(0,120));
 }
 return [...new Set(values)].slice(0,80);
},arabicClassification);

const visibleEnglish=async()=>page.evaluate(()=>{
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 const values=[];let node;
 while((node=walker.nextNode())){
  const el=node.parentElement;
  if(!el||el.closest('script,style,svg,code,pre,input,textarea,select,[contenteditable="true"],[hidden],[aria-hidden="true"],.topbar-username,.drawer-username,.topbar-greeting-name,.fb-name-line,.fb-identity-main .fb-name-line h2,.fb-identity-main .profile-username'))continue;
  const closedDisclosure=el.closest('details:not([open])');
  if(closedDisclosure&&!el.closest('details:not([open]) summary'))continue;
  const style=getComputedStyle(el);
  if(style.display==='none'||style.visibility==='hidden'||!el.getClientRects().length)continue;
  const text=(node.nodeValue||'').trim().replace(/\s+/g,' ');
  // Opaque IDs may mix Arabic-Indic digits and Latin hex; they are identifiers, not interface copy.
  if(/[A-Za-z]{2,}/u.test(text)&&!/^(?=.*[A-Za-z])(?=.*[0-9٠-٩])[A-Za-z0-9٠-٩]{8,}$/u.test(text))values.push(text.slice(0,120));
 }
 return [...new Set(values)].slice(0,120);
});
const visibleStateAudit=async()=>page.evaluate(()=>{
 const visible=el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&!el.closest('[aria-hidden="true"]')};
 const emptyStates=[...document.querySelectorAll('.empty')].filter(visible).map(el=>({role:el.getAttribute('role'),title:el.querySelector('b')?.textContent?.trim()||'',description:el.querySelector(':scope > span:last-child')?.textContent?.trim()||''}));
 const errorSurfaces=[...document.querySelectorAll('.error-box,[role="alert"],.workspace-state.is-error')].filter(visible).map(el=>(el.innerText||el.textContent||'').trim()).filter(Boolean);
 const comingSoon=[...document.querySelectorAll('.feature-coming-soon')].filter(visible).map(el=>(el.innerText||el.textContent||'').trim()).filter(Boolean);
 return {emptyStates,errorSurfaces,comingSoon};
});
const audit=[];
// Login is the only intentionally expanded form outside the chat composer.
await page.goto(origin+'/login',{waitUntil:'domcontentloaded'});await waitReady();
const loginForm=page.locator('form').first();
if(!(await loginForm.isVisible())) throw new Error('Login form must remain directly visible (not collapsed).');
await page.screenshot({path:path.join(out,'login-ar-390.png'),fullPage:true});
await setLanguage('en');
if(!(await loginForm.isVisible())) throw new Error('Login form disappeared after switching to English.');
await page.screenshot({path:path.join(out,'login-en-390.png'),fullPage:true});
for(const role of roles){
 const email=role.key==='student'?'youssef@ward.demo':role.key==='teacher'?'ahmed@ward.demo':'admin@ward.demo';
 await page.goto(origin+'/login',{waitUntil:'domcontentloaded'});await waitReady();
 await page.locator('input[type="email"]').fill(email);
 await page.locator('input[type="password"]').fill('ward123');
 await page.locator('.login-card button[type="submit"]').click();
 await page.waitForURL('**'+role.home,{timeout:10000});await waitReady();
 for(const lang of ['ar','en']){
  await setLanguage(lang);
  for(const theme of ['light','dark']){
   await setTheme(theme);
   await captureDrawer(role.key,lang,theme);
   for(const [name,route] of role.routes){
    if(name==='learning'){
     await page.evaluate((language)=>{
      const ar=language==='ar';
      const due=new Date(Date.now()+86400000).toISOString();
      const submittedAt=new Date().toISOString();
      const state=JSON.parse(localStorage.getItem('ward-loop1304-learning-v1')||'{}');
      state.homework=[
       {id:'visual-homework-pending',studentId:'s1',teacherId:'t1',title:ar?'مراجعة سورة الملك':'Review Surah Al-Mulk',instructions:ar?'راجع الآيات ١–٥ واستعد للتسميع.':'Review verses 1–5 and prepare for recitation.',dueAt:due,status:'assigned'},
       {id:'visual-homework-submitted',studentId:'s1',teacherId:'t1',title:ar?'تسميع الآيات ١–٥':'Recitation: verses 1–5',instructions:ar?'أرسل تسجيل التسميع أو ملخصه.':'Submit your recitation recording or a short summary.',dueAt:due,status:'assigned',submission:{id:'visual-submission-001',submissionText:ar?'أتممت تسميع الآيات ١–٥ من سورة الملك.':'I completed reciting verses 1–5 of Surah Al-Mulk.',attachmentUrl:null,submittedAt,status:'submitted',feedback:null}}
      ];
      localStorage.setItem('ward-loop1304-learning-v1',JSON.stringify(state));
     },lang);
    }
    await page.goto(origin+route,{waitUntil:'domcontentloaded'});await waitReady();
    await setTheme(theme);
    const metrics=await assertShell(role.key+'/'+name+'/'+lang+'/'+theme,lang,theme);
    const localeState=await page.evaluate(()=>({document:document.documentElement.lang,body:document.body.lang,stored:localStorage.getItem('ward-language-v1')}));
    if(localeState.document!==lang||localeState.body!==lang||localeState.stored!==lang) throw new Error(role.key+'/'+name+' locale state diverged before content audit: '+JSON.stringify(localeState));
    if(name==='learning'){
     if(role.key==='admin'){
      const homeworkModule=page.locator('.learning-module-card').filter({has:page.getByRole('heading',{name:/الواجبات ومواعيد التسليم|Assignments & due dates/})}).first();
      const homeworkToggle=homeworkModule.getByRole('button').first();
      if(await homeworkToggle.getAttribute('aria-expanded')!=='true') await homeworkToggle.click();
     }
     const expected=lang==='ar'?['مراجعة سورة الملك','تسميع الآيات ١–٥']:['Review Surah Al-Mulk','Recitation: verses 1–5'];
     for(const title of expected) if(await page.getByText(title,{exact:true}).count()===0) throw new Error(role.key+' learning homework fixture is not visible: '+title);
     if(role.key==='student'){
      const pendingCard=page.locator('article').filter({hasText:expected[0]}).first();
      const openSubmission=pendingCard.getByRole('button',{name:/تسليم الواجب|Submit assignment|تسليم متأخر|Submit late assignment/});
      if(!(await openSubmission.isVisible())) throw new Error('Student must see the assignment action before opening its answer form.');
      if(await page.locator('details.form-disclosure[open]').count()) throw new Error('Student homework answer form must be closed by default.');
      await openSubmission.click();
      const submissionSheet=page.locator('details.form-disclosure[data-os223-presentation="sheet"][open]').last();
      await submissionSheet.waitFor({state:'visible'});
      const answer=submissionSheet.locator('textarea');
      if(!(await answer.isVisible())) throw new Error('Student must see the answer field after opening the homework Bottom Sheet.');
      const submit=submissionSheet.getByRole('button',{name:/إرسال الواجب|Submit assignment/});
      if(!(await submit.isVisible())) throw new Error('Student must see the submit action inside the homework Bottom Sheet.');
      await submissionSheet.locator(':scope > summary').click();
     }else if(role.key==='teacher'){
      const submittedCard=page.locator('article').filter({hasText:expected[1]}).first();
      const openReview=submittedCard.getByRole('button',{name:/مراجعة التسليم|Review submission/});
      if(!(await openReview.isVisible())) throw new Error('Teacher must see the review action for submitted work.');
      if(await page.locator('details.form-disclosure[open]').count()) throw new Error('Teacher homework review form must be closed by default.');
      await openReview.click();
      const reviewSheet=page.locator('details.form-disclosure[data-os223-presentation="sheet"][open]').last();
      await reviewSheet.waitFor({state:'visible'});
      const feedback=reviewSheet.locator('textarea');
      if(!(await feedback.isVisible())) throw new Error('Teacher must see the review feedback field after opening its Bottom Sheet.');
      const review=reviewSheet.getByRole('button',{name:/اعتماد التسليم|Approve submission/});
      if(!(await review.isVisible())) throw new Error('Teacher must see the approval action after opening the review sheet.');
      await reviewSheet.locator(':scope > summary').click();
     }else{
      const submittedCard=page.locator('article').filter({hasText:expected[1]});
      if(await submittedCard.locator('details.form-disclosure').filter({hasText:/مراجعة التسليم|Review submission/}).count()) throw new Error('Admin must not receive teacher homework review controls.');
      if(await submittedCard.getByRole('button',{name:/اعتماد التسليم|Approve submission/}).count()) throw new Error('Admin must not receive the teacher approval action.');
     }
    }
    if(name==='chat'){
     // Chat composer is an always-visible form with a single-line input,
     // not a textarea or a collapsible form disclosure.
     const composer=page.locator('.chat-panel form.chat-compose input');
     if(!(await composer.count())||!(await composer.isVisible())) throw new Error(role.key+' chat composer must remain visible and expanded.');
     if(await page.locator('.chat-panel details.form-disclosure form.chat-compose').count()) throw new Error(role.key+' chat composer must not be collapsed inside a disclosure.');
    }
    if(lang==='en'&&name==='overview'&&role.key==='admin'){
     const dashboard=page.locator('.admin-overview');
     await dashboard.waitFor({state:'visible'});
     // Session titles, student names and postponement records are owner-authored data, not UI copy.
     // Exclude dynamic record rows while keeping every static dashboard label under strict localization checks.
     const dashboardText=await dashboard.evaluate(el=>{
      const clone=el.cloneNode(true);
      clone.querySelectorAll('.compact-focus-line, .compact-row').forEach(node=>node.remove());
      return clone.innerText;
     });
     if(/[\u0600-\u06FF]/u.test(dashboardText)) throw new Error('Admin overview contains Arabic static UI text in English mode: '+dashboardText.slice(0,500));
    }
    if(lang==='en'&&name==='overview'&&(role.key==='student'||role.key==='teacher')){
     const dashboardText=await page.locator('.overview-dashboard-card').allInnerTexts();
     const scoreText=dashboardText.join(' ');
     if(/(?:ممتاز|جيد جدًا|جيد|يحتاج متابعة)/u.test(scoreText)) throw new Error(role.key+' overview assessment grade must be localized in English: '+scoreText);
    }
    const arabic=lang==='en'?await visibleArabic():[];
    const english=lang==='ar'?await visibleEnglish():[];
    const unclassifiedEnglish=english.filter(value=>{const technical=value.replace(/\b(?:CSV|PDF|Supabase|BLOCKED-OWNER)\b|WIRD-[0-9٠-٩]+|[0-9٠-٩a-f]{8,}/giu,'').replace(/[·/:]/gu,' ').trim();return /[A-Za-z]{2,}/u.test(technical)&&!englishClassification[value];});
    if(unclassifiedEnglish.length) throw new Error(role.key+'/'+name+' Arabic route contains unclassified English visible text: '+JSON.stringify(unclassifiedEnglish));
    const states=await visibleStateAudit();
    const unclassified=arabic.filter(value=>!arabicClassification[value]);
    if(unclassified.length) throw new Error(role.key+'/'+name+' English route contains unclassified Arabic visible text: '+JSON.stringify(unclassified));
    if(states.emptyStates.some(item=>item.role!=='status'||!item.title||!item.description)) throw new Error(role.key+'/'+name+' has an incomplete or unnamed visible empty state: '+JSON.stringify(states.emptyStates));
    const rawError=/\b(?:TypeError|ReferenceError|SyntaxError|PostgREST|PGRST\d+|permission denied|invalid input syntax|Failed to fetch|NetworkError|Error:\s)/i;
    if(states.errorSurfaces.some(value=>rawError.test(value))) throw new Error(role.key+'/'+name+' exposes a raw technical error: '+JSON.stringify(states.errorSurfaces));
    if(states.comingSoon.some(value=>lang==='ar'?!value.includes('قريبًا'):!value.toLowerCase().includes('coming soon'))) throw new Error(role.key+'/'+name+' has an unreleased capability without localized Coming soon copy: '+JSON.stringify(states.comingSoon));
    audit.push({role:role.key,route:name,language:lang,theme,metrics,visibleArabic:arabic,visibleEnglish:english,emptyStates:states.emptyStates,comingSoon:states.comingSoon,homeworkVisible:name==='learning'});
    if(role.screens.includes(name)){
     await page.screenshot({path:path.join(out,role.key+'-'+name+'-'+lang+'-'+theme+'-390.png'),fullPage:true});
    }
   }
  }
 }
 // Persisted locale must survive navigation and a full document reload on each role shell.
 for(const lang of ['ar','en']){
  await setLanguage(lang);
  await setTheme('light');
  await page.goto(origin+role.home+'?tab=calendar',{waitUntil:'domcontentloaded'});await waitReady();
  const before=await page.evaluate(()=>({lang:document.documentElement.lang,dir:document.documentElement.dir,bodyDir:document.body.dir,stored:localStorage.getItem('ward-language-v1'),heading:document.querySelector('.dash-title h1')?.textContent?.trim()||''}));
  if(before.lang!==lang||before.dir!==(lang==='ar'?'rtl':'ltr')||before.bodyDir!==before.dir||before.stored!==lang||!before.heading) throw new Error(role.key+' locale did not apply after role navigation: '+JSON.stringify(before));
  await page.reload({waitUntil:'domcontentloaded'});await waitReady();
  await page.waitForFunction(expected=>document.documentElement.lang===expected&&document.documentElement.dir===(expected==='ar'?'rtl':'ltr')&&document.body.dir===(expected==='ar'?'rtl':'ltr'),lang);
  const after=await page.evaluate(()=>({lang:document.documentElement.lang,dir:document.documentElement.dir,bodyDir:document.body.dir,stored:localStorage.getItem('ward-language-v1'),heading:document.querySelector('.dash-title h1')?.textContent?.trim()||''}));
  if(after.lang!==lang||after.dir!==(lang==='ar'?'rtl':'ltr')||after.bodyDir!==after.dir||after.stored!==lang||!after.heading) throw new Error(role.key+' locale did not survive full reload: '+JSON.stringify(after));
  const reloadMetrics=await assertShell(role.key+'/calendar/reload/'+lang,lang,'light');
  const stateAudit=await visibleStateAudit();
  audit.push({role:role.key,route:'calendar-reload',language:lang,theme:'light',metrics:reloadMetrics,visibleArabic:lang==='en'?await visibleArabic():[],visibleEnglish:lang==='ar'?await visibleEnglish():[],emptyStates:stateAudit.emptyStates,comingSoon:stateAudit.comingSoon,localeBeforeReload:before,localeAfterReload:after});
  await page.screenshot({path:path.join(out,role.key+'-calendar-reload-'+lang+'-390.png'),fullPage:true});
 }
 // Each role starts from a clean logged-out landing page; do not let the previous
 // demo session redirect the next role's login-card lookup.
 await page.locator('.top-avatar-button').click();
 await page.locator('#academy-drawer .drawer-logout').click();
 await page.goto(origin,{waitUntil:'domcontentloaded'});await waitReady();
}
if(errors.length) throw new Error('Browser runtime errors: '+JSON.stringify(errors));
fs.writeFileSync(path.join(out,'localization-audit.json'),JSON.stringify({origin,viewport:390,results:audit,runtimeErrors:errors},null,2));
const arabicRoutes=audit.filter(x=>x.language==='ar');
const englishOnArabic=[...new Set(arabicRoutes.flatMap(x=>x.visibleEnglish||[]))].sort();
console.log('PASS: localization matrix',JSON.stringify({screens:audit.length,roleScreens:roles.map(r=>({role:r.key,routes:r.routes.length})),drawerScreens:12,runtimeErrors:errors.length,englishPagesWithArabic:audit.filter(x=>x.language==='en'&&x.visibleArabic.length).length,unclassifiedArabic:0,arabicRoutesWithEnglish:arabicRoutes.filter(x=>x.visibleEnglish?.length).length,visibleEnglishOnArabic:englishOnArabic,unclassifiedEnglishOnArabic:0,localeReloadChecks:audit.filter(x=>x.route==='calendar-reload').length,emptyStateCount:audit.reduce((sum,x)=>sum+(x.emptyStates?.length||0),0),classifiedArabicCategories:[...new Set(audit.flatMap(x=>x.visibleArabic.map(value=>arabicClassification[value])))].sort()}));
await browser.close();
