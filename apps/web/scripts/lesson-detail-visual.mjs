import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const origin=process.env.VISUAL_BASE_URL||'http://127.0.0.1:4173';
const out=path.resolve('artifacts/lesson-detail');
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const failures=[];
const phases=[
 {key:'before',status:'planned',label:'قبل الحصة'},
 {key:'during',status:'active',label:'أثناء الحصة'},
 {key:'after',status:'completed',label:'بعد الحصة'}
];
async function login(page,role){
 const email=role==='student'?'youssef@ward.demo':role==='admin'?'admin@ward.demo':'ahmed@ward.demo';
 await page.goto(origin+'/login',{waitUntil:'domcontentloaded'});
 const emailInput=page.locator('input[type="email"]');
 if(!(await emailInput.isVisible()))await page.locator('details.form-disclosure').first().locator('summary').click();
 await emailInput.fill(email);await page.locator('input[type="password"]').fill('ward123');await page.locator('button[type="submit"]').click();
 await page.waitForURL(role==='student'?'**/student':role==='admin'?'**/admin':'**/teacher',{timeout:10000});
 await page.evaluate(()=>{
  const fixture=[{id:'session-001',title:'حفظ ومراجعة سورة البقرة',student:'يوسف محمد',studentId:'s1',students:['يوسف محمد','عمر خالد','خالد سمير'],studentIds:['s1','s3','s5'],syncSessionIds:{s1:'session-001',s3:'session-002',s5:'session-003'},teacher:'الشيخ أحمد عبد الرحمن',teacherId:'t1',groupId:'group-noor',groupName:'حلقة النور',date:new Date(Date.now()+86400000).toISOString().slice(0,10),time:'19:00',duration:60,mode:'online',meetingUrl:'',status:'planned'}];
  localStorage.setItem('ward-sessions-v1',JSON.stringify(fixture));
 });
 await page.reload({waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>{const loader=document.querySelector('.academy-loader');return !loader||getComputedStyle(loader).visibility==='hidden'||getComputedStyle(loader).opacity==='0'});
}
for(const role of ['student','teacher','admin']){
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
 try{
  await login(page,role);
  for(const phase of phases){
   await page.evaluate(({status})=>{
    const rows=JSON.parse(localStorage.getItem('ward-sessions-v1')||'[]');
    const target=rows.find(s=>s.id==='session-001');
    if(!target)throw new Error('session-001 fixture missing');
    target.status=status;
    localStorage.setItem('ward-sessions-v1',JSON.stringify(rows));
   },phase);
   await page.reload({waitUntil:'domcontentloaded'});
   await page.goto(origin+(role==='student'?'/student/session/session-001':role==='admin'?'/admin/session/session-001':'/teacher/session/session-001'),{waitUntil:'domcontentloaded'});
   await page.locator('.lesson-detail-hero').waitFor({state:'visible',timeout:10000});
   if(role!=='admin'){
    const mushaf=page.locator('.live-mushaf-sheet');
    await mushaf.waitFor({state:'attached',timeout:10000});
    await mushaf.locator('summary').click();
    const canvas=mushaf.locator('canvas');
    await canvas.waitFor({state:'visible',timeout:15000});
    await page.waitForFunction(()=>{
     const canvas=document.querySelector('.live-mushaf-sheet canvas');
     if(!canvas||canvas.width<100||canvas.height<100)return false;
     try{return JSON.parse(canvas.dataset.wordHitpoints||'[]').length>0}catch{return false}
    },null,{timeout:15000});
    const mushafState=await canvas.evaluate(canvas=>{
     const context=canvas.getContext('2d');if(!context)return null;
     const pixels=context.getImageData(0,0,canvas.width,canvas.height).data;let inkPixels=0;
     for(let i=0;i<pixels.length;i+=4)if(pixels[i+3]>0&&(pixels[i]<245||pixels[i+1]<245||pixels[i+2]<245))inkPixels++;
     return {pageNumber:Number(canvas.dataset.pageNumber),selectedWordId:canvas.dataset.selectedWordId||'',
      wordHitpoints:JSON.parse(canvas.dataset.wordHitpoints||'[]').length,inkPixels,width:canvas.width,height:canvas.height};
    });
    if(!mushafState||mushafState.pageNumber<1||mushafState.pageNumber>604||mushafState.wordHitpoints<1||mushafState.inkPixels<1000)
     throw new Error(role+' Quran.ws page did not render actual Hafs page ink/text at 390px: '+JSON.stringify(mushafState));
    const mushafFile=role+'-mushaf-hafs-page-390.png';
    await page.screenshot({path:path.join(out,mushafFile),fullPage:true});
    console.log(JSON.stringify({role,mushafFile,mushafState}));
    // Close the reader before testing lesson actions; its open sheet intentionally covers the lesson content.
    await mushaf.locator('summary').evaluate(element=>element.click());
    await canvas.waitFor({state:'hidden',timeout:5000});
   }
   const facts=await page.evaluate(()=>({
    width:document.documentElement.scrollWidth,
    viewport:innerWidth,
    title:document.querySelector('.lesson-detail-hero h1')?.textContent||'',
    status:document.querySelector('.lesson-detail-hero .status')?.textContent||'',
    statusClass:document.querySelector('.lesson-detail-hero .status')?.className||'',
    hasMeetingUrl:[...document.querySelectorAll('a[href]')].some(a=>/meet\\.google|zoom\\.us/.test(a.href)),
    hasHiddenState:Boolean(document.querySelector('.meeting-hidden-state')),
    hasRoleControls:Boolean(document.querySelector('.teacher-quick-actions')),
    hasAdminReadOnly:[...document.querySelectorAll('.meeting-hidden-state')].some(el=>el.textContent.includes('حساب الإدارة يتابع حالة الاجتماع فقط')||el.textContent.includes('Administrators can monitor meeting status but cannot join the class.')),
    hasAdminAssessmentSection:document.body.innerText.includes('سجل الحضور والتقييمات')||document.body.innerText.includes('Attendance and assessment records')
   }));
   if(facts.width>facts.viewport+2)failures.push(role+' '+phase.key+': horizontal overflow '+facts.width);
   if(!facts.title.trim())failures.push(role+' '+phase.key+': missing lesson title');
   if(facts.hasMeetingUrl)failures.push(role+' '+phase.key+': meeting URL leaked into an anchor');
   if(!facts.hasHiddenState)failures.push(role+' '+phase.key+': meeting hidden state missing');
   if(phase.status==='active'&&!facts.status.includes('جارية'))failures.push(role+' '+phase.key+': active state missing');
   if(phase.status==='completed'&&!facts.statusClass.includes('done'))failures.push(role+' '+phase.key+': completed state missing');
   if(role==='teacher'&&!facts.hasRoleControls)failures.push('teacher '+phase.key+': teacher workflow controls missing');
    if(role==='student'&&facts.hasRoleControls)failures.push('student '+phase.key+': teacher controls leaked into student view');
    if(role==='admin'&&facts.hasRoleControls)failures.push('admin '+phase.key+': teacher controls leaked into admin view');
    if(role==='admin'&&!facts.hasAdminReadOnly)failures.push('admin '+phase.key+': read-only admin state missing');
    if(role==='admin'&&!facts.hasAdminAssessmentSection)failures.push('admin '+phase.key+': session attendance/assessment view missing');
   const file=role+'-lesson-'+phase.key+'-390.png';
   await page.screenshot({path:path.join(out,file),fullPage:true});
   if(role==='teacher'&&phase.key==='during'){
    const errorTrigger=page.getByRole('button',{name:/تسجيل خطأ تسميع|Record recitation error/}).first();
    if(!(await errorTrigger.count()))throw new Error('Teacher lesson is missing the WIRD-026 error trigger.');
    await errorTrigger.evaluate(element=>element.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));
    await errorTrigger.click();
    const errorSheet=page.locator('details.form-disclosure[open][data-os223-presentation="sheet"]').last();
    await errorSheet.waitFor({state:'visible',timeout:5000});
    const errorSheetTitle=await errorSheet.locator('summary').innerText();
    if(!/تسجيل خطأ تسميع|Record recitation error/.test(errorSheetTitle))throw new Error('Opened Bottom Sheet is not the WIRD-026 recitation-error form: '+errorSheetTitle);
    const sheetMetrics=await page.evaluate(()=>{
     const sheet=document.querySelector('details.form-disclosure[open][data-os223-presentation="sheet"]');
     const nav=document.querySelector('.mobile-bottom-nav'),form=sheet?.querySelector('form');
     if(!sheet||!nav||!form)return null;
     const a=sheet.getBoundingClientRect(),b=nav.getBoundingClientRect();
     return {sheetBottom:a.bottom,navTop:b.top,navDisplay:getComputedStyle(nav).display,navPointerEvents:getComputedStyle(nav).pointerEvents,formOverflow:getComputedStyle(form).overflowY,formOverscroll:getComputedStyle(form).overscrollBehavior};
    });
    if(!sheetMetrics||sheetMetrics.sheetBottom>sheetMetrics.navTop+1||sheetMetrics.navDisplay==='none'||sheetMetrics.navPointerEvents==='none'||sheetMetrics.formOverflow!=='auto'||!sheetMetrics.formOverscroll.includes('contain'))
     throw new Error('Teacher recitation-error Bottom Sheet covers navigation or lacks internal scrolling: '+JSON.stringify(sheetMetrics));
    const sheetFile='teacher-recitation-error-sheet-390.png';
    await page.screenshot({path:path.join(out,sheetFile),fullPage:true});
    console.log(JSON.stringify({role,phase:phase.key,sheetMetrics,sheetFile}));
   }else if(role!=='teacher'&&await page.getByRole('button',{name:/تسجيل خطأ تسميع|Record recitation error/}).count())
    throw new Error(role+' received teacher-only recitation-error entry controls.');
   console.log(JSON.stringify({role,phase:phase.key,...facts,file}));
  }
 }catch(e){failures.push(role+': '+e.message)}finally{await page.close()}
}
await browser.close();
if(failures.length){console.error(failures.join('\\n'));process.exit(1)}
