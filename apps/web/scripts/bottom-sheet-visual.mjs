import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const out=path.resolve('artifacts/bottom-sheets');
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1});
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
  const navBox=await nav.boundingBox();
  const sheetBox=await sheet.boundingBox();
  const headerBox=header?await header.boundingBox():null;
  if(!navBox||!sheetBox||(header&&!headerBox))throw new Error(label+': sheet or bottom navigation has no visible geometry');
  const sheetTop=headerBox?headerBox.y:sheetBox.y;
  const sheetBottom=sheetBox.y+sheetBox.height;
  if(sheetBottom>navBox.y+1){
    const computed=await sheet.evaluate(el=>({position:getComputedStyle(el).position,bottom:getComputedStyle(el).bottom,maxHeight:getComputedStyle(el).maxHeight,transform:getComputedStyle(el).transform}));
    throw new Error(label+': sheet overlaps the persistent bottom navigation '+JSON.stringify({sheetBox,headerBox,navBox,computed}));
  }
  if(navBox.y+navBox.height>844+1)throw new Error(label+': bottom navigation is outside the viewport');
  if(sheetBottom-sheetTop>844*.8+2)throw new Error(label+': sheet exceeds the 80dvh maximum');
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
    return Boolean(sheet&&nav&&sheet.getBoundingClientRect().bottom<=nav.getBoundingClientRect().top+1);
  },{},{timeout:6000});
  const profileGeometry=await assertSheetAboveNav(profile,'Profile editor');
  await page.screenshot({path:path.join(out,'profile-sheet-390.png'),fullPage:false});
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
    return Boolean(form&&nav&&form.getBoundingClientRect().bottom<=nav.getBoundingClientRect().top+1);
  },{},{timeout:6000});
  const formGeometry=await assertSheetAboveNav(form,'Shared form sheet',disclosure.locator(':scope > summary'));
  const overflow=await form.evaluate(el=>({overflowY:getComputedStyle(el).overflowY,maxHeight:getComputedStyle(el).maxHeight,scrollHeight:el.scrollHeight,clientHeight:el.clientHeight}));
  if(!['auto','scroll'].includes(overflow.overflowY))throw new Error('Shared form sheet content is not internally scrollable: '+JSON.stringify(overflow));
  await page.screenshot({path:path.join(out,'form-sheet-390.png'),fullPage:false});
  await page.goto('http://127.0.0.1:4173/teacher?tab=calendar',{waitUntil:'domcontentloaded'});
  const lesson=page.locator('.lesson-bottom-sheet').filter({hasText:'تسجيل حضور الطالب'});
  await lesson.waitFor({state:'visible'});
  await lesson.locator(':scope > summary').click();
  await page.waitForFunction(()=>document.querySelector('.lesson-bottom-sheet[open]')!==null);
  const lessonBody=lesson.locator('.lesson-sheet-body');
  await page.waitForFunction(()=>{
    const sheet=document.querySelector('.lesson-bottom-sheet[open]');
    const body=sheet?.querySelector('.lesson-sheet-body');
    const nav=document.querySelector('.mobile-bottom-nav');
    return Boolean(body&&nav&&body.getBoundingClientRect().bottom<=nav.getBoundingClientRect().top+1);
  },{},{timeout:6000});
  const lessonGeometry=await assertSheetAboveNav(lessonBody,'Lesson quick action',lesson.locator(':scope > summary'));
  await page.screenshot({path:path.join(out,'lesson-sheet-390.png'),fullPage:false});
  await page.goto('http://127.0.0.1:4173/login',{waitUntil:'domcontentloaded'});
  const admin=page.locator('.demo-access button').filter({hasText:'الأدمن'}).first();
  await admin.waitFor({state:'visible'});
  await admin.click();
  await page.waitForURL('**/admin',{timeout:10000});
  await page.getByRole('button',{name:/الإشعارات|Notifications/}).click();
  const notification=page.locator('.notification-popover');
  await notification.waitFor({state:'visible'});
  const notificationGeometry=await assertSheetAboveNav(notification,'Admin notifications');
  const notificationMetrics=await notification.evaluate(el=>({position:getComputedStyle(el).position,top:getComputedStyle(el).top,bottom:getComputedStyle(el).bottom,maxHeight:getComputedStyle(el).maxHeight,overflowY:getComputedStyle(el).overflowY,width:el.getBoundingClientRect().width}));
  if(notificationMetrics.position!=='fixed'||Math.abs(parseFloat(notificationMetrics.bottom)-(844-notificationGeometry.bottomNav.y))>1||!['auto','scroll'].includes(notificationMetrics.overflowY)||notificationMetrics.width!==390)throw new Error('Admin notifications do not follow the mobile Bottom Sheet contract: '+JSON.stringify({notificationMetrics,notificationGeometry}));
  await page.screenshot({path:path.join(out,'admin-notifications-390.png'),fullPage:false});
  // The send-notification form lives inside the animated route; verify the fixed sheet
  // remains viewport-relative even while route transitions are active.
  await page.goto('http://127.0.0.1:4173/admin?tab=notifications',{waitUntil:'domcontentloaded'});
  const sendSummary=page.locator('details.form-disclosure > summary').filter({hasText:'إرسال إشعار'}).first();
  await sendSummary.waitFor({state:'visible'});
  await sendSummary.click();
  const sendSheet=page.locator('details.form-disclosure[open][data-os223-presentation="sheet"]').first();
  await sendSheet.waitFor({state:'visible'});
  // The sheet intentionally rises from below the nav; wait for the entrance motion to settle before measuring its final geometry.
  await page.waitForFunction(()=>{
    const sheet=document.querySelector('details.form-disclosure[open][data-os223-presentation="sheet"]');
    const form=sheet?.querySelector(':scope > form');
    const nav=document.querySelector('.mobile-bottom-nav');
    if(!form||!nav)return false;
    return Math.abs(form.getBoundingClientRect().bottom-nav.getBoundingClientRect().top)<=2;
  },{},{timeout:6000});
  const sendForm=sendSheet.locator(':scope > form');
  const sendFormGeometry=await assertSheetAboveNav(sendForm,'Admin send-notification form');
  const sendMetrics=await sendSheet.evaluate(node=>{
    const rect=node.getBoundingClientRect();
    const form=node.querySelector(':scope > form');
    const formRect=form.getBoundingClientRect();
    const formStyle=getComputedStyle(form);
    const nav=document.querySelector('.mobile-bottom-nav');
    const navRect=nav.getBoundingClientRect();
    const navPoint=document.elementFromPoint(navRect.left+navRect.width/2,navRect.top+navRect.height/2);
    return {
      overlay:{left:rect.left,right:rect.right,width:rect.width,top:rect.top,bottom:rect.bottom},
      form:{left:formRect.left,right:formRect.right,bottom:formRect.bottom,overflowY:formStyle.overflowY,overscroll:formStyle.overscrollBehavior},
      nav:{top:navRect.top,bottom:navRect.bottom,visible:getComputedStyle(nav).display!=='none'&&getComputedStyle(nav).visibility!=='hidden'},
      navReceivesHit:Boolean(navPoint&&(navPoint===nav||nav.contains(navPoint)))
    };
  });
  if(Math.abs(sendMetrics.overlay.left)>1||Math.abs(sendMetrics.overlay.right-390)>1||Math.abs(sendMetrics.form.left)>1||Math.abs(sendMetrics.form.right-390)>1||Math.abs(sendMetrics.form.bottom-sendMetrics.nav.top)>2||sendMetrics.form.overflowY!=='auto'||sendMetrics.form.overscroll!=='contain'||!sendMetrics.nav.visible||!sendMetrics.navReceivesHit){
    throw new Error('Admin send-notification form violates the shared mobile Bottom Sheet contract: '+JSON.stringify(sendMetrics));
  }
  await page.screenshot({path:path.join(out,'admin-send-notification-form-390.png'),fullPage:false});

  if(errors.length)throw new Error('Bottom Sheet runtime errors: '+JSON.stringify(errors));
  const evidence={viewport:{width:390,height:844},profileGeometry,formGeometry,lessonGeometry,notificationGeometry,notificationMetrics,sendFormGeometry,sendMetrics,formScroll:overflow,bottomNavigationVisible:true,errors};
  fs.writeFileSync(path.join(out,'bottom-sheets-390.json'),JSON.stringify(evidence,null,2));
  console.log('BOTTOM SHEETS 390 PASS',evidence);
}finally{await browser.close();}
