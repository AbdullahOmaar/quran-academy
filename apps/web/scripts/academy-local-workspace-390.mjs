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
 {role:'student',email:'youssef@ward.demo',path:'/student'},
 {role:'teacher',email:'ahmed@ward.demo',path:'/teacher'},
 {role:'admin',email:'admin@ward.demo',path:'/admin'}
]
const openLoginInArabic=async()=>{\n await page.goto(origin+'/login',{waitUntil:'domcontentloaded'})\n await page.evaluate(()=>{sessionStorage.removeItem('ward-user');localStorage.setItem('ward-language-v1','ar')})\n await page.reload({waitUntil:'domcontentloaded'})\n}\nconst expectedDate=async language=>page.evaluate(language=>{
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
  await page.goto(origin+'/login',{waitUntil:'domcontentloaded'})
  await page.evaluate(()=>sessionStorage.removeItem('ward-user'))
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
 }
 await page.setViewportSize({width:1440,height:1000})
 await page.goto(origin+'/login',{waitUntil:'domcontentloaded'})
 await page.evaluate(()=>sessionStorage.removeItem('ward-user'))
 await page.locator('input[type="email"]').fill('admin@ward.demo')
 await page.locator('input[type="password"]').fill('ward123')
 await page.locator('button[type="submit"]').click()
 await page.waitForURL(url=>url.pathname==='/admin'||url.pathname==='/admin/')
 await page.locator('.top-date').waitFor({state:'visible'})
 await page.locator('.top-translate-toggle').click()
 const desktopDate=await expectedDate('ar')
 if((await page.locator('.top-date').innerText()).trim()!==desktopDate)throw new Error('1440px admin academy date mismatch')
 await assertGeometry('admin desktop 1440')
 await page.screenshot({path:path.join(out,'admin-arabic-1440.png'),fullPage:true})
 if(errors.length)throw new Error('Browser page errors: '+errors.join(' | '))
 console.log('PASS WIRD-087 academy-local workspace date matrix: student/teacher/admin at 390px Arabic+English; admin at 1440px; browser timezone America/Los_Angeles.')
}finally{
 await context.close()
 await browser.close()
}
