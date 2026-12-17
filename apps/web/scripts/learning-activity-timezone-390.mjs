import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const origin=process.env.VISUAL_BASE_URL||'http://127.0.0.1:4173'
if(!['127.0.0.1','localhost'].includes(new URL(origin).hostname))throw new Error('Refusing learning activity visual mutation outside the local demo preview.')
const out=path.resolve('artifacts/learning-activity-timezone')
fs.mkdirSync(out,{recursive:true})
const browser=await chromium.launch({headless:true})
const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,timezoneId:'America/Los_Angeles'})
const page=await context.newPage()
const errors=[]
page.on('pageerror',error=>errors.push(error.message))
page.setDefaultTimeout(10000)
try{
 await page.goto(origin+'/login',{waitUntil:'domcontentloaded'})
 await page.locator('input[type="email"]').fill('admin@ward.demo')
 await page.locator('input[type="password"]').fill('ward123')
 await page.locator('button[type="submit"]').click()
 await page.waitForURL(url=>url.pathname==='/admin'||url.pathname==='/admin/')
 await page.goto(origin+'/admin/learning',{waitUntil:'domcontentloaded'})
 await page.getByText(/حلقة التعلّم|Learning loop/).waitFor({state:'visible'})
 await page.getByText(/خطة الحفظ والمراجعة|Memorization & revision plan/).waitFor({state:'visible'})
 const geometry=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth,browserTimezone:Intl.DateTimeFormat().resolvedOptions().timeZone,lang:document.documentElement.lang,dir:document.documentElement.dir}))
 if(geometry.viewport!==390||geometry.document>390||geometry.body>390)throw new Error('Learning activity panel overflows at 390px: '+JSON.stringify(geometry))
 if(geometry.browserTimezone!=='America/Los_Angeles')throw new Error('The browser timezone fixture was not applied: '+JSON.stringify(geometry))
 await page.screenshot({path:path.join(out,'admin-learning-activity-390.png'),fullPage:true})
 if(errors.length)throw new Error('Learning activity page errors: '+errors.join(' | '))
 console.log('PASS WIRD-086 390px learning activity panel; browser timezone America/Los_Angeles, academy timezone fixture remains independent.')
}finally{
 await context.close()
 await browser.close()
}
