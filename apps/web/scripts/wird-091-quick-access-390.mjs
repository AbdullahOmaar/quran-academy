import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium} from 'playwright';

const origin=(process.env.LIVE_VISUAL_BASE_URL||'http://127.0.0.1:4173').replace(/\/$/,'');
const output=path.resolve('artifacts/wird-091');
await fs.mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
const roles=[
 {key:'student',path:'/student',label:/دخول سريع كـ الطالب|Quick sign in as Student/},
 {key:'teacher',path:'/teacher',label:/دخول سريع كـ المعلم|Quick sign in as Teacher/},
 {key:'admin',path:'/admin',label:/دخول سريع كـ الأدمن|Quick sign in as Admin/}
];
const results=[];
try{
 for(const role of roles){
  await page.goto(origin+'/login',{waitUntil:'domcontentloaded'});
  const quick=page.locator('.demo-access');
  await quick.waitFor({state:'visible'});
  const buttons=quick.locator('button');
  if(await buttons.count()!==3)throw new Error('Expected exactly three quick-access role buttons.');
  const entry=page.getByRole('button',{name:role.label});
  await entry.waitFor({state:'visible'});
  await entry.click();
  await page.waitForURL(url=>url.pathname===role.path);
  await page.locator('.app-topbar .top-actions').waitFor({state:'visible'});
  await page.waitForFunction(()=>{const loader=document.querySelector('.academy-loader');return !loader||getComputedStyle(loader).visibility==='hidden'||getComputedStyle(loader).opacity==='0'});
  const metrics=await page.evaluate(()=>({
   viewport:innerWidth,
   document:document.documentElement.scrollWidth,
   body:document.body.scrollWidth,
   content:(document.querySelector('.dashboard-content')?.innerText||'').trim().length,
   language:document.documentElement.lang,
   direction:document.documentElement.dir
  }));
  if(metrics.viewport!==390||metrics.document>390||metrics.body>390||metrics.content<40)
   throw new Error(role.key+' 390px quick-access assertion failed: '+JSON.stringify(metrics));
  const screenshot=role.key+'-quick-access-ar-390.png';
  await page.screenshot({path:path.join(output,screenshot),fullPage:true});
  results.push({role:role.key,status:'passed',route:role.path,metrics,screenshot});
  await page.locator('.top-avatar-button').click();
  await page.locator('#academy-drawer .drawer-logout').click();
  await page.waitForURL(url=>url.pathname==='/login');
 }
 await fs.writeFile(path.join(output,'summary.json'),JSON.stringify({status:'passed',origin,viewport:390,authentication:'development quick-access fixture only; not authenticated live proof',roles:results},null,2));
 console.log('WIRD-091 QUICK ACCESS 390px PASS: '+results.map(item=>item.role).join(', '));
}catch(error){
 await fs.writeFile(path.join(output,'summary.json'),JSON.stringify({status:'failed',origin,viewport:390,roles:results,error:String(error?.stack||error)},null,2));
 throw error;
}finally{
 await browser.close();
}
