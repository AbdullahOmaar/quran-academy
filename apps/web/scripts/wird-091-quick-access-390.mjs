import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium} from 'playwright';

const origin=(process.env.LIVE_VISUAL_BASE_URL||'http://127.0.0.1:4173').replace(/\/$/,'');
const output=path.resolve('artifacts/wird-091');
await fs.mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
const results=[];
try{
 await page.goto(origin+'/login',{waitUntil:'domcontentloaded'});
 await page.locator('.login-card').waitFor({state:'visible'});
 const quick=page.locator('.demo-access');
 const quickAccessVisible=await quick.isVisible().catch(()=>false);
 const quickAccessButtons=await quick.locator('button').count();
 if(quickAccessVisible||quickAccessButtons!==0)
  throw new Error('Production login must not expose demo quick-access UI or role buttons.');
 const loginForm=page.locator('form.login-card');
 if(await loginForm.count()!==1)throw new Error('The real email/password login form must remain available.');
 const metrics=await page.evaluate(()=>({
  viewport:innerWidth,
  document:document.documentElement.scrollWidth,
  body:document.body.scrollWidth,
  loginFormVisible:!!document.querySelector('form.login-card')&&getComputedStyle(document.querySelector('form.login-card')).visibility!=='hidden',
  quickAccessVisible:!!document.querySelector('.demo-access')&&getComputedStyle(document.querySelector('.demo-access')).display!=='none',
  quickAccessButtons:document.querySelectorAll('.demo-access button').length,
  language:document.documentElement.lang,
  direction:document.documentElement.dir
 }));
 if(metrics.viewport!==390||metrics.document>390||metrics.body>390||!metrics.loginFormVisible||metrics.quickAccessVisible||metrics.quickAccessButtons!==0)
  throw new Error('390px production login isolation assertion failed: '+JSON.stringify(metrics));
 const screenshot='production-login-no-demo-quick-access-390.png';
 await page.screenshot({path:path.join(output,screenshot),fullPage:true});
 results.push({role:'public-login',status:'passed',route:'/login',metrics,screenshot});
 await fs.writeFile(path.join(output,'summary.json'),JSON.stringify({status:'passed',origin,viewport:390,authentication:'production login isolation; demo quick access hidden',roles:results},null,2));
 console.log('WIRD-091 PRODUCTION LOGIN 390px PASS: demo quick access hidden; real login retained.');
}catch(error){
 await fs.writeFile(path.join(output,'summary.json'),JSON.stringify({status:'failed',origin,viewport:390,roles:results,error:String(error?.stack||error)},null,2));
 throw error;
}finally{
 await browser.close();
}
