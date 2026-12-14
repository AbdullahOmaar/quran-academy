import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const origin=process.env.LIVE_VISUAL_BASE_URL||'https://wirdacademy.pages.dev';
const out=path.resolve('artifacts/live-filled-demo-390');
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1});
const page=await context.newPage();
page.setDefaultTimeout(12000);
page.setDefaultNavigationTimeout(20000);
const errors=[];
const authUsers=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('response',async response=>{
 const url=response.url();
 const isSupabaseIdentity=url.includes('/auth/v1/user')||url.includes('/auth/v1/token');
 if(isSupabaseIdentity&&response.status()===200){
  try{
   const value=await response.json();
   const user=value?.user||value;
   if(user?.id)authUsers.push({id:user.id,email:user.email||''});
  }catch{}
 }
});
const roles=[
 {key:'student',label:'الطالب',route:'/student',learning:'/student/learning'},
 {key:'teacher',label:'المعلم',route:'/teacher',learning:'/teacher/learning'},
 {key:'admin',label:'الأدمن',route:'/admin',learning:'/admin/learning'}
];
const requiredSecrets=roles.flatMap(role=>[
 'LIVE_DEMO_'+role.key.toUpperCase()+'_EMAIL',
 'LIVE_DEMO_'+role.key.toUpperCase()+'_PASSWORD'
]);
const missingSecrets=requiredSecrets.filter(name=>!process.env[name]?.trim());
async function writeSummary(value){
 fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(value,null,2));
}
if(missingSecrets.length){
 await page.goto(origin+'/login',{waitUntil:'domcontentloaded'});
 await page.screenshot({path:path.join(out,'live-login-missing-owner-secrets-390.png'),fullPage:true});
 await writeSummary({
  status:'blocked_missing_owner_secrets',origin,viewport:390,
  missingSecrets,requiredSecrets,
  note:'No demo/localStorage login, account creation, password reset, or credential mutation was attempted.',
  screenshots:['live-login-missing-owner-secrets-390.png']
 });
 await browser.close();
 console.error('LIVE DEMO BLOCKED — missing owner-managed GitHub Actions secrets: '+missingSecrets.join(', '));
 process.exitCode=1;
}else{
async function capture(name){
 const metrics=await page.evaluate(()=>({
  viewport:innerWidth,document:document.documentElement.scrollWidth,
  body:document.body.scrollWidth,
  text:(document.querySelector('.dashboard-content')?.innerText||'').trim().length,
  lang:document.documentElement.lang,dir:document.documentElement.dir
 }));
 if(metrics.viewport!==390||metrics.document>390||metrics.body>390||metrics.text<80)
  throw new Error(name+' live filled-demo assertion failed '+JSON.stringify(metrics));
 await page.screenshot({path:path.join(out,name+'.png'),fullPage:true});
 return metrics;
}
async function loginWithOwnerCredentials(role){
 const email=process.env['LIVE_DEMO_'+role.key.toUpperCase()+'_EMAIL']?.trim();
 const password=process.env['LIVE_DEMO_'+role.key.toUpperCase()+'_PASSWORD'];
 if(!email||!password)throw new Error('Missing owner-managed credentials for '+role.key);
 await page.goto(origin+'/login',{waitUntil:'domcontentloaded'});
 await page.locator('.login-card input[type="email"]').fill(email);
 await page.locator('.login-card input[type="password"]').fill(password);
 await page.locator('.login-card button[type="submit"]').click();
 await page.waitForURL(url=>url.pathname===role.route||url.pathname.startsWith(role.route+'/'));
 await page.waitForFunction(()=>!!document.querySelector('.app-topbar .top-actions'));
 const auth=authUsers.find(user=>user.email.toLowerCase()===email.toLowerCase());
 if(!auth)throw new Error(role.key+' login did not produce a verified Supabase auth response for the supplied account.');
 return auth.id;
}
async function verifyLiveHomework(role,authUserId){
 const responsePromise=page.waitForResponse(response=>
  response.url().includes('/rest/v1/homework_assignments')&&response.request().method()==='GET',
  {timeout:15000}
 );
 await page.goto(origin+role.learning,{waitUntil:'domcontentloaded'});
 await page.getByRole('heading',{name:/المسابقات والصوتيات والواجبات والتقارير|Contests, recitations, assignments & reports/}).waitFor();
 const response=await responsePromise;
 if(!response.ok())throw new Error(role.key+' homework_assignments read failed with HTTP '+response.status());
 const rows=await response.json();
 if(!Array.isArray(rows)||rows.length===0)
  throw new Error(role.key+' authenticated account returned no real homework_assignments rows; no local/demo fixture is accepted.');
 const visibleRows=rows.filter(row=>row?.title&&row.id);
 let visibleTitle='';
 for(const row of visibleRows){
  const candidate=page.getByText(row.title,{exact:true}).first();
  if(await candidate.count()&&await candidate.isVisible()){visibleTitle=row.title;break}
 }
 if(!visibleTitle)throw new Error(role.key+' API returned homework rows but none were rendered in this role UI; verify role scoping and homework list rendering.');
 const openForms=await page.locator('details.form-disclosure[open]').count();
 if(openForms)throw new Error(role.key+' learning screen opened a form by default.');
 if(role.key==='student'){
  const unsubmitted=visibleRows.find(row=>!(row.homework_submissions||[]).length);
  if(unsubmitted){
   const answer=page.locator('textarea[placeholder*="اكتب إجابتك"], textarea[placeholder*="Write your answer"]');
   if(!(await answer.count())||!(await answer.first().isVisible()))
    throw new Error('Student assignment is present, but the real homework answer field is not visible.');
  }else{
   const submitted=visibleRows.some(row=>(row.homework_submissions||[]).length>0);
   if(!submitted)throw new Error('Student account has no assignment with a verifiable submission state.');
  }
 }else if(role.key==='teacher'){
  const hasSubmission=visibleRows.some(row=>(row.homework_submissions||[]).length>0);
  if(hasSubmission&&!(await page.getByRole('button',{name:/اعتماد التسليم|Approve submission/}).count()))
   throw new Error('Teacher has submitted homework data but no review action is rendered.');
 }
 return {apiStatus:response.status(),apiRows:rows.length,visibleTitle,authUserVerified:true};
}
for(const role of roles){
 const userId=await loginWithOwnerCredentials(role);
 await page.goto(origin+role.route,{waitUntil:'domcontentloaded'});
 await page.locator('.app-topbar .top-actions').waitFor();
 await page.waitForFunction(()=>{const l=document.querySelector('.academy-loader');return !l||getComputedStyle(l).visibility==='hidden'||getComputedStyle(l).opacity==='0'});
 await capture(role.key+'-dashboard-ar-390');
 await verifyLiveHomework(role,userId);
 await capture(role.key+'-learning-ar-390');
 await page.goto(origin+role.route+'?tab=profile',{waitUntil:'domcontentloaded'});
 await page.getByRole('button',{name:/السوشيال|Social/}).click();
 await page.getByText('المنشورات',{exact:true}).waitFor();
 await capture(role.key+'-profile-social-ar-390');
 await page.locator('.mobile-toggle').click().catch(()=>{});
 await page.locator('#academy-drawer .drawer-logout').click();
}
if(errors.length)throw new Error('Live filled-demo runtime errors '+JSON.stringify(errors));
await writeSummary({
 status:'passed',origin,viewport:390,authentication:'owner-managed Supabase accounts',
 roles:roles.map(role=>role.key),homeworkEvidence:'authenticated REST read + role UI rendering',
 runtimeErrors:errors,screenshots:fs.readdirSync(out).filter(file=>file.endsWith('.png'))
});
await browser.close();
console.log('LIVE AUTHENTICATED HOMEWORK + FILLED DEMO 390px PASS');
}
