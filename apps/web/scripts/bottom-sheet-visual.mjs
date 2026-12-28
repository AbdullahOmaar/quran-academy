import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const viewportWidth=Number(process.env.BOTTOM_SHEET_VIEWPORT_WIDTH||390);
const viewportHeight=Number(process.env.BOTTOM_SHEET_VIEWPORT_HEIGHT||(viewportWidth===375?812:844));
if(![375,390].includes(viewportWidth)||!Number.isInteger(viewportHeight)||viewportHeight<700)throw new Error('Unsupported Bottom Sheet visual viewport: '+viewportWidth+'x'+viewportHeight);
const out=path.resolve('artifacts/bottom-sheets-'+viewportWidth);
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:viewportWidth,height:viewportHeight},deviceScaleFactor:1});
const page=await context.newPage();
page.setDefaultTimeout(12000);
const errors=[];
page.on('pageerror',error=>errors.push(error.message));
const assertSheetAboveNav=async(sheet,label,header=null)=>{
  const nav=page.locator('.mobile-bottom-nav');
  await nav.waitFor({state:'visible'});
  await page.waitForFunction(()=>{
    const element=document.querySelector('.mobile-bottom-nav');
    if(!element)return false;
    const rect=element.getBoundingClientRect();
    return rect.top>=-1&&rect.bottom<=innerHeight+1;
  },{},{timeout:6000}).catch(async()=>{
    const geometry=await nav.evaluate(element=>{
      const rect=element.getBoundingClientRect();
      const style=getComputedStyle(element);
      return {top:rect.top,bottom:rect.bottom,height:rect.height,transform:style.transform,display:style.display,classes:element.className,viewport:innerHeight};
    });
    throw new Error(label+': bottom navigation did not settle inside the viewport '+JSON.stringify(geometry));
  });
  const sheetHandle=await sheet.elementHandle();
  await page.waitForFunction(el=>Boolean(el?.isConnected&&el.getAnimations({subtree:true}).every(animation=>animation.playState!=='running')),sheetHandle,{timeout:12000});
  const navBox=await nav.boundingBox();
  const sheetBox=await sheet.boundingBox();
  const headerBox=header?await header.boundingBox():null;
  if(!navBox||!sheetBox||(header&&!headerBox))throw new Error(label+': sheet or bottom navigation has no visible geometry');
  const sheetTop=headerBox?headerBox.y:sheetBox.y;
  const sheetBottom=sheetBox.y+sheetBox.height;
  if(sheetBottom>navBox.y-2){
    const computed=await sheet.evaluate(el=>({position:getComputedStyle(el).position,bottom:getComputedStyle(el).bottom,maxHeight:getComputedStyle(el).maxHeight,transform:getComputedStyle(el).transform}));
    throw new Error(label+': sheet overlaps the persistent bottom navigation '+JSON.stringify({sheetBox,headerBox,navBox,computed}));
  }
  if(navBox.y+navBox.height>viewportHeight+1)throw new Error(label+': bottom navigation is outside the viewport');
  if(sheetBottom-sheetTop>viewportHeight*.8+2)throw new Error(label+': sheet exceeds the 80dvh maximum');
  if(await nav.evaluate(el=>getComputedStyle(el).display)==='none')throw new Error(label+': bottom navigation was hidden');
  return {sheet:{x:sheetBox.x,y:sheetTop,width:sheetBox.width,height:sheetBottom-sheetTop},bottomNav:{x:navBox.x,y:navBox.y,width:navBox.width,height:navBox.height}};
};
try{
  await page.goto('http://127.0.0.1:4173/login',{waitUntil:'domcontentloaded'});
  const teacher=page.locator('.demo-access button').filter({hasText:'المعلم'}).first();
  await teacher.waitFor({state:'visible'});
  await teacher.click();
  await page.waitForURL('**/teacher',{timeout:10000});
  await page.goto('http://127.0.0.1:4173/teacher?tab=profile',{waitUntil:'domcontentloaded'});
  await page.locator('.fb-profile').waitFor({state:'visible'});
  await page.getByRole('button',{name:/تعديل الملف الشخصي/}).click();
  const profile=page.locator('.profile-edit-bottom-sheet');
  await profile.waitFor({state:'visible'});
  await page.waitForFunction(()=>{
    const sheet=document.querySelector('.profile-edit-bottom-sheet');
    const nav=document.querySelector('.mobile-bottom-nav');
    return Boolean(sheet&&nav&&sheet.getBoundingClientRect().bottom<=nav.getBoundingClientRect().top-1);
  },{},{timeout:6000});
  const profileGeometry=await assertSheetAboveNav(profile,'Profile editor');
  await page.screenshot({path:path.join(out,'profile-sheet-'+viewportWidth+'.png'),fullPage:false});
  await page.getByRole('button',{name:/إغلاق/}).last().click().catch(async()=>{await page.keyboard.press('Escape')});
  await page.locator('.fb-profile').waitFor({state:'visible'});
  await page.locator('.fb-tabs button').filter({hasText:'السوشيال'}).click();
  const disclosure=page.locator('.fb-social-disclosure').first();
  await disclosure.waitFor({state:'visible'});
  await disclosure.locator(':scope > summary').click();
  await disclosure.waitFor({state:'visible'});
  await page.waitForFunction(()=>document.querySelector('.fb-social-disclosure')?.getAttribute('data-os223-presentation')==='sheet');
  const form=disclosure.locator(':scope > form');
  await page.waitForFunction(()=>{
    const sheet=document.querySelector('.fb-social-disclosure');
    const form=sheet?.querySelector(':scope > form');
    const nav=document.querySelector('.mobile-bottom-nav');
    return Boolean(form&&nav&&form.getBoundingClientRect().bottom<=nav.getBoundingClientRect().top-1);
  },{},{timeout:6000});
  const formGeometry=await assertSheetAboveNav(form,'Shared form sheet',disclosure.locator(':scope > summary'));
  const overflow=await form.evaluate(el=>({overflowY:getComputedStyle(el).overflowY,maxHeight:getComputedStyle(el).maxHeight,scrollHeight:el.scrollHeight,clientHeight:el.clientHeight}));
  if(!['auto','scroll'].includes(overflow.overflowY))throw new Error('Shared form sheet content is not internally scrollable: '+JSON.stringify(overflow));
  await page.screenshot({path:path.join(out,'form-sheet-'+viewportWidth+'.png'),fullPage:false});
  await page.goto('http://127.0.0.1:4173/teacher?tab=calendar',{waitUntil:'domcontentloaded'});
  const canonicalLessonLink=page.locator('.class-row .session-control-btn').first();
  await canonicalLessonLink.waitFor({state:'visible',timeout:10000});
  await canonicalLessonLink.click();
  await page.waitForURL(url=>url.pathname.startsWith('/teacher/session/'),{timeout:10000});
  const lesson=page.locator('.lesson-bottom-sheet').filter({hasText:'تسجيل حضور الطالب'});
  await lesson.waitFor({state:'visible'});
  await lesson.locator(':scope > summary').click();
  await page.waitForFunction(()=>document.querySelector('.lesson-bottom-sheet[open]')!==null);
  const lessonBody=lesson.locator('.lesson-sheet-body');
  await page.waitForFunction(()=>{
    const sheet=document.querySelector('.lesson-bottom-sheet[open]');
    const body=sheet?.querySelector('.lesson-sheet-body');
    const nav=document.querySelector('.mobile-bottom-nav');
    return Boolean(body&&nav&&body.getBoundingClientRect().bottom<=nav.getBoundingClientRect().top-1);
  },{},{timeout:6000});
  const lessonGeometry=await assertSheetAboveNav(lessonBody,'Lesson quick action',lesson.locator(':scope > summary'));
  await page.screenshot({path:path.join(out,'lesson-sheet-'+viewportWidth+'.png'),fullPage:false});
  await page.goto('http://127.0.0.1:4173/login',{waitUntil:'domcontentloaded'});
  const admin=page.locator('.demo-access button').filter({hasText:'الأدمن'}).first();
  await admin.waitFor({state:'visible'});
  await admin.click();
  await page.waitForURL('**/admin',{timeout:10000});
  await page.getByRole('button',{name:/الإشعارات|Notifications/}).click();
  const notification=page.locator('.notification-popover');
  await notification.waitFor({state:'visible'});
  const notificationGeometry=await assertSheetAboveNav(notification,'Admin notifications');
  const notificationMetrics=await notification.evaluate(el=>{
    const rect=el.getBoundingClientRect();
    const bell=document.querySelector('.notification-wrap .top-icon').getBoundingClientRect();
    const expectedWidth=Math.min(290,innerWidth-24);const expectedLeft=Math.min(Math.max(12,bell.left+bell.width/2-expectedWidth/2),innerWidth-expectedWidth-12);return {position:getComputedStyle(el).position,top:getComputedStyle(el).top,bottom:getComputedStyle(el).bottom,maxHeight:getComputedStyle(el).maxHeight,overflowY:getComputedStyle(el).overflowY,width:rect.width,height:rect.height,left:rect.left,right:rect.right,panelTop:rect.top,panelBottom:rect.bottom,bellBottom:bell.bottom,expectedLeft};
  });
  if(notificationMetrics.position!=='fixed'||notificationMetrics.width>290.5||Math.abs(notificationMetrics.left-notificationMetrics.expectedLeft)>1||notificationMetrics.height>viewportHeight*.70||notificationMetrics.panelTop<notificationMetrics.bellBottom-1||notificationMetrics.panelTop>notificationMetrics.bellBottom+20||notificationMetrics.panelBottom>=notificationGeometry.bottomNav.y||!['auto','scroll'].includes(notificationMetrics.overflowY))throw new Error('Admin notifications must be a compact bell-anchored popover above the persistent nav, not a Bottom Sheet: '+JSON.stringify({notificationMetrics,notificationGeometry}));
  await page.screenshot({path:path.join(out,'admin-notifications-'+viewportWidth+'.png'),fullPage:false});
  await page.goto('http://127.0.0.1:4173/admin?tab=notifications',{waitUntil:'domcontentloaded'});
  await page.locator('.app-topbar .top-actions').waitFor({state:'visible'});
  const adminFormSheet=page.locator('details.form-disclosure').filter({has:page.locator('form.admin-form')}).first();
  const adminFormSummary=adminFormSheet.locator(':scope > summary');
  await adminFormSummary.waitFor({state:'visible'});
  await adminFormSummary.click();
  const adminForm=adminFormSheet.locator(':scope > form');
  await page.waitForFunction(()=>{
    const sheet=document.querySelector('details.form-disclosure[open][data-os223-presentation="sheet"]');
    const form=sheet?.querySelector(':scope > form');
    const nav=document.querySelector('.mobile-bottom-nav');
    const route=document.querySelector('.route-transition');
    return Boolean(sheet&&form&&nav&&route&&getComputedStyle(route).transform==='none'&&sheet.getAnimations({subtree:true}).every(animation=>animation.playState!=='running')&&form.getBoundingClientRect().bottom<=nav.getBoundingClientRect().top-2);
  },{},{timeout:6000});
  const adminFormGeometry=await assertSheetAboveNav(adminForm,'Admin notification form');
  const adminFormMetrics=await adminFormSheet.evaluate(el=>{
    const form=el.querySelector(':scope > form');
    const nav=document.querySelector('.mobile-bottom-nav');
    const route=el.closest('.route-transition');
    const formRect=form.getBoundingClientRect();
    const navRect=nav.getBoundingClientRect();
    const style=getComputedStyle(form);
    const navPoint=document.elementFromPoint(navRect.left+navRect.width/2,navRect.top+navRect.height/2); return {position:getComputedStyle(el).position,formBottom:formRect.bottom,bottomNavTop:navRect.top,clearance:navRect.top-formRect.bottom,overflowY:style.overflowY,maxHeight:style.maxHeight,scrollHeight:form.scrollHeight,clientHeight:form.clientHeight,routeTransform:route?getComputedStyle(route).transform:'missing',navVisible:getComputedStyle(nav).display!=='none'&&getComputedStyle(nav).visibility!=='hidden',navReceivesHit:Boolean(navPoint&&(navPoint===nav||nav.contains(navPoint)))};
  });
  if(adminFormMetrics.position!=='fixed'||adminFormMetrics.clearance<2||adminFormMetrics.overflowY!=='auto'||adminFormMetrics.routeTransform!=='none'||!adminFormMetrics.navVisible||!adminFormMetrics.navReceivesHit)throw new Error('Admin notification form is not viewport-anchored above the persistent navigation: '+JSON.stringify(adminFormMetrics));
  await page.screenshot({path:path.join(out,'admin-notification-form-sheet-'+viewportWidth+'.png'),fullPage:false});
  await page.goto('http://127.0.0.1:4173/admin?tab=plans',{waitUntil:'domcontentloaded'});
  await page.locator('.app-topbar .top-actions').waitFor({state:'visible'});
  const comingSoonState=page.locator('.plans-admin .plan-coming-soon');
  await comingSoonState.waitFor({state:'visible'});
  const planPageMetrics=await page.locator('.plans-admin').evaluate(el=>{
    const nav=document.querySelector('.mobile-bottom-nav');
    const cards=[...el.querySelectorAll('.plan-card')];
    const comingSoon=el.querySelector('.plan-coming-soon .feature-coming-soon')?.textContent?.trim()||'';
    const create=[...el.querySelectorAll('button')].find(button=>/باقة جديدة|New plan/.test(button.textContent||''));
    return {cards:cards.length,comingSoon,comingSoonVisible:Boolean(comingSoon),createActionVisible:Boolean(create),bottomNavDisplay:nav?getComputedStyle(nav).display:'missing'};
  });
  if(planPageMetrics.cards!==0||!planPageMetrics.comingSoonVisible||!/(قريبًا|Coming soon)/i.test(planPageMetrics.comingSoon)||planPageMetrics.createActionVisible||planPageMetrics.bottomNavDisplay==='none')throw new Error('Demo package state must be a designed Coming soon state with no placeholder prices or create/publish action: '+JSON.stringify(planPageMetrics));
  await page.screenshot({path:path.join(out,'admin-plan-coming-soon-'+viewportWidth+'.png'),fullPage:false});

  if(errors.length)throw new Error('Bottom Sheet runtime errors: '+JSON.stringify(errors));
  const evidence={viewport:{width:viewportWidth,height:viewportHeight},profileGeometry,formGeometry,lessonGeometry,notificationGeometry,notificationMetrics,adminFormGeometry,adminFormMetrics,planPageMetrics,formScroll:overflow,bottomNavigationVisible:true,errors};
  fs.writeFileSync(path.join(out,'bottom-sheets-'+viewportWidth+'.json'),JSON.stringify(evidence,null,2));
  console.log('BOTTOM SHEETS '+viewportWidth+' PASS',evidence);
}finally{await browser.close();}
