import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
const origin=process.env.VISUAL_BASE_URL||'http://127.0.0.1:4173';
const out=path.resolve('artifacts/academy-scenario');fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:1440,height:1000}});
const page=await context.newPage();const evidence=[];
const check=async(name,fn)=>{await fn();evidence.push(name);console.log('PASS',name)};
try{
 await page.goto(origin,{waitUntil:'networkidle'});
 await page.locator('.academy-loader').waitFor({state:'visible'});
 await page.locator('.academy-loader').waitFor({state:'hidden'});
 await check('Opening loader completes and homepage is interactive',async()=>{await page.getByText('اختار حساب وابدأ التجربة').waitFor()});
 await page.screenshot({path:path.join(out,'01-home-after-loader.png'),fullPage:true});
 await check('Teacher demo login',async()=>{await page.getByRole('button',{name:/جرّب كـ المعلم/}).click();await page.getByText('إدارة الحصة السريعة').waitFor()});
 await check('Teacher starts scheduled session',async()=>{await page.getByRole('button',{name:/بدء الحصة/}).first().click();await page.getByText('الحصة جارية الآن').waitFor()});
 await check('Teacher records attendance',async()=>{await page.locator('.quick-attendance select').selectOption('present');await page.getByRole('button',{name:/حفظ الحضور/}).click();await page.getByText('الحالة المسجلة حاليًا: حاضر').waitFor()});
 await check('Teacher records recitation assessment and journal entry',async()=>{await page.getByRole('button',{name:/حفظ نتيجة التسميع/}).click();await page.getByText('حفظ نتيجة التسميع').waitFor()});
 await check('Teacher finishes session',async()=>{await page.getByRole('button',{name:/إنهاء الحصة/}).click();await page.getByText('الحصة مكتملة').waitFor()});
 await page.getByRole('button',{name:/تسجيل الخروج/}).click();await page.waitForURL('**/');
 await check('Student demo login',async()=>{await page.getByRole('button',{name:/جرّب كـ الطالب/}).click();await page.getByText('رحلتك مستمرة يا يوسف').waitFor()});
 await page.getByRole('link',{name:'حصصي'}).click();
 await check('Student sees assigned completed session',async()=>{await page.getByText('الحصص السابقة').waitFor();await page.getByText('حفظ ومراجعة سورة البقرة').first().waitFor()});
 await page.getByRole('link',{name:'التقييمات'}).click();
 await check('Student sees teacher assessment',async()=>{await page.getByText('تقييمات المعلم').waitFor();await page.getByText('ممتاز').first().waitFor()});
 await check('Student submits teacher review',async()=>{const form=page.locator('form.admin-form').last();await form.locator('textarea').fill('شرح واضح ومتابعة ممتازة.');await form.getByRole('button',{name:/إرسال التقييم/}).click();await page.getByText('شرح واضح ومتابعة ممتازة.').waitFor()});
 await page.screenshot({path:path.join(out,'02-student-evaluations.png'),fullPage:true});
 await page.getByRole('button',{name:/تسجيل الخروج/}).click();await page.waitForURL('**/');
 await check('Admin demo login',async()=>{await page.getByRole('button',{name:/جرّب كـ الأدمن/}).click();await page.getByText('لوحة تحكم وِرد').waitFor()});
 await page.getByRole('link',{name:'سجلات التشغيل'}).click();
 await check('Admin sees attendance, recitation and teacher review tables',async()=>{await page.getByText('الحضور (').waitFor();await page.getByText('نتائج التسميع والتقييم (').waitFor();await page.getByText('تقييمات المعلمين (').waitFor();await page.getByText('يوسف محمد').first().waitFor()});
 await page.screenshot({path:path.join(out,'03-admin-operation-tables.png'),fullPage:true});
 await page.screenshot({path:path.join(out,'04-admin-tables-viewport.png'),fullPage:false});
}catch(error){evidence.push('FAILED: '+error.message);await page.screenshot({path:path.join(out,'failure.png'),fullPage:true}).catch(()=>{});throw error}
finally{fs.writeFileSync(path.join(out,'scenario-results.json'),JSON.stringify({evidence},null,2));await browser.close()}
