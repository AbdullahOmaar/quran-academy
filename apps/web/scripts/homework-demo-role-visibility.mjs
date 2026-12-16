import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const origin=process.env.VISUAL_BASE_URL||'http://127.0.0.1:4173';
const out=path.resolve('artifacts/homework-demo-role-visibility');
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1});
const page=await context.newPage();
page.setDefaultTimeout(12000);
const errors=[];
page.on('pageerror',error=>errors.push(error.message));
await page.goto(origin+'/login',{waitUntil:'domcontentloaded'});
await page.screenshot({path:path.join(out,'login-demo-390.png'),fullPage:true});
const now=new Date();
const due=new Date(now.getTime()+3*86400000).toISOString();
const submittedAt=new Date(now.getTime()-3600000).toISOString();
const assignment=(id,title,submission)=>({
 id,studentId:'s1',teacherId:'t1',title,
 instructions:'مراجعة سورة الملك والآيات المحددة.',
 dueAt:due,status:submission?'submitted':'assigned',
 ...(submission?{submission:{id:'submission-'+id,submissionText:submission,attachmentUrl:null,submittedAt,status:'submitted',feedback:null}}:{})
});
const fixture={
 contests:[],entries:[],audio:[],
 homework:[
  assignment('demo-homework-pending','واجب مراجعة سورة الملك — مطلوب التسليم',null),
  assignment('demo-homework-submitted','تسميع سورة النبأ — بانتظار مراجعة المعلم','تمت مراجعة الآيات 1–10 وتسجيل التسميع.')
 ],
 reports:[]
};
await context.addInitScript(value=>{
 localStorage.setItem('ward-loop1304-learning-v1',JSON.stringify(value));
},fixture);
const roles=[
 {key:'student',home:'/student',card:0},
 {key:'teacher',home:'/teacher',card:1},
 {key:'admin',home:'/admin',card:2}
];
const evidence=[];
const assertReadableAction=async(button,label)=>{
 const colors=await button.evaluate(el=>{
  const style=getComputedStyle(el);
  const parse=value=>{const match=value.match(/[\d.]+/g);return match?.slice(0,3).map(Number)||null};
  const linear=value=>{const channel=value/255;return channel<=0.04045?channel/12.92:((channel+0.055)/1.055)**2.4};
  const luminance=rgb=>0.2126*linear(rgb[0])+0.7152*linear(rgb[1])+0.0722*linear(rgb[2]);
  const foreground=parse(style.color),background=parse(style.backgroundColor);
  const ratio=foreground&&background?(Math.max(luminance(foreground),luminance(background))+0.05)/(Math.min(luminance(foreground),luminance(background))+0.05):0;
  return {color:style.color,background:style.backgroundColor,contrast:ratio,opacity:style.opacity};
 });
 if(colors.background==='rgba(0, 0, 0, 0)'||colors.contrast<4.5||Number(colors.opacity)<0.99)
  throw new Error(label+' action must have a visible background and at least 4.5:1 text contrast: '+JSON.stringify(colors));
 return colors;
};
for(const role of roles){
 const email=role.key==='student'?'youssef@ward.demo':role.key==='teacher'?'ahmed@ward.demo':'admin@ward.demo';
 await page.goto(origin+'/login',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>{const loader=document.querySelector('.academy-loader');return !loader||getComputedStyle(loader).visibility==='hidden'||getComputedStyle(loader).opacity==='0'});
 await page.locator('input[type="email"]').fill(email);
 await page.locator('input[type="password"]').fill('ward123');
 await page.locator('.login-card button[type="submit"]').click();
 await page.waitForURL('**/'+role.key,{timeout:10000});
 await page.waitForFunction(()=>{const loader=document.querySelector('.academy-loader');return !loader||getComputedStyle(loader).visibility==='hidden'||getComputedStyle(loader).opacity==='0'});
 await page.goto(origin+role.home+'/learning',{waitUntil:'domcontentloaded'});
 await page.getByText('واجب مراجعة سورة الملك — مطلوب التسليم',{exact:true}).waitFor();
 await page.getByText('واجب مراجعة سورة الملك — مطلوب التسليم',{exact:true}).waitFor();
 await page.getByText('تسميع سورة النبأ — بانتظار مراجعة المعلم',{exact:true}).waitFor();
 const visible=await page.evaluate(()=>({
  width:innerWidth,documentWidth:document.documentElement.scrollWidth,
  homeworkCards:[...document.querySelectorAll('article')].filter(el=>/واجب مراجعة سورة الملك|تسميع سورة النبأ/.test(el.innerText)).map(el=>el.innerText),
  openForms:document.querySelectorAll('details.form-disclosure[open]').length
 }));
 if(visible.width!==390||visible.documentWidth>390||visible.homeworkCards.length!==2||visible.openForms!==0)
  throw new Error(role.key+' homework role visibility contract failed '+JSON.stringify(visible));
 if(role.key==='student'){
  if(!(await page.getByPlaceholder('اكتب إجابتك أو وصف التسميع').isVisible()))
   throw new Error('Student does not see the pending assignment answer field.');
  const submit=page.getByRole('button',{name:'تسليم الواجب'});
  if(!(await submit.isVisible()))throw new Error('Student submit action is missing.');
  await assertReadableAction(submit,'student submit homework');
  const submittedCard=page.locator('article').filter({hasText:'تسميع سورة النبأ — بانتظار مراجعة المعلم'});
  const submittedText=(await submittedCard.innerText()).replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
  if(!submittedText.includes('تمت مراجعة الآيات 1–10 وتسجيل التسميع.'))
   throw new Error('Student does not see the submitted homework content: '+JSON.stringify(await submittedCard.innerText()));
  if(await submittedCard.locator('details.form-disclosure').filter({hasText:'مراجعة التسليم'}).count())
   throw new Error('Student must not receive teacher homework review controls.');
 }
 if(role.key==='teacher'){
  const submittedCard=page.locator('article').filter({hasText:'تسميع سورة النبأ — بانتظار مراجعة المعلم'});
  const reviewSheet=submittedCard.locator('details.form-disclosure').filter({hasText:'مراجعة التسليم'});
  if(await reviewSheet.count()!==1)
   throw new Error('Assigned teacher review sheet is missing: '+JSON.stringify(await submittedCard.innerText()));
  if(await reviewSheet.evaluate(el=>el.open))
   throw new Error('Teacher review Bottom Sheet must be closed by default.');
  await reviewSheet.locator('summary').click();
  const approve=reviewSheet.getByRole('button',{name:'اعتماد التسليم'});
  const revision=reviewSheet.getByRole('button',{name:'طلب تعديل'});
  if(!(await approve.isVisible()))
   throw new Error('Teacher does not see the submitted homework approval action after opening its review sheet.');
  if(!(await revision.isVisible()))
   throw new Error('Teacher does not see the revision action after opening its review sheet.');
  await assertReadableAction(approve,'teacher approve homework');
  await assertReadableAction(revision,'teacher request revision');
  await reviewSheet.locator('summary').click();
 }
 if(role.key==='admin'){
  if(!(await page.locator('details.form-disclosure').first().isVisible()))
   throw new Error('Admin homework assignment panel is missing.');
  if(await page.locator('details.form-disclosure[open]').count())
   throw new Error('Admin form opened by default.');
  const submittedCard=page.locator('article').filter({hasText:'تسميع سورة النبأ — بانتظار مراجعة المعلم'});
  if(await submittedCard.locator('details.form-disclosure').filter({hasText:'مراجعة التسليم'}).count())
   throw new Error('Academy admin must remain read-only and must not receive a teacher review sheet.');
  if(await submittedCard.getByRole('button',{name:'اعتماد التسليم'}).count())
   throw new Error('Academy admin must not receive the teacher approval action.');
 }
 await page.screenshot({path:path.join(out,role.key+'-homework-ar-390.png'),fullPage:true});
 await page.locator('.top-translate-toggle').click();
 await page.waitForFunction(()=>document.documentElement.lang==='en'&&document.documentElement.dir==='ltr');
 await page.getByText('واجب مراجعة سورة الملك — مطلوب التسليم',{exact:true}).waitFor();
 for(const title of ['واجب مراجعة سورة الملك — مطلوب التسليم','تسميع سورة النبأ — بانتظار مراجعة المعلم'])
  await page.getByText(title,{exact:true}).waitFor();
 const englishMetrics=await page.evaluate(()=>({lang:document.documentElement.lang,dir:document.documentElement.dir,width:innerWidth,documentWidth:document.documentElement.scrollWidth,openForms:document.querySelectorAll('details.form-disclosure[open]').length}));
 if(englishMetrics.lang!=='en'||englishMetrics.dir!=='ltr'||englishMetrics.width!==390||englishMetrics.documentWidth>390||englishMetrics.openForms!==0)
  throw new Error(role.key+' English homework layout contract failed '+JSON.stringify(englishMetrics));
 await page.screenshot({path:path.join(out,role.key+'-homework-en-390.png'),fullPage:true});
 await page.locator('.top-translate-toggle').click();
 await page.waitForFunction(()=>document.documentElement.lang==='ar'&&document.documentElement.dir==='rtl');
 await page.locator('.top-avatar-button').click();
 await page.locator('#academy-drawer.sidebar.open').waitFor();
 await page.locator('#academy-drawer .drawer-logout').click();
 await page.waitForURL(url=>url.pathname==='/login'||url.pathname==='/');
 evidence.push({role:role.key,viewport:390,locales:{ar:{visibleHomeworkCards:visible.homeworkCards.length,openForms:visible.openForms},en:englishMetrics},homeworkTitles:visible.homeworkCards});
}
if(errors.length)throw new Error('Runtime errors: '+JSON.stringify(errors));
fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify({
 status:'passed',classification:'seeded client-side demo fixture; NOT authenticated live Supabase evidence',
 origin,viewport:390,roles:evidence,runtimeErrors:errors,
 screenshots:fs.readdirSync(out).filter(name=>name.endsWith('.png'))
},null,2));
await browser.close();
console.log('SEEDED DEMO HOMEWORK ROLE VISIBILITY PASS (NOT LIVE AUTH)');
