import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
const origin=process.env.LIVE_VISUAL_BASE_URL||'https://wirdacademy.pages.dev';
const out=path.resolve('artifacts/live-filled-demo-390');
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1});
const page=await context.newPage();page.setDefaultTimeout(12000);page.setDefaultNavigationTimeout(20000);
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const roles=[{key:'student',label:'الطالب',route:'/student',learning:'/student/learning'},{key:'teacher',label:'المعلم',route:'/teacher',learning:'/teacher/learning'},{key:'admin',label:'الأدمن',route:'/admin',learning:'/admin/learning'}];
async function capture(name){
 const m=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth,text:(document.querySelector('.dashboard-content')?.innerText||'').trim().length,lang:document.documentElement.lang,dir:document.documentElement.dir}));
 if(m.viewport!==390||m.document>390||m.body>390||m.text<80)throw new Error(name+' live filled-demo assertion failed '+JSON.stringify(m));
 await page.screenshot({path:path.join(out,name+'.png'),fullPage:true});
 return m;
}
for(const role of roles){
 await page.goto(origin,{waitUntil:'domcontentloaded'});
 const demoButton=page.locator('.demo-home-card').filter({hasText:role.label}).locator('button.demo-home-action').first();
 if(await demoButton.count()) await demoButton.click();
 else {
  const email=process.env['LIVE_DEMO_'+role.key.toUpperCase()+'_EMAIL'];
  const password=process.env['LIVE_DEMO_'+role.key.toUpperCase()+'_PASSWORD'];
  if(!email||!password) {
   await page.goto(origin+'/login',{waitUntil:'domcontentloaded'});
   await page.screenshot({path:path.join(out,'live-login-no-demo-access-390.png'),fullPage:true});
   throw new Error('Live demo access is disabled on this deployment. Provide the existing owner-approved LIVE_DEMO_'+role.key.toUpperCase()+'_EMAIL/PASSWORD secrets; no demo accounts or credentials were changed.');
  }
  await page.goto(origin+'/login',{waitUntil:'domcontentloaded'});
  await page.locator('.login-card input[type="email"]').fill(email);
  await page.locator('.login-card input[type="password"]').fill(password);
  await page.locator('.login-card button[type="submit"]').click();
  await page.waitForURL(new RegExp(role.route.replace('/','\\/')));
 }
 await page.goto(origin+role.route,{waitUntil:'domcontentloaded'});
 await page.locator('.app-topbar .top-actions').waitFor();
 await page.waitForFunction(()=>{const l=document.querySelector('.academy-loader');return !l||getComputedStyle(l).visibility==='hidden'||getComputedStyle(l).opacity==='0'});
 await capture(role.key+'-dashboard-ar-390');
 await page.goto(origin+role.learning,{waitUntil:'domcontentloaded'});
 await page.getByRole('heading',{name:/المسابقات والصوتيات والواجبات والتقارير|Contests, recitations, assignments & reports/}).waitFor();
 await capture(role.key+'-learning-ar-390');
 if(role.key!=='admin'){
  await page.goto(origin+role.route+'?tab=profile',{waitUntil:'domcontentloaded'});
  await page.getByRole('button',{name:/السوشيال|Social/}).click();
  await page.getByText('المنشورات',{exact:true}).waitFor();
  await capture(role.key+'-profile-social-ar-390');
 }
 await page.locator('.mobile-toggle').click().catch(()=>{});
 await page.locator('#academy-drawer .drawer-logout').click();
}
if(errors.length)throw new Error('Live filled-demo runtime errors '+JSON.stringify(errors));
fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify({origin,viewport:390,roles:roles.map(r=>r.key),screenshots:fs.readdirSync(out).filter(f=>f.endsWith('.png')),runtimeErrors:errors},null,2));
await browser.close();
console.log('LIVE FILLED DEMO 390px PASS');
