import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const origin=process.env.VISUAL_BASE_URL||'http://127.0.0.1:4173';
const out=path.resolve('artifacts/lesson-detail');
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const failures=[];
async function login(page,role){
 const email=role==='student'?'youssef@ward.demo':'ahmed@ward.demo';
 await page.goto(origin+'/login',{waitUntil:'domcontentloaded'});
 const emailInput=page.locator('input[type="email"]');
 if(!(await emailInput.isVisible()))await page.locator('details.form-disclosure').first().locator('summary').click();
 await emailInput.fill(email);await page.locator('input[type="password"]').fill('ward123');await page.locator('button[type="submit"]').click();
 await page.waitForURL(role==='student'?'**/student':'**/teacher',{timeout:10000});
}
for(const role of ['student','teacher']){
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
 try{
  await login(page,role);
  if(role==='teacher'){await page.evaluate(()=>{const rows=JSON.parse(localStorage.getItem('ward-sessions-v1')||'[]');const target=rows.find(s=>s.id==='session-001');if(!target)throw new Error('session-001 fixture missing');target.status='active';localStorage.setItem('ward-sessions-v1',JSON.stringify(rows))});await page.reload({waitUntil:'domcontentloaded'});}
  await page.goto(origin+(role==='student'?'/student?tab=classes':'/teacher?tab=calendar'),{waitUntil:'domcontentloaded'});
  const detail=page.locator(role==='student'?'.class-row a[href*="/student/session/"]':'.class-row a[href*="/teacher/session/session-001"]').first();
  await detail.waitFor({state:'visible',timeout:10000});
  await detail.click();
  await page.locator('.lesson-detail-hero').waitFor({state:'visible'});
  const facts=await page.evaluate(()=>({
   width:document.documentElement.scrollWidth,
   viewport:innerWidth,
   title:document.querySelector('.lesson-detail-hero h1')?.textContent||'',
   status:document.querySelector('.lesson-detail-hero .status')?.textContent||'',
   hasMeetingUrl:[...document.querySelectorAll('a[href]')].some(a=>/meet\.google|zoom\.us/.test(a.href)),
   hasHiddenState:Boolean(document.querySelector('.meeting-hidden-state')),
   hasRoleControls:Boolean(document.querySelector('.teacher-quick-actions'))
  }));
  if(facts.width>facts.viewport+2)failures.push(role+': horizontal overflow '+facts.width);
  if(!facts.title.trim())failures.push(role+': missing lesson title');
  if(facts.hasMeetingUrl)failures.push(role+': meeting URL leaked into an anchor');
  if(!facts.hasHiddenState)failures.push(role+': meeting hidden state missing');
  if(role==='teacher'&&!facts.hasRoleControls)failures.push('teacher: teacher workflow controls missing');
  if(role==='teacher'&&!facts.status.includes('جارية'))failures.push('teacher: active during-lesson state missing');
  if(role==='student'&&facts.hasRoleControls)failures.push('student: teacher controls leaked into student view');
  await page.screenshot({path:path.join(out,role+(role==='teacher'?'-lesson-during-390':'-lesson-390')+'.png'),fullPage:true});
  await page.locator('.top-translate-toggle').click();
  await page.waitForFunction(()=>document.documentElement.lang==='en'&&document.documentElement.dir==='ltr');
  await page.screenshot({path:path.join(out,role+'-lesson-english-390.png'),fullPage:true});
  console.log(JSON.stringify({role,...facts}));
 }catch(e){failures.push(role+': '+e.message)}finally{await page.close()}
}
await browser.close();
if(failures.length){console.error(failures.join('\\n'));process.exit(1)}
