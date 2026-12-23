import fs from 'node:fs/promises'
import path from 'node:path'
import { chromium } from 'playwright'

const origin=(process.env.LIVE_VISUAL_BASE_URL||'http://127.0.0.1:4173').replace(/\/$/,'')
const commit=process.env.WIRD14_EXPECTED_COMMIT||process.env.GITHUB_SHA||'unknown'
const output=path.resolve('artifacts/wird-14-learning-state-matrix')
await fs.mkdir(output,{recursive:true})
const browser=await chromium.launch({headless:true})
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1})
page.setDefaultTimeout(12000)
page.setDefaultNavigationTimeout(20000)
const runtimeErrors=[]
const mutationRequests=[]
const supabaseRequests=[]
page.on('pageerror',error=>runtimeErrors.push(error.message))
page.on('request',request=>{
 const url=request.url(),method=request.method().toUpperCase()
 if(/supabase\.co/i.test(url))supabaseRequests.push({url,method})
 if(/supabase\.co/i.test(url)&&['POST','PUT','PATCH','DELETE'].includes(method))mutationRequests.push({url,method})
})

const roles=[
 {key:'student',path:'/student',label:/دخول سريع كـ الطالب|Quick sign in as Student/},
 {key:'teacher',path:'/teacher',label:/دخول سريع كـ المعلم|Quick sign in as Teacher/},
 {key:'admin',path:'/admin',label:/دخول سريع كـ الأدمن|Quick sign in as Admin/}
]
const locales=['ar','en']
const themes=['light','dark']
const viewports=[{key:'390',width:390,height:844},{key:'1440',width:1440,height:900}]
const stateCopy={
 ar:[
  {key:'loading',label:'تحميل',message:'جارٍ تحميل مصادر التعلّم…',description:'كل مصدر يُحمّل بصورة مستقلة.'},
  {key:'empty',label:'لا توجد بيانات',message:'لا توجد عناصر في هذا القسم حاليًا.',description:'ستظهر العناصر هنا عند توفرها.'},
  {key:'error',label:'تعذّر التحميل',message:'تعذّر تحميل بعض البيانات.',description:'يمكن إعادة المحاولة دون فقد البيانات المتاحة.'}
 ],
 en:[
  {key:'loading',label:'Loading',message:'Loading learning sources…',description:'Each source loads independently.'},
  {key:'empty',label:'Nothing here yet',message:'There are no items in this section right now.',description:'Items will appear here when available.'},
  {key:'error',label:'Could not load',message:'Some data could not be loaded.',description:'Retry without losing the data already available.'}
 ]
}
const results=[]

async function openLearning(role){
 await page.goto(origin+'/login',{waitUntil:'domcontentloaded'})
 await page.locator('.demo-access').waitFor({state:'visible'})
 if(await page.locator('.demo-access button').count()!==3)throw new Error('Expected exactly three local quick-access role options.')
 await page.getByRole('button',{name:role.label}).click()
 await page.waitForURL(url=>url.pathname===role.path,{timeout:15000})
 await page.goto(origin+role.path+'/learning',{waitUntil:'domcontentloaded'})
 await page.getByRole('heading',{name:/المسابقات والصوتيات والواجبات والتقارير|Contests, recitations, assignments & reports/}).waitFor({state:'visible'})
 if(await page.locator('.learning-module-card').count()<4)throw new Error(role.key+' learning route did not render the existing four learning sections.')
}

async function setLanguage(locale){
 const current=await page.locator('html').getAttribute('lang')
 if(current!==locale){
  const toggle=page.locator('.top-translate-toggle')
  await toggle.waitFor({state:'visible'})
  await toggle.click()
  const picker=page.locator('.language-popover')
  await picker.waitFor({state:'visible'})
  await picker.getByRole('button',{name:locale==='en'?'English':'العربية'}).click()
 }
 await page.waitForFunction(expected=>document.documentElement.lang===expected&&document.documentElement.dir===(expected==='ar'?'rtl':'ltr'),locale)
}

async function setTheme(theme){
 const current=await page.locator('html').evaluate(el=>el.dataset.theme||'light')
 if(current!==theme){
  const drawer=page.locator('#academy-drawer')
  if(!(await drawer.evaluate(el=>el.classList.contains('open'))))await page.locator('.top-avatar-button').click()
  await page.locator('.theme-mode-control').click()
  await page.waitForFunction(expected=>document.documentElement.dataset.theme===expected,theme)
 }
 const drawer=page.locator('#academy-drawer')
 if(await drawer.evaluate(el=>el.classList.contains('open')))await page.locator('.close-side').click()
}

async function installFixture(role,locale,theme,viewport){
 const states=stateCopy[locale]
 await page.evaluate(({role,locale,theme,viewport,states})=>{
  document.getElementById('wird-14-learning-fixture')?.remove()
  const fixture=document.createElement('section')
  fixture.id='wird-14-learning-fixture'
  fixture.lang=locale
  fixture.dir=locale==='ar'?'rtl':'ltr'
  fixture.dataset.classification='local-preview-fixture'
  fixture.style.cssText='position:fixed;z-index:2147483000;top:12px;left:50%;transform:translateX(-50%);width:calc(100% - 24px);max-width:900px;max-height:calc(100vh - 92px);overflow:auto;padding:14px;border:1px solid var(--line,#e5e0d7);border-radius:16px;background:var(--paper,#fffefa);color:var(--deep,#193d3b);box-shadow:0 12px 40px #0003;font:14px/1.5 system-ui,sans-serif'
  const heading=document.createElement('strong')
  const roleNames=locale==='ar'?{student:'الطالب',teacher:'المعلم',admin:'الأدمن'}:{student:'Student',teacher:'Teacher',admin:'Admin'}
  heading.textContent=(locale==='ar'?'وِرد · حالات التعلّم':'Wird · Learning states')+' · '+roleNames[role]+' · '+(theme==='dark'?(locale==='ar'?'داكن':'Dark'):(locale==='ar'?'فاتح':'Light'))+' · '+viewport.width+'px'
  fixture.append(heading)
  const note=document.createElement('p')
  note.textContent=locale==='ar'?'معاينة حالات بصرية محلية؛ ليست بيانات إنتاج أو حالة جلسة حقيقية.':'Local visual-state fixture; not production data or a real session state.'
  note.style.cssText='margin:4px 0 10px;color:var(--muted,#667)'
  fixture.append(note)
  const grid=document.createElement('div')
  grid.style.cssText='display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px'
  for(const state of states){
   const card=document.createElement('article')
   card.dataset.state=state.key
   card.style.cssText='min-width:0;display:flex;flex-direction:column;align-items:stretch;gap:7px;padding:10px 8px;border:1px solid var(--line,#e5e0d7);border-radius:12px;background:var(--surface,var(--paper,#fffefa));'
   const title=document.createElement('b')
   title.textContent=state.label
   title.style.cssText='font-size:13px;text-align:center'
   card.append(title)
   const body=document.createElement('div')
   body.setAttribute('role',state.key==='error'?'alert':'status')
   body.style.cssText='min-height:92px;display:grid;align-content:center;justify-items:center;gap:6px;text-align:center;padding:8px;font-size:12px'
   if(state.key==='loading'){
    body.className='form-hint'
    body.textContent=state.message
   }else if(state.key==='empty'){
    body.className='empty'
    const mascot=document.createElement('span')
    mascot.className='wird-mascot wird-mascot--empty'
    mascot.setAttribute('role','img')
    mascot.setAttribute('aria-label',locale==='ar'?'شخصية وِرد في حالة فارغة':'Wird mascot empty state')
    mascot.style.cssText='width:42px;height:42px'
    const message=document.createElement('b')
    message.textContent=state.message
    const desc=document.createElement('span')
    desc.textContent=state.description
    desc.style.cssText='font-size:11px;color:var(--muted,#667)'
    body.append(mascot,message,desc)
   }else{
    body.className='form-error'
    const message=document.createElement('span')
    message.textContent=state.message
    const desc=document.createElement('span')
    desc.textContent=state.description
    const retry=document.createElement('button')
    retry.type='button'
    retry.textContent=locale==='ar'?'إعادة المحاولة':'Try again'
    retry.style.cssText='border:1px solid var(--line);border-radius:8px;padding:5px 9px;background:var(--paper);color:inherit;font:inherit'
    body.append(message,desc,retry)
   }
   card.append(body)
   grid.append(card)
  }
  fixture.append(grid)
  document.body.append(fixture)
 },{role:role.key,locale,theme,viewport,states})
 const result=await page.evaluate(({locale,theme,viewport})=>{
  const fixture=document.querySelector('#wird-14-learning-fixture')
  const nav=document.querySelector('.bottom-nav,.app-bottom-nav,[data-testid="bottom-nav"]')
  const fr=fixture.getBoundingClientRect(),nr=nav?.getBoundingClientRect()
  return {
   width:innerWidth,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,
   lang:document.documentElement.lang,dir:document.documentElement.dir,theme:document.documentElement.dataset.theme||'light',
   fixtureLabelled:fixture?.dataset.classification==='local-preview-fixture',
   stateCards:fixture?.querySelectorAll('article[data-state]').length||0,
   accessibleStates:fixture?.querySelectorAll('[role="status"],[role="alert"]').length||0,
   navVisible:viewport.width!==390||Boolean(nav&&nr&&nr.height>0&&getComputedStyle(nav).display!=='none'),
   fixtureClearsNav:viewport.width!==390||!nr||fr.bottom<=nr.top+1
  }
 },{locale,theme,viewport})
 if(result.width!==viewport.width||result.documentWidth>viewport.width||result.bodyWidth>viewport.width||result.lang!==locale||result.dir!==(locale==='ar'?'rtl':'ltr')||result.theme!==theme||!result.fixtureLabelled||result.stateCards!==3||result.accessibleStates!==3||!result.navVisible||!result.fixtureClearsNav){
  throw new Error('WIRD-14 fixture geometry/state assertion failed: '+JSON.stringify(result))
 }
 const suffix=role.key+'-'+locale+'-'+theme+'-'+viewport.key
 const screenshot=suffix+'.png',jsonFile=suffix+'.json'
 await page.screenshot({path:path.join(output,screenshot),fullPage:false})
 const record={
  item:14,role:role.key,locale,direction:locale==='ar'?'rtl':'ltr',theme,
  viewport:{width:viewport.width,height:viewport.height},route:role.path+'/learning',
  classification:'local-preview-fixture',sourceOrigin:origin,sourceCommit:commit,
  states:states.map(state=>({key:state.key,accessibleRole:state.key==='error'?'alert':'status'})),
  assertions:result,screenshot,productionAuth:false,supabaseRequests:0,productionWrites:0,productionDeletes:0
 }
 await fs.writeFile(path.join(output,jsonFile),JSON.stringify(record,null,2)+'\n')
 results.push(record)
 await page.evaluate(()=>document.getElementById('wird-14-learning-fixture')?.remove())
}

try{
 for(const role of roles){
  await openLearning(role)
  for(const locale of locales){
   for(const theme of themes){
    await setTheme(theme)
    await setLanguage(locale)
    for(const viewport of viewports){
     await page.setViewportSize({width:viewport.width,height:viewport.height})
     await installFixture(role,locale,theme,viewport)
    }
   }
  }
 }
 if(runtimeErrors.length)throw new Error('Runtime errors: '+runtimeErrors.join(' | '))
 if(mutationRequests.length)throw new Error('Production mutation requests observed: '+JSON.stringify(mutationRequests))
 if(supabaseRequests.length)throw new Error('Supabase requests observed in local fixture: '+JSON.stringify(supabaseRequests))
 const summary={
  matrixVersion:2,status:'passed',classification:'local-preview-fixture-not-production-live',
  sourceOrigin:origin,sourceCommit:commit,workflowRunId:process.env.GITHUB_RUN_ID||null,
  viewports,roles:roles.map(role=>role.key),locales,themes,
  states:['loading','empty','error'],combinations:results.length*3,visualCaptures:results.length,
  productionAuth:false,supabaseRequests:false,productionWrites:0,productionDeletes:0,
  runtimeErrors,mutationRequests,results
 }
 await fs.writeFile(path.join(output,'summary.json'),JSON.stringify(summary,null,2)+'\n')
 console.log('WIRD-14 PREVIEW MATRIX PASS: '+summary.combinations+' state combinations; '+summary.visualCaptures+' screenshots.')
}catch(error){
 await fs.writeFile(path.join(output,'summary.json'),JSON.stringify({
  matrixVersion:2,status:'failed',classification:'local-preview-fixture-not-production-live',
  sourceOrigin:origin,sourceCommit:commit,productionWrites:0,productionDeletes:0,
  runtimeErrors,mutationRequests,supabaseRequests,error:String(error?.stack||error),results
 },null,2)+'\n')
 throw error
}finally{
 await browser.close()
}
