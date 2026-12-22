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
 if(await page.locator('html').getAttribute('lang')!=='en'){
  await page.locator('.top-translate-toggle').click();
  await page.getByRole('button',{name:'English',exact:true}).click();
 }
 await page.waitForFunction(()=>document.documentElement.lang==='en'&&document.documentElement.dir==='ltr'&&document.body.dir==='ltr');
};
const assertDesktop=async(label)=>{
 await waitReady();
 const avatarButton=page.locator('.top-avatar-button');
 if(!await avatarButton.isVisible()) throw new Error(label+' desktop top-bar profile menu trigger is not visible');
 await avatarButton.click();
 await page.waitForFunction(()=>{
  const drawer=document.querySelector('#academy-drawer');
  if(!drawer||!drawer.classList.contains('open')||drawer.getAttribute('aria-hidden')!=='false'||getComputedStyle(drawer).visibility!=='visible')return false;
  const r=drawer.getBoundingClientRect();
  return r.width>0&&r.left>=0&&r.right<=innerWidth;
 });
 const m=await page.evaluate(()=>{
  const root=document.documentElement,top=document.querySelector('.app-topbar');
  const selectors=['.top-avatar-button','.notification-wrap button','.top-translate-toggle'];
  const controls=selectors.map(s=>top?.querySelector(s));
  const order=controls.every(Boolean)&&controls[0].compareDocumentPosition(controls[1])&Node.DOCUMENT_POSITION_FOLLOWING&&controls[1].compareDocumentPosition(controls[2])&Node.DOCUMENT_POSITION_FOLLOWING;
  const drawer=document.querySelector('#academy-drawer'),navElement=document.querySelector('.side-nav');
  const nav=navElement?.textContent||'';
  const dr=drawer?.getBoundingClientRect();
  const drawerOpen=!!drawer?.classList.contains('open')&&drawer?.getAttribute('aria-hidden')==='false';
  const drawerLinksVisible=[...(navElement?.querySelectorAll('a')||[])].filter(a=>{const r=a.getBoundingClientRect(),s=getComputedStyle(a);return r.width>0&&r.height>0&&r.left>=0&&r.right<=innerWidth&&s.visibility==='visible'&&s.display!=='none'}).length;
  const navVisible=!!navElement&&nav.trim().length>0&&drawerOpen&&drawerLinksVisible>0&&!!dr&&dr.left>=0&&dr.right<=innerWidth;
  const screenMenu=(()=>{const b=document.querySelector('.dashboard-content .screen-menu-toggle');if(!b)return false;const r=b.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(b).display!=='none'})();
  const openForms=[...document.querySelectorAll('details.form-disclosure[open]')].length;
  const mainRect=document.querySelector('.app-main')?.getBoundingClientRect();
  return {width:innerWidth,documentWidth:root.scrollWidth,bodyWidth:document.body.scrollWidth,lang:root.lang,dir:root.dir,bodyDir:document.body.dir,theme:root.dataset.theme,appBarControls:controls.filter(Boolean).length,order:!!order,nav,navVisible,drawerOpen,drawerLinksVisible,screenMenu,openForms,main:mainRect?{left:mainRect.left,right:mainRect.right,width:mainRect.width}:null};
 });
 await page.locator('.sidebar-scrim').click();
 await page.waitForFunction(()=>document.querySelector('#academy-drawer')?.getAttribute('aria-hidden')==='true');
 if(m.width!==1440||m.documentWidth>1440||m.bodyWidth>1440||m.lang!=='en'||m.dir!=='ltr'||m.bodyDir!=='ltr'||m.appBarControls!==3||!m.order||m.openForms!==0||!m.nav.trim()||!m.navVisible||!m.drawerOpen||m.drawerLinksVisible===0||m.screenMenu||!m.main||m.main.left!==0||m.main.right>1441) throw new Error(label+' desktop English contract failed '+JSON.stringify(m));
 return m;
};
const evidence=[];
const demoEmails={student:'youssef@ward.demo',teacher:'ahmed@ward.demo',admin:'admin@ward.demo'};
for(const role of roles){
 await page.goto(origin+'/login',{waitUntil:'domcontentloaded'});await waitReady();
 await page.locator('.login-card input[type="email"]').fill(demoEmails[role.key]);
 await page.locator('.login-card input[type="password"]').fill('ward123');
 await page.locator('.login-card button[type="submit"]').click();
 await page.waitForURL(url=>url.pathname===role.home,{timeout:10000});await waitReady();
 await setEnglish();
 for(const [name,route] of role.routes){
  await page.goto(origin+route,{waitUntil:'domcontentloaded'});await waitReady();
  const metrics=await assertDesktop(role.key+'/'+name);
  await page.screenshot({path:path.join(out,role.key+'-'+name+'-en-desktop-1440.png'),fullPage:true});
  evidence.push({role:role.key,route:name,...metrics});
 }
 await page.locator('.top-avatar-button').click();
 await page.locator('#academy-drawer .drawer-logout').click();
 await page.waitForURL('**/login',{timeout:10000});
}
if(runtimeErrors.length) throw new Error('Desktop English runtime errors: '+JSON.stringify(runtimeErrors));
fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify({origin,viewport:1440,language:'en',roles:roles.map(r=>r.key),screenshots:fs.readdirSync(out).filter(f=>f.endsWith('.png')),runtimeErrors,evidence},null,2));
await browser.close();
console.log('G3 DESKTOP ENGLISH ROLE MATRIX PASS');
