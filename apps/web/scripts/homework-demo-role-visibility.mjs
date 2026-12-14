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
for(const role of roles){
 await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
 const demoRoleName={student:'الطالب',teacher:'المعلم',admin:'الأدمن'}[role.key];
 await page.getByRole('button',{name:new RegExp('جرّب كـ '+demoRoleName)}).click();
 // The demo shortcut establishes the selected role; route navigation is explicit in
 // the existing acceptance flow, so do not wait for a redirect that never occurs.
 await page.goto(origin+role.home,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>{const loader=document.querySelector('.academy-loader');return !loader||getComputedStyle(loader).visibility==='hidden'||getComputedStyle(loader).opacity==='0'});
 await page.goto(origin+role.home+'/learning',{waitUntil:'domcontentloaded'});
 await page.getByRole('heading',{name:/المسابقات والصوتيات والواجبات والتقارير|Contests, recitations, assignments & reports/}).waitFor();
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
  const submittedCard=page.locator('article').filter({hasText:'تسميع سورة النبأ — بانتظار مراجعة المعلم'});
  const submittedText=(await submittedCard.innerText()).replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
  if(!submittedText.includes('تمت مراجعة الآيات 1–10 وتسجيل التسميع.'))
   throw new Error('Student does not see the submitted homework content: '+JSON.stringify(await submittedCard.innerText()));
 }
 if(role.key==='teacher'){
  if(!(await page.getByRole('button',{name:'اعتماد التسليم'}).isVisible()))
   throw new Error('Teacher does not see the submitted homework review action.');
  if(!(await page.getByRole('button',{name:'طلب إعادة'}).isVisible()))
   throw new Error('Teacher does not see the revision action.');
 }
 if(role.key==='admin'){
  if(!(await page.locator('details.form-disclosure').first().isVisible()))
   throw new Error('Admin homework assignment panel is missing.');
  if(await page.locator('details.form-disclosure[open]').count())
   throw new Error('Admin form opened by default.');
 }
 await page.screenshot({path:path.join(out,role.key+'-homework-demo-390.png'),fullPage:true});
 evidence.push({role:role.key,viewport:390,visibleHomeworkCards:visible.homeworkCards.length,openForms:visible.openForms,homeworkTitles:visible.homeworkCards});
}
if(errors.length)throw new Error('Runtime errors: '+JSON.stringify(errors));
fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify({
 status:'passed',classification:'seeded client-side demo fixture; NOT authenticated live Supabase evidence',
 origin,viewport:390,roles:evidence,runtimeErrors:errors,
 screenshots:fs.readdirSync(out).filter(name=>name.endsWith('.png'))
},null,2));
await browser.close();
console.log('SEEDED DEMO HOMEWORK ROLE VISIBILITY PASS (NOT LIVE AUTH)');
