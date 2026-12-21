import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const origin=process.env.LIVE_VISUAL_BASE_URL||'http://127.0.0.1:4173'
const out=path.resolve('artifacts/p3a12-390')
fs.mkdirSync(out,{recursive:true})
const browser=await chromium.launch({headless:true})
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1})
page.setDefaultTimeout(10000)
const runtimeErrors=[]
page.on('pageerror',error=>runtimeErrors.push(error.message))
const evidence=[]
async function login(role){
 await page.goto(origin+'/login',{waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>{const l=document.querySelector('.academy-loader');return !l||getComputedStyle(l).visibility==='hidden'||getComputedStyle(l).opacity==='0'})
 const button=page.locator('.demo-access button').filter({hasText:role}).first()
 await button.waitFor({state:'visible'})
 await button.click()
 await page.waitForURL(role==='الطالب'?'**/student':'**/admin')
 await page.locator('.app-topbar .top-actions').waitFor()
}
async function assert390(label){
 const metrics=await page.evaluate(()=>({
  viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,
  bottomNav:(()=>{const e=document.querySelector('.mobile-bottom-nav');if(!e)return null;const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,height:r.height,visible:getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden'}})()
 }))
 if(metrics.viewport!==390||metrics.documentWidth>390||metrics.bodyWidth>390)throw new Error(label+' has horizontal overflow: '+JSON.stringify(metrics))
 if(!metrics.bottomNav?.visible||metrics.bottomNav.height<1)throw new Error(label+' persistent bottom navigation is not visible: '+JSON.stringify(metrics))
 evidence.push(label+' '+JSON.stringify(metrics))
}
try{
 await login('الطالب')
 await page.goto(origin+'/student?tab=classes',{waitUntil:'domcontentloaded'})
 await page.locator('.app-topbar .top-actions').waitFor()
 const sheet=page.locator('details.form-disclosure').filter({hasText:'طلب تأجيل حصة'}).first()
 await sheet.waitFor({state:'visible'})
 await sheet.locator(':scope > summary').click()
 await page.waitForFunction(el=>el.open&&Boolean(el.dataset.os223Presentation),await sheet.elementHandle(),{timeout:10000})
 await page.waitForFunction(()=>['.app-shell','.app-main','.dashboard-content','.route-transition'].every(selector=>{const el=document.querySelector(selector);return !el||getComputedStyle(el).transform==='none'}),null,{timeout:6000})
 await page.screenshot({path:path.join(out,'student-postponement-sheet-open-390px.png'),fullPage:false})
 // Wait for the sheet-rise animation to finish, then inspect actual geometry instead of
 // hiding a positioning defect behind a timeout-only failure.
 await page.waitForFunction(el=>el.getAnimations().every(animation=>animation.playState!=='running'),await sheet.elementHandle(),{timeout:5000})
 await page.waitForTimeout(100)
 await page.screenshot({path:path.join(out,'student-postponement-sheet-settled-390px.png'),fullPage:false})
 const geometry=await sheet.evaluate(node=>{
  const r=node.getBoundingClientRect(),form=node.querySelector(':scope > form'),fr=form?.getBoundingClientRect(),nav=document.querySelector('.mobile-bottom-nav')?.getBoundingClientRect()
  const ancestors=[];for(let el=node.parentElement;el;el=el.parentElement){const st=getComputedStyle(el),a=el.getBoundingClientRect();ancestors.push({tag:el.tagName,id:el.id,className:typeof el.className==='string'?el.className:'',left:a.left,right:a.right,width:a.width,transform:st.transform,animation:st.animationName,contain:st.contain,willChange:st.willChange,filter:st.filter,perspective:st.perspective})}
  return {presentation:node.dataset.os223Presentation,viewport:{innerWidth,clientWidth:document.documentElement.clientWidth,bodyClientWidth:document.body.clientWidth},overlay:{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,position:getComputedStyle(node).position,transform:getComputedStyle(node).transform,animation:getComputedStyle(node).animationName},form:fr?{left:fr.left,right:fr.right,top:fr.top,bottom:fr.bottom,width:fr.width,scrollHeight:form.scrollHeight,clientHeight:form.clientHeight,overflowY:getComputedStyle(form).overflowY}:null,bottomNav:nav?{left:nav.left,right:nav.right,top:nav.top,width:nav.width}:null,bottomNavTop:nav?.top,formToNavGap:fr&&nav?nav.top-fr.bottom:null,ancestors}
 })
 if(!geometry.form||Math.abs(geometry.form.left)>1||Math.abs(geometry.form.right-390)>1)throw new Error('Student postponement form is not full width: '+JSON.stringify(geometry))
 if(geometry.presentation==='sheet'&&(geometry.bottomNavTop===undefined||Math.abs(geometry.overlay.bottom-geometry.bottomNavTop)>2||geometry.form.bottom>geometry.bottomNavTop-2||geometry.form.overflowY!=='auto'))throw new Error('Student postponement Bottom Sheet is not anchored above the persistent nav with internal scroll: '+JSON.stringify(geometry))
 await assert390('Student postponement form')
 await page.screenshot({path:path.join(out,'student-postponement-sheet-390px.png'),fullPage:false})
 await page.keyboard.press('Escape')
 await page.waitForFunction(el=>!el.open,await sheet.elementHandle())
 await page.locator('.top-avatar-button').click()
 await page.locator('#academy-drawer.sidebar.open').waitFor()
 await page.locator('#academy-drawer .drawer-logout').click()
 await page.waitForURL('**/login')
 await login('الأدمن')
 await page.goto(origin+'/admin?tab=postponements',{waitUntil:'domcontentloaded'})
 await page.locator('.app-topbar .top-actions').waitFor()
 await page.locator('main').waitFor()
 await assert390('Admin postponement queue')
 await page.screenshot({path:path.join(out,'admin-postponement-queue-390px.png'),fullPage:false})
 if(runtimeErrors.length)throw new Error('Browser runtime errors: '+runtimeErrors.join(' | '))
 fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify({status:'passed_fixture',origin,viewport:390,evidence,screenshots:['student-postponement-sheet-open-390px.png','student-postponement-sheet-settled-390px.png','student-postponement-sheet-390px.png','admin-postponement-queue-390px.png'],runtimeErrors,note:'Local demo role fixture only. Database persistence and authenticated two-account proof are recorded separately.'},null,2))
 console.log('P-3A-12 CHANGED-SCREEN 390px FIXTURE PASS',JSON.stringify(evidence))
}catch(error){
 fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify({status:'failed_fixture',origin,viewport:390,evidence,error:String(error?.message||error),runtimeErrors},null,2))
 console.error('P-3A-12 390px FIXTURE FAILED',error)
 process.exitCode=1
}finally{await browser.close()}
