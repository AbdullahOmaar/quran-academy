import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';

const origin=(process.env.LIVE_VISUAL_BASE_URL||'https://wirdacademy.pages.dev').replace(/\/$/,'');
const output=path.resolve('artifacts/live-real-class-390');
await fs.mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true});
const contexts={
 admin:await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1}),
 teacher:await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1}),
 student:await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1})
};
const pages={admin:await contexts.admin.newPage(),teacher:await contexts.teacher.newPage(),student:await contexts.student.newPage()};
const errors={admin:[],teacher:[],student:[]};
for(const role of Object.keys(pages))pages[role].on('pageerror',error=>errors[role].push(error.message));
for(const page of Object.values(pages)){page.setDefaultTimeout(15000);page.setDefaultNavigationTimeout(25000)}
const evidence={origin,viewport:390,authentication:'authenticated Supabase admin, teacher and student accounts'};
const summary=async value=>fs.writeFile(path.join(output,'summary.json'),JSON.stringify(value,null,2));
const route=async(page,target)=>page.evaluate(path=>{history.pushState({},'',path);dispatchEvent(new PopStateEvent('popstate',{state:null}))},target);
async function login(role){
 const page=pages[role],email=process.env['LIVE_DEMO_'+role.toUpperCase()+'_EMAIL']?.trim(),password=process.env['LIVE_DEMO_'+role.toUpperCase()+'_PASSWORD'];
 if(!email||!password)throw new Error('Missing LIVE_DEMO credentials for '+role);
 await page.goto(origin+'/login',{waitUntil:'domcontentloaded'});
 await page.locator('#root > *').first().waitFor({state:'visible',timeout:20000});
 await page.locator('.login-card').waitFor({state:'visible',timeout:20000});
 await page.locator('.login-card input[type="email"]').fill(email);
 await page.locator('.login-card input[type="password"]').fill(password);
 const authPromise=page.waitForResponse(r=>r.url().includes('/auth/v1/token')&&r.request().method()==='POST',{timeout:30000});
 await page.locator('.login-card button[type="submit"]').click();
 const response=await authPromise;
 if(!response.ok())throw new Error(role+' Supabase login failed: HTTP '+response.status());
 const auth=await response.json();
 if(!auth?.user?.id||String(auth.user.email||'').toLowerCase()!==email.toLowerCase())throw new Error(role+' login did not return the expected authenticated identity');
 await page.waitForURL(url=>url.pathname===('/'+role)||url.pathname.startsWith('/'+role+'/'),{timeout:20000});
 await page.locator('.app-topbar .top-actions').waitFor({state:'visible',timeout:20000});
 return auth.user.id;
}
function academyLocalParts(instant,timezone='Africa/Cairo'){
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(instant);
 const value=type=>parts.find(part=>part.type===type)?.value||'';
 return {date:value('year')+'-'+value('month')+'-'+value('day'),time:value('hour')+':'+value('minute')};
}
async function waitForRoleSession(page,role,title){
 await route(page,'/'+role+(role==='student'?'?tab=classes':'?tab=calendar'));
 await page.waitForFunction(expected=>document.body.innerText.includes(expected),title,{timeout:30000});
}
try{
 const [adminUserId]=await Promise.all([login('admin')]);
 await route(pages.admin,'/admin?tab=sessions');
 const disclosure=pages.admin.locator('details.form-disclosure').first();
 await disclosure.locator(':scope > summary').click();
 const form=pages.admin.locator('form.admin-form').filter({hasText:/إنشاء حصة جديدة|Create a new class/}).first();
 await form.waitFor({state:'visible'});
 const studentSelect=form.getByLabel('الطالب');
 const teacherSelect=form.getByLabel('المعلم');
 await pages.admin.screenshot({path:path.join(output,'admin-scheduling-form-390.png'),fullPage:true});
 try{
  await pages.admin.waitForFunction(()=>{const f=document.querySelector('form.admin-form');if(!f)return false;const labels=[...f.querySelectorAll('label')];const student=labels.find(x=>x.textContent.includes('الطالب'))?.querySelector('select');const teacher=labels.find(x=>x.textContent.includes('المعلم'))?.querySelector('select');return Boolean(student&&teacher&&student.options.length>1&&teacher.options.length>1)},null,{timeout:30000});
 }catch(error){
  const options=await Promise.all([studentSelect.locator('option').allTextContents(),teacherSelect.locator('option').allTextContents()]);
  throw new Error('Authenticated admin roster did not load students and teachers: '+JSON.stringify({options})+'; '+error.message);
 }
 const studentOption=await studentSelect.locator('option').evaluateAll(options=>options.find(option=>option.value)?.value||'');
 const teacherOption=await teacherSelect.locator('option').evaluateAll(options=>options.find(option=>option.value)?.value||'');
 if(!studentOption||!teacherOption)throw new Error('Admin scheduling form has no active student or teacher option');
 await studentSelect.selectOption(studentOption);
 await teacherSelect.selectOption(teacherOption);
 const studentName=await studentSelect.locator('option:checked').textContent();
 const teacherName=await teacherSelect.locator('option:checked').textContent();
 const now=new Date(Date.now()+2*60*1000);
 const local=academyLocalParts(now);
 const dateField=form.getByLabel('التاريخ');
 const minDate=await dateField.getAttribute('min');
 if(minDate&&local.date<minDate)throw new Error('Academy date unexpectedly precedes the schedule form minimum: '+JSON.stringify({academyDate:local.date,minDate}));
 const title='متابعة حفظ سورة الملك — وِرد أكاديمي';
 await form.getByLabel('الحلقة').selectOption('');
 await form.getByLabel('عنوان الحصة').fill(title);
 await dateField.fill(local.date);
 await form.getByLabel('الوقت').fill(local.time);
 await form.getByLabel('المدة بالدقائق').fill('45');
 await form.getByLabel('نوع الحصة').selectOption('in_person');
 const submit=form.getByRole('button',{name:/إنشاء الحصة|Create class/});
 await submit.click();
 // Authenticated workspaces use an auth-scoped device cache, never the demo fixture key.
 const sessionsStorageKey='ward-sessions-auth-'+adminUserId;
 await pages.admin.waitForFunction(({key,expected})=>{
  try{return JSON.parse(localStorage.getItem(key)||'[]').find(row=>row.title===expected&&row.id)}catch{return false}
 },{key:sessionsStorageKey,expected:title},{timeout:20000});
 const created=await pages.admin.evaluate(({key,expected})=>JSON.parse(localStorage.getItem(key)||'[]').find(row=>row.title===expected),{key:sessionsStorageKey,expected:title});
 if(!created?.id||created.studentId!==studentOption||created.teacherId!==teacherOption||created.mode!=='in_person'||created.status!=='planned')throw new Error('Admin session did not preserve the selected student, teacher and schedule: '+JSON.stringify(created));
 await fs.writeFile(path.join(output,'session-id.txt'),created.id+'\n');
 // Pass this exact disposable class into the following two-account Mushaf proof.
 if(process.env.GITHUB_ENV)await fs.appendFile(process.env.GITHUB_ENV,'LIVE_DEMO_MUSHAF_SESSION_ID='+created.id+'\n');
 evidence.admin={authenticatedUserId:adminUserId,scheduled:true,sessionId:created.id,title:created.title,studentId:studentOption,studentName:(studentName||'').trim(),teacherId:teacherOption,teacherName:(teacherName||'').trim(),startsAt:created.startsAt,endsAt:created.endsAt,duration:created.duration,mode:created.mode,status:created.status};
 await pages.admin.screenshot({path:path.join(output,'admin-session-scheduled-390.png'),fullPage:true});
 // Verify the server-created session is visible in the assigned teacher's authenticated roster.
 const teacherUserId=await login('teacher');
 await waitForRoleSession(pages.teacher,'teacher',title);
 await route(pages.teacher,'/teacher/session/'+created.id);
 await pages.teacher.locator('.lesson-detail-hero').waitFor({state:'visible',timeout:30000});
 if(!(await pages.teacher.locator('.lesson-detail-hero').innerText()).includes(title))throw new Error('Teacher cannot open the admin-scheduled class');
 const quick=pages.teacher.locator('.teacher-quick-actions');
 await quick.waitFor({state:'visible'});
 const start=quick.locator('.quick-start-btn');
 if(await start.count()&&/بدء الحصة|Start class/.test(await start.first().innerText())){
  if(await start.first().isDisabled())throw new Error('The newly scheduled class is not within the teacher start window');
  await start.first().click();
 }
 await quick.getByText(/الحصة جارية الآن|Class in progress/).waitFor({state:'visible',timeout:10000});
 const attendanceSheet=pages.teacher.locator('.lesson-bottom-sheet').filter({hasText:/تسجيل حضور الطالب|Record student attendance/}).first();
 await attendanceSheet.locator('summary').click();
 await attendanceSheet.locator('select').selectOption('present');
 await attendanceSheet.locator('.quick-save-btn').click();
 const receipt='أكد الخادم حفظ العملية في سجلات الأكاديمية.';
 await attendanceSheet.getByText(receipt,{exact:true}).waitFor({state:'visible',timeout:30000});
 const recitationSheet=pages.teacher.locator('.lesson-bottom-sheet').filter({hasText:/تسجيل نتيجة التسميع|Record recitation result/}).first();
 await recitationSheet.locator('summary').click();
 const quickRecitation=recitationSheet.locator('.quick-recitation');
 await quickRecitation.locator('label').filter({hasText:'النتيجة'}).locator('select').selectOption({label:'جيد جدًا'});
 for(const [label,value] of [['الحفظ','5'],['التجويد','5'],['الطلاقة','4'],['التركيز','5']]){
  await quickRecitation.locator('label').filter({hasText:label}).locator('select').selectOption(value);
 }
 await quickRecitation.locator('label').filter({hasText:'السورة'}).locator('input').fill('سورة الملك');
 await quickRecitation.locator('label').filter({hasText:'الآيات'}).locator('input').fill('١–٥');
 await quickRecitation.locator('input[placeholder*="ملاحظة المعلم"]').fill('أداء ثابت مع تطبيق أحكام التجويد.');
 await quickRecitation.locator('input[placeholder*="الواجب القادم"]').fill('مراجعة سورة الملك، الآيات ١–٥.');
 await quickRecitation.getByRole('button',{name:/حفظ نتيجة التسميع|Save recitation result/}).click();
 await quickRecitation.getByText(receipt,{exact:true}).waitFor({state:'visible',timeout:30000});
 evidence.teacher={authenticatedUserId:teacherUserId,sessionVisible:true,started:true,attendance:{status:'present',serverReceipt:receipt},assessment:{memorization:5,tajweed:5,fluency:4,focus:5,homework:'مراجعة سورة الملك، الآيات ١–٥',serverReceipt:receipt}};
 await pages.teacher.screenshot({path:path.join(output,'teacher-attendance-assessment-homework-390.png'),fullPage:true});
 // The student must see the same server-linked class and the teacher's saved assessment/homework.
 const studentUserId=await login('student');
 await waitForRoleSession(pages.student,'student',title);
 await route(pages.student,'/student/session/'+created.id);
 await pages.student.locator('.lesson-detail-hero').waitFor({state:'visible',timeout:30000});
 await pages.student.getByRole('heading',{name:/تقييم المعلم والواجب|Teacher feedback and homework/}).waitFor({state:'visible',timeout:20000});
 await pages.student.getByText(/مراجعة سورة الملك، الآيات ١–٥/).waitFor({state:'visible',timeout:30000});
 const studentPageText=await pages.student.locator('.lesson-detail-page').innerText();
 if(!studentPageText.includes('جيد جدًا')&&!studentPageText.includes('جيد'))throw new Error('Student lesson view does not show the teacher assessment result');
 evidence.student={authenticatedUserId:studentUserId,sessionVisible:true,assessmentVisible:true,homeworkVisible:true,homework:'مراجعة سورة الملك، الآيات ١–٥'};
 await pages.student.screenshot({path:path.join(output,'student-assessment-homework-390.png'),fullPage:true});
 if(Object.values(errors).some(list=>list.length))throw new Error('Runtime errors during real class journey: '+JSON.stringify(errors));
 evidence.status='passed';
 evidence.sessionId=created.id;
 evidence.runtimeErrors=errors;
 await summary(evidence);
 console.log('LIVE REAL CLASS 390px PASS — admin schedule, teacher attendance/assessment/homework and student visibility confirmed');
}catch(error){
 evidence.status='failed';
 evidence.error=String(error?.stack||error);
 evidence.runtimeErrors=errors;
 await summary(evidence);
 console.error('LIVE REAL CLASS 390px FAILED: '+String(error?.message||error));
 process.exitCode=1;
}finally{
 await Promise.all(Object.values(contexts).map(context=>context.close()));
 await browser.close();
}
