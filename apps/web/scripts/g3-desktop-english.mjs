import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const origin=process.env.VISUAL_BASE_URL||'http://127.0.0.1:4173';
const out=path.resolve('artifacts/g3-desktop-english');
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:1});
const page=await context.newPage();
page.setDefaultTimeout(10000);
page.setDefaultNavigationTimeout(15000);
const runtimeErrors=[];
page.on('pageerror',error=>runtimeErrors.push(error.message));
const roles=[
 {key:'student',label:'الطالب',demoLabel:'Student',home:'/student',routes:[['overview','/student'],['calendar','/student?tab=calendar'],['learning','/student/learning'],['profile','/student?tab=profile']]},
 {key:'teacher',label:'المعلم',demoLabel:'Teacher',home:'/teacher',routes:[['overview','/teacher'],['calendar','/teacher?tab=calendar'],['learning','/teacher/learning'],['students','/teacher?tab=students'],['profile','/teacher?tab=profile']]},
 {key:'admin',label:'الأدمن',demoLabel:'Admin',home:'/admin',routes:[['overview','/admin'],['people','/admin?tab=people'],['groups','/admin?tab=groups'],['calendar','/admin?tab=calendar'],['learning','/admin/learning'],['reports','/admin?tab=reports']]}
];
const waitReady=()=>page.waitForFunction(()=>{const el=document.querySelector('.academy-loader');return !el||getComputedStyle(el).visibility==='hidden'||getComputedStyle(el).opacity==='0'});
const setEnglish=async()=>{
 if(await page.locator('html').getAttribute('lang')!=='en') await page.locator('.top-translate-toggle').click();
 await page.waitForFunction(()=>document.documentElement.lang==='en'&&document.documentElement.dir==='ltr'&&document.body.dir==='ltr');
};
const assertDesktop=async(label)=>{
 await waitReady();
 // Navigation is intentionally a closed drawer on desktop as well as mobile.
 // Open it before asserting the side-nav geometry; a closed drawer is translated off-canvas.
 const menu=page.locator('.dashboard-content .screen-menu-toggle');
 await menu.waitFor({state:'visible'});
 await menu.click();
 await page.locator('#academy-drawer.sidebar.open').waitFor({state:'visible'});
 await page.waitForFunction(()=>{
  const drawer=document.querySelector('#academy-drawer.sidebar.open');
  const nav=drawer?.querySelector('.side-nav');
  const rect=nav?.getBoundingClientRect();
  return !!nav&&getComputedStyle(nav).display!=='none'&&getComputedStyle(nav).visibility!=='hidden'&&!!rect&&rect.width>0&&rect.height>0&&rect.left>=0&&rect.right<=innerWidth+1;
 });
 const m=await page.evaluate(()=>{
  const root=document.documentElement,top=document.querySelector('.app-topbar');
  const selectors=['.top-avatar-button','.notification-wrap button','.top-translate-toggle'];
  const controls=selectors.map(s=>top?.querySelector(s));
  const order=controls.every(Boolean)&&controls[0].compareDocumentPosition(controls[1])&Node.DOCUMENT_POSITION_FOLLOWING&&controls[1].compareDocumentPosition(controls[2])&Node.DOCUMENT_POSITION_FOLLOWING;
  const navElement=document.querySelector('#academy-drawer.sidebar.open .side-nav');
  const nav=navElement?.textContent||'';
  const navRect=navElement?.getBoundingClientRect();
  const navVisible=!!navElement&&getComputedStyle(navElement).display!=='none'&&getComputedStyle(navElement).visibility!=='hidden'&&!!navRect&&navRect.width>0&&navRect.height>0;
  const drawer=document.querySelector('#academy-drawer.sidebar.open');
  const drawerRect=drawer?.getBoundingClientRect();
  const screenMenu=!!document.querySelector('.dashboard-content .screen-menu-toggle');
  const openForms=[...document.querySelectorAll('details.form-disclosure[open]')].length;
  return {width:innerWidth,documentWidth:root.scrollWidth,bodyWidth:document.body.scrollWidth,lang:root.lang,dir:root.dir,bodyDir:document.body.dir,theme:root.dataset.theme,appBarControls:controls.filter(Boolean).length,order:!!order,nav,navVisible,navBounds:navRect?{left:navRect.left,right:navRect.right,width:navRect.width}:null,drawerOpen:!!drawer,drawerBounds:drawerRect?{left:drawerRect.left,right:drawerRect.right,width:drawerRect.width}:null,screenMenu,openForms,main:(()=>{const r=document.querySelector('.app-main')?.getBoundingClientRect();return r?{left:r.left,right:r.right,width:r.width}:null})()};
 });
 if(m.width!==1440||m.documentWidth>1440||m.bodyWidth>1440||m.lang!=='en'||m.dir!=='ltr'||m.bodyDir!=='ltr'||m.appBarControls!==3||!m.order||m.openForms!==0||!m.nav.includes('Overview')||!m.navVisible||!m.drawerOpen||!m.navBounds||m.navBounds.left<0||m.navBounds.right>1441||!m.screenMenu||!m.main||m.main.left<0||m.main.right>1441) throw new Error(label+' desktop English contract failed '+JSON.stringify(m));
 return m;
};
const evidence=[];
for(const role of roles){
 await page.goto(origin,{waitUntil:'domcontentloaded'});await waitReady();
 const demoButton=page.getByRole('button',{name:new RegExp('(?:جرّب كـ\\s*'+role.label+'|Continue as\\s*'+role.demoLabel+')','i')});
 await demoButton.click();
 await page.goto(origin+role.home,{waitUntil:'domcontentloaded'});await waitReady();
 await setEnglish();
 for(const [name,route] of role.routes){
  await page.goto(origin+route,{waitUntil:'domcontentloaded'});await waitReady();
  const metrics=await assertDesktop(role.key+'/'+name);
  await page.screenshot({path:path.join(out,role.key+'-'+name+'-en-desktop-1440.png'),fullPage:true});
  evidence.push({role:role.key,route:name,...metrics});
 }
}
if(runtimeErrors.length) throw new Error('Desktop English runtime errors: '+JSON.stringify(runtimeErrors));
fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify({origin,viewport:1440,language:'en',roles:roles.map(r=>r.key),screenshots:fs.readdirSync(out).filter(f=>f.endsWith('.png')),runtimeErrors,evidence},null,2));
await browser.close();
console.log('G3 DESKTOP ENGLISH ROLE MATRIX PASS');
