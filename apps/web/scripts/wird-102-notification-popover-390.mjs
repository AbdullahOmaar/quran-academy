import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium} from 'playwright';

const origin=(process.env.LIVE_VISUAL_BASE_URL||'http://127.0.0.1:4173').replace(/\/$/,'');
const output=path.resolve('artifacts/wird-102-notifications');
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
  await page.locator('.demo-access').waitFor({state:'visible'});
  await page.getByRole('button',{name:role.label}).click();
  await page.waitForURL(url=>url.pathname===role.path);
  await page.locator('.app-topbar .top-actions').waitFor({state:'visible'});
  for(const language of ['ar','en']){
   const currentLanguage=await page.evaluate(()=>document.documentElement.lang);
   if(currentLanguage!==language){
    await page.locator('.top-translate-toggle').click();
    const picker=page.locator('.language-popover');
    await picker.waitFor({state:'visible'});
    await picker.getByRole('button',{name:language==='en'?'English':'العربية'}).click();
    await page.waitForFunction(expected=>document.documentElement.lang===expected,language);
   }
   for(const theme of ['light','dark']){
    const currentTheme=await page.evaluate(()=>document.documentElement.dataset.theme||'light');
    if(currentTheme!==theme){
     await page.locator('.top-avatar-button').click();
     const themeSwitch=page.locator('.theme-mode-control');
     await themeSwitch.waitFor({state:'visible'});
     if((await themeSwitch.getAttribute('aria-checked'))!==(theme==='dark'?'true':'false'))await themeSwitch.click();
     await page.locator('.close-side').click();
    }
    await page.locator('.notification-wrap .top-icon').click();
    const popover=page.locator('#academy-notifications');
    await popover.waitFor({state:'visible'});
    const metrics=await page.evaluate(()=>{
     const pop=document.querySelector('#academy-notifications');
     const nav=document.querySelector('.mobile-bottom-nav:not(.is-hidden)');
     const r=pop.getBoundingClientRect(),n=nav?.getBoundingClientRect();
     const hit=nav?Boolean(document.elementFromPoint(Math.min(innerWidth-20,Math.max(20,n.left+n.width/2)),Math.min(innerHeight-20,n.top+n.height/2))?.closest('.mobile-bottom-nav')):false;
     return {
      viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth,
      popover:{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width},
      nav:{visible:Boolean(nav),top:n?.top,bottom:n?.bottom,hit},
      language:document.documentElement.lang,direction:document.documentElement.dir,theme:document.documentElement.dataset.theme,
      openForms:document.querySelectorAll('details.form-disclosure[open]').length
     };
    });
    if(metrics.viewport!==390||metrics.document>390||metrics.body>390)throw new Error(role.key+' '+language+'/'+theme+' horizontal overflow: '+JSON.stringify(metrics));
    if(metrics.popover.width>290.5||metrics.popover.left<0||metrics.popover.right>390)throw new Error(role.key+' '+language+'/'+theme+' notification popover escaped viewport: '+JSON.stringify(metrics));
    if(!metrics.nav.visible||!metrics.nav.hit||Math.abs(metrics.nav.bottom-844)>1)throw new Error(role.key+' '+language+'/'+theme+' persistent navigation was obscured: '+JSON.stringify(metrics));
    if(metrics.openForms!==0)throw new Error(role.key+' '+language+'/'+theme+' opened a form unexpectedly.');
    const screenshot=role.key+'-'+language+'-'+theme+'-390.png';
    await page.screenshot({path:path.join(output,screenshot),fullPage:false});
    results.push({role:role.key,language,theme,status:'passed',metrics,screenshot});
    await page.keyboard.press('Escape');
    await popover.waitFor({state:'hidden'});
   }
  }
  await page.locator('.top-avatar-button').click();
  await page.locator('#academy-drawer .drawer-logout').click();
  await page.waitForURL(url=>url.pathname==='/login');
 }
 await fs.writeFile(path.join(output,'summary.json'),JSON.stringify({
  status:'passed',origin,viewport:390,
  authentication:'development quick-access fixture only; not authenticated live proof',
  coverage:'3 roles x Arabic/English x light/dark; notification popover and persistent navigation',
  results
 },null,2));
 console.log('WIRD-102 NOTIFICATION POPOVER 390px PASS: '+results.length+' role/locale/theme captures');
}catch(error){
 await fs.writeFile(path.join(output,'summary.json'),JSON.stringify({status:'failed',origin,viewport:390,results,error:String(error?.stack||error)},null,2));
 throw error;
}finally{
 await browser.close();
}
