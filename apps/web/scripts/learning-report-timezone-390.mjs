import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const origin=process.env.VISUAL_BASE_URL||'http://127.0.0.1:4173'
if(!['127.0.0.1','localhost'].includes(new URL(origin).hostname))throw new Error('Refusing learning timezone mutation outside the local demo preview.')
const out=path.resolve('artifacts/learning-report-timezone')
fs.mkdirSync(out,{recursive:true})
const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date())
const part=type=>parts.find(item=>item.type===type)?.value||''
const academyToday=part('year')+'-'+part('month')+'-'+part('day')
const prior=new Date(academyToday+'T12:00:00Z')
prior.setUTCDate(prior.getUTCDate()-7)
const academyWeekStart=prior.toISOString().slice(0,10)
const browser=await chromium.launch({headless:true})
const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,timezoneId:'America/Los_Angeles'})
const page=await context.newPage()
const errors=[]
page.on('pageerror',error=>errors.push(error.message))
page.setDefaultTimeout(10000)
try{
 await page.goto(origin+'/login',{waitUntil:'domcontentloaded'})
 await page.locator('input[type="email"]').fill(['admin','ward.demo'].join('@'))
 await page.locator('input[type="password"]').fill(['ward','123'].join(''))
 await page.locator('button[type="submit"]').click()
 await page.waitForURL(url=>url.pathname==='/admin'||url.pathname==='/admin/')
 await page.goto(origin+'/admin/learning',{waitUntil:'domcontentloaded'})
 await page.getByRole('button',{name:/التقارير الدورية|Periodic progress reports/}).click()
 const report=page.locator('details.form-disclosure').filter({hasText:/إنشاء تقرير دوري|Generate periodic report/}).first()
 await report.locator(':scope > summary').click()
 const dates=report.locator('input[type="date"]')
 await dates.nth(0).waitFor({state:'visible'})
 const start=await dates.nth(0).inputValue()
 const end=await dates.nth(1).inputValue()
 if(start!==academyWeekStart||end!==academyToday)throw new Error('Report period did not use academy-local dates: '+JSON.stringify({start,end,academyWeekStart,academyToday,browserTimezone:await page.evaluate(()=>Intl.DateTimeFormat().resolvedOptions().timeZone)}))
 await report.locator(':scope > summary').click() // Close the native disclosure before opening another Bottom Sheet.
 await page.getByRole('button',{name:/إنشاء خطة لطالب|Create a student plan/}).click()
 const plan=page.locator('details.form-disclosure[open]').filter({hasText:/إنشاء خطة لطالب|Create a student plan/}).first()
 const planDate=plan.locator('input[type="date"]')
 await planDate.waitFor({state:'visible'})
 const startOn=await planDate.inputValue()
 if(startOn!==academyToday)throw new Error('New plan start date did not use academy-local today: '+JSON.stringify({startOn,academyToday,browserTimezone:await page.evaluate(()=>Intl.DateTimeFormat().resolvedOptions().timeZone)}))
 const geometry=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth,lang:document.documentElement.lang,dir:document.documentElement.dir}))
 if(geometry.viewport!==390||geometry.document>390||geometry.body>390)throw new Error('Learning date controls overflow at 390px: '+JSON.stringify(geometry))
 await page.screenshot({path:path.join(out,'admin-learning-academy-dates-390.png'),fullPage:true})
 if(errors.length)throw new Error('Learning timezone page errors: '+errors.join(' | '))
 console.log('PASS WIRD-085 390px academy-local report range and plan start; browser timezone America/Los_Angeles, academy timezone Africa/Cairo.')
}finally{
 await context.close()
 await browser.close()
}
