import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const origin=process.env.VISUAL_BASE_URL||'http://127.0.0.1:4173'
if(!['127.0.0.1','localhost'].includes(new URL(origin).hostname))throw new Error('Refusing demo login or local fixture navigation outside localhost.')
const out=path.resolve('artifacts/academy-local-workspace')
fs.mkdirSync(out,{recursive:true})
const browser=await chromium.launch({headless:true})
const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,timezoneId:'America/Los_Angeles'})
const page=await context.newPage()
const errors=[]
page.on('pageerror',error=>errors.push(error.message))
page.setDefaultTimeout(12000)
const roles=[
 {role:'teacher',email:'ahmed@ward.demo',path:'/teacher'},
 {role:'student',email:'youssef@ward.demo',path:'/student'},
 {role:'admin',email:'admin@ward.demo',path:'/admin'}
]
const openLoginInArabic=async()=>{
 await page.goto(origin+'/login',{waitUntil:'domcontentloaded'})
 await page.evaluate(()=>{sessionStorage.removeItem('ward-user');localStorage.setItem('ward-language-v1','ar')})
 await page.reload({waitUntil:'domcontentloaded'})
}
const expectedDate=async language=>page.evaluate(language=>{
 const locale=language==='en'?'en-US':'ar-EG'
 return new Intl.DateTimeFormat(locale,{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Africa/Cairo'}).format(new Date())
},language)
const assertGeometry=async label=>{
 const value=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth,timezone:Intl.DateTimeFormat().resolvedOptions().timeZone}))
 if(value.document>value.viewport||value.body>value.viewport)throw new Error(label+' horizontal overflow: '+JSON.stringify(value))
 if(value.timezone!=='America/Los_Angeles')throw new Error(label+' browser timezone fixture missing: '+JSON.stringify(value))
}
try{
 for(const item of roles){
  await openLoginInArabic()
  await page.locator('input[type="email"]').fill(item.email)
  await page.locator('input[type="password"]').fill('ward123')
  await page.locator('button[type="submit"]').click()
  await page.waitForURL(url=>url.pathname===item.path||url.pathname===item.path+'/')
  await page.locator('.top-date').waitFor({state:'visible'})
  const arabicDate=await expectedDate('ar')
  const renderedArabic=(await page.locator('.top-date').innerText()).trim()
  if(renderedArabic!==arabicDate)throw new Error(item.role+' Arabic topbar date differs from academy date: '+JSON.stringify({renderedArabic,arabicDate}))
  await page.locator('.mobile-bottom-nav').waitFor({state:'visible'})
  await assertGeometry(item.role+' Arabic 390')
  await page.screenshot({path:path.join(out,item.role+'-arabic-390.png'),fullPage:true})
  await page.locator('.top-translate-toggle').click()
  const englishDate=await expectedDate('en')
  const renderedEnglish=(await page.locator('.top-date').innerText()).trim()
  if(renderedEnglish!==englishDate)throw new Error(item.role+' English topbar date differs from academy date: '+JSON.stringify({renderedEnglish,englishDate}))
  await assertGeometry(item.role+' English 390')
  await page.screenshot({path:path.join(out,item.role+'-english-390.png'),fullPage:true})
  await page.goto(origin+item.path+'/learning',{waitUntil:'domcontentloaded'})
  await page.getByRole('heading',{name:/المسابقات والصوتيات والواجبات والتقارير|Contests, recitations, assignments & reports/}).waitFor({state:'visible'})
  for(const heading of [/خطة الحفظ والمراجعة|Memorization & revision plan/,/دفتر أخطاء التسميع|Recitation error notebook/,/التمرين اليومي|Daily practice/,/إنجاز الحلقة|Halaqa progress/])
   await page.getByRole('heading',{name:heading}).waitFor({state:'visible'})
  await page.locator('.mobile-bottom-nav').waitFor({state:'visible'})
  await assertGeometry(item.role+' learning progress 390')
  await page.screenshot({path:path.join(out,item.role+'-learning-progress-390.png'),fullPage:true})
  const planTrigger=page.getByRole('button',{name:/إنشاء خطة لطالب|Create a student plan/}).first()
  if(item.role==='student'){
   const practice=page.getByRole('heading',{name:/التمرين اليومي|Daily practice/}).locator('..').locator('..').locator('..')
   const completeButton=practice.getByRole('button',{name:/أتممت التمرين|Mark as completed/}).first()
   await completeButton.waitFor({state:'visible'})
   await completeButton.click()
   await practice.getByText(/مكتمل|Completed/).first().waitFor({state:'visible'})
  }else{
   const practice=page.getByRole('heading',{name:/التمرين اليومي|Daily practice/}).locator('..').locator('..').locator('..')
   const trigger=practice.getByRole('button',{name:/تحضير تمرين من أحدث تقييم|Prepare from latest assessment/})
   await trigger.waitFor({state:'visible'})
   if(item.role==='teacher'){
    await trigger.click()
    const exerciseSheet=page.locator('details.form-disclosure[open][data-os223-presentation="sheet"]').filter({hasText:/تحضير تمرين يومي|Prepare daily exercise/}).first()
    await exerciseSheet.waitFor({state:'visible'})
    await page.waitForFunction(()=>{const sheet=document.querySelector('details.form-disclosure[open][data-os223-presentation="sheet"]'),nav=document.querySelector('.mobile-bottom-nav');return Boolean(sheet&&nav&&sheet.getBoundingClientRect().bottom<=nav.getBoundingClientRect().top+1)})
    await exerciseSheet.getByLabel(/عنوان التمرين|Exercise title/).fill('Daily review from latest evaluation')
    await exerciseSheet.getByLabel(/خطوات التمرين|Practice instructions/).fill('Review the marked ayah three times, then recite again using the correction note.')
    const exerciseMetrics=await page.evaluate(()=>{const sheet=document.querySelector('details.form-disclosure[open][data-os223-presentation="sheet"]'),nav=document.querySelector('.mobile-bottom-nav'),form=sheet?.querySelector('form');if(!sheet||!nav||!form)return null;return {bottom:sheet.getBoundingClientRect().bottom,navTop:nav.getBoundingClientRect().top,overflow:getComputedStyle(form).overflowY,overscroll:getComputedStyle(form).overscrollBehavior}})
    if(!exerciseMetrics||exerciseMetrics.bottom>exerciseMetrics.navTop+1||exerciseMetrics.overflow!=='auto'||!exerciseMetrics.overscroll.includes('contain'))throw new Error('Daily exercise sheet geometry or internal scrolling failed: '+JSON.stringify(exerciseMetrics))
    await page.screenshot({path:path.join(out,'teacher-daily-exercise-sheet-390.png'),fullPage:true})
    await exerciseSheet.getByRole('button',{name:/اعتماد وإرسال للطالب|Approve & share with student/}).click()
    await exerciseSheet.waitFor({state:'hidden'})
   }
  }
  if(item.role==='student'){
   if(await planTrigger.count())throw new Error('Student received a staff-only learning plan creation form')
  }else{
   if(!(await planTrigger.count()))throw new Error(item.role+' learning plan trigger is missing')
   await planTrigger.click()
   const planSheet=page.locator('details.form-disclosure[open][data-os223-presentation="sheet"]').filter({hasText:/إنشاء خطة لطالب|Create a student plan/}).first()
   if(!(await planSheet.count()))throw new Error(item.role+' learning plan Bottom Sheet did not open')
   await page.waitForFunction(()=>{const sheet=document.querySelector('details.form-disclosure[open][data-os223-presentation="sheet"]'),nav=document.querySelector('.mobile-bottom-nav');return Boolean(sheet&&nav&&sheet.getBoundingClientRect().bottom<=nav.getBoundingClientRect().top+1)},{timeout:5000})
   const sheetMetrics=await page.evaluate(()=>{
    const sheet=document.querySelector('details.form-disclosure[open][data-os223-presentation="sheet"]')
    const nav=document.querySelector('.mobile-bottom-nav'),form=sheet?.querySelector('form')
    if(!sheet||!nav||!form)return null
    const a=sheet.getBoundingClientRect(),b=nav.getBoundingClientRect()
    return {sheetBottom:a.bottom,navTop:b.top,navDisplay:getComputedStyle(nav).display,navPointerEvents:getComputedStyle(nav).pointerEvents,formOverflow:getComputedStyle(form).overflowY,formOverscroll:getComputedStyle(form).overscrollBehavior}
   })
   if(!sheetMetrics||sheetMetrics.sheetBottom>sheetMetrics.navTop+1||sheetMetrics.navDisplay==='none'||sheetMetrics.navPointerEvents==='none'||sheetMetrics.formOverflow!=='auto'||!sheetMetrics.formOverscroll.includes('contain'))
    throw new Error(item.role+' learning plan Bottom Sheet covers navigation or lacks internal scrolling: '+JSON.stringify(sheetMetrics))
   await page.screenshot({path:path.join(out,item.role+'-learning-plan-sheet-390.png'),fullPage:true})
  }
 }
 await page.setViewportSize({width:1440,height:1000})
 await openLoginInArabic()
 await page.setViewportSize({width:1440,height:1000})
 await page.locator('input[type="email"]').fill('admin@ward.demo')
 await page.locator('input[type="password"]').fill('ward123')
 await page.locator('button[type="submit"]').click()
 await page.waitForURL(url=>url.pathname==='/admin'||url.pathname==='/admin/')
 await page.locator('.top-date').waitFor({state:'visible'})
 await page.locator('.top-translate-toggle').click()
 const desktopDate=await expectedDate('en')
 if((await page.locator('.top-date').innerText()).trim()!==desktopDate)throw new Error('1440px admin academy date mismatch')
 await assertGeometry('admin desktop 1440')
 await page.screenshot({path:path.join(out,'admin-english-1440.png'),fullPage:true})
 await page.goto(origin+'/admin/learning',{waitUntil:'domcontentloaded'})
 await page.getByRole('heading',{name:/دفتر أخطاء التسميع|Recitation error notebook/}).waitFor({state:'visible'})
 await page.getByRole('heading',{name:/التمرين اليومي|Daily practice/}).waitFor({state:'visible'})
 await assertGeometry('admin learning desktop 1440')
 await page.screenshot({path:path.join(out,'admin-learning-english-1440.png'),fullPage:true})
 if(errors.length)throw new Error('Browser page errors: '+errors.join(' | '))
 console.log('PASS WIRD-087 academy-local workspace date matrix: student/teacher/admin at 390px Arabic+English; admin at 1440px; browser timezone America/Los_Angeles.')
}finally{
 await context.close()
 await browser.close()
}
