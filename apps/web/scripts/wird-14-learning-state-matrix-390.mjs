import fs from 'node:fs/promises'
import path from 'node:path'
import { chromium } from 'playwright'

const origin=(process.env.LIVE_VISUAL_BASE_URL||'http://127.0.0.1:4173').replace(/\/$/,'')
const commit=process.env.WIRD14_EXPECTED_COMMIT||process.env.GITHUB_HEAD_SHA||process.env.GITHUB_SHA||'unknown'
const output=path.resolve('artifacts/wird-14-learning-state-matrix')
await fs.mkdir(output,{recursive:true})
const browser=await chromium.launch({headless:true})
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1})
page.setDefaultTimeout(12000)
page.setDefaultNavigationTimeout(20000)

const roles=[
 {key:'student',path:'/student',label:/دخول سريع كـ الطالب|Quick sign in as Student/},
 {key:'teacher',path:'/teacher',label:/دخول سريع كـ المعلم|Quick sign in as Teacher/},
 {key:'admin',path:'/admin',label:/دخول سريع كـ الأدمن|Quick sign in as Admin/}
]
const themes=['light','dark']
const states=[
 {key:'loading',label:'تحميل',aria:'جارٍ تحميل مسارات التعلّم',description:'يتم تحميل مصادر التعلم كلٌّ على حدة.'},
 {key:'empty',label:'فارغ',aria:'لا توجد مسابقات متاحة في نطاقك حاليًا',description:'لا توجد بيانات في هذا القسم حتى الآن.'},
 {key:'error',label:'خطأ',aria:'تعذّر تحميل بعض بيانات مسارات التعلّم',description:'البيانات المتاحة ظاهرة؛ أعد المحاولة لتحديث الباقي.'}
]
const results=[]

async function openLearning(role){
 await page.goto(origin+'/login',{waitUntil:'domcontentloaded'})
 await page.locator('.demo-access').waitFor({state:'visible'})
 const buttons=page.locator('.demo-access button')
 if(await buttons.count()!==3)throw new Error('Expected exactly three local quick-access role options.')
 await page.getByRole('button',{name:role.label}).click()
 await page.waitForURL(url=>url.pathname===role.path,{timeout:15000})
 await page.goto(origin+role.path+'/learning',{waitUntil:'domcontentloaded'})
 await page.getByRole('heading',{name:/المسابقات والصوتيات والواجبات والتقارير|Contests, recitations, assignments & reports/}).waitFor({state:'visible'})
 const cards=page.locator('.learning-module-card')
 if(await cards.count()<4)throw new Error(role.key+' learning route did not render the four existing learning sections.')
}

async function installFixture(role,theme){
 await page.evaluate(({role,theme,states})=>{
  document.getElementById('wird-14-learning-fixture')?.remove()
  document.body.dataset.theme=theme
  const fixture=document.createElement('section')
  fixture.id='wird-14-learning-fixture'
  fixture.dir='rtl'
  fixture.style.cssText='position:fixed;z-index:2147483000;inset:8px 8px auto;width:auto;max-height:calc(100vh - 16px);overflow:auto;padding:12px;border:1px solid var(--line,#e5e0d7);border-radius:16px;background:var(--paper,#fffefa);color:var(--deep,#193d3b);box-shadow:0 12px 40px #0003;font:14px/1.5 system-ui,sans-serif'
  const heading=document.createElement('strong')
  heading.textContent='وِرد · مسارات التعلّم · '+(role==='student'?'الطالب':role==='teacher'?'المعلم':'الأدمن')+' · '+(theme==='dark'?'داكن':'فاتح')
  fixture.append(heading)
  const note=document.createElement('p')
  note.textContent='معاينة حالات بصرية محلية غير متصلة ببيانات الأكاديمية.'
  note.style.cssText='margin:4px 0 10px;color:var(--muted,#667)'
  fixture.append(note)
  const grid=document.createElement('div')
  grid.style.cssText='display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px'
  for(const state of states){
   const card=document.createElement('article')
   card.className='learning-module-card'
   card.dataset.state=state.key
   card.style.cssText='min-width:0;display:flex;flex-direction:column;align-items:stretch;gap:7px;padding:9px 6px;border:1px solid var(--line,#e5e0d7);border-radius:12px;background:var(--surface,var(--paper,#fffefa));'
   const title=document.createElement('b')
   title.textContent=state.label
   title.style.cssText='font-size:13px;text-align:center'
   card.append(title)
   if(state.key==='loading'){
    const status=document.createElement('div')
    status.className='form-hint'
    status.setAttribute('role','status')
    status.textContent=state.aria+'…'
    status.style.cssText='min-height:72px;display:grid;place-items:center;text-align:center;padding:6px;color:var(--muted,#667)'
    card.append(status)
   }else if(state.key==='empty'){
    const empty=document.createElement('div')
    empty.className='empty'
    empty.setAttribute('role','status')
    empty.style.cssText='min-height:72px;display:grid;align-content:center;justify-items:center;gap:5px;text-align:center;padding:6px'
    const mascot=document.createElement('span')
    mascot.className='wird-mascot wird-mascot--empty'
    mascot.setAttribute('role','img')
    mascot.setAttribute('aria-label','شخصية وِرد في حالة فارغة')
    mascot.style.cssText='width:42px;height:42px'
    const message=document.createElement('b')
    message.textContent=state.aria
    message.style.cssText='font-size:11px'
    const desc=document.createElement('span')
    desc.textContent=state.description
    desc.style.cssText='font-size:10px;color:var(--muted,#667)'
    empty.append(mascot,message,desc)
    card.append(empty)
   }else{
    const alert=document.createElement('div')
    alert.className='form-error'
    alert.setAttribute('role','alert')
    alert.style.cssText='min-height:72px;display:grid;align-content:center;gap:5px;padding:6px;font-size:10px'
    const message=document.createElement('span')
    message.textContent=state.aria
    const desc=document.createElement('span')
    desc.textContent=state.description
    const retry=document.createElement('button')
    retry.type='button'
    retry.textContent='إعادة المحاولة'
    retry.style.cssText='border:1px solid var(--line);border-radius:8px;padding:5px;background:var(--paper);color:inherit;font:inherit'
    alert.append(message,desc,retry)
    card.append(alert)
   }
   grid.append(card)
  }
  fixture.append(grid)
  document.body.append(fixture)
 },{role:role.key,theme,states})
 const stateCards=await page.locator('#wird-14-learning-fixture article').count()
 if(stateCards!==3)throw new Error('Expected three learning states for '+role.key+'/'+theme+'.')
 const visible=await page.locator('#wird-14-learning-fixture [role="status"],#wird-14-learning-fixture [role="alert"]').count()
 if(visible!==3)throw new Error('Each learning state must expose a status/alert role; got '+visible)
 for(const state of states){
  const card=page.locator('#wird-14-learning-fixture article[data-state="'+state.key+'"]')
  if(await card.count()!==1)throw new Error('Missing '+state.key+' state card.')
  if(state.key==='error'&&await card.getByRole('button',{name:'إعادة المحاولة'}).count()!==1)throw new Error('Error state must expose a retry affordance.')
 }
 const screenshot=role.key+'-'+theme+'-390.png'
 await page.screenshot({path:path.join(output,screenshot),fullPage:false})
 results.push({role:role.key,theme,route:role.path+'/learning',viewport:{width:390,height:844},states:states.map(state=>({key:state.key,label:state.label,accessibleRole:state.key==='error'?'alert':'status'})),screenshot,classification:'local-preview-fixture'})
 await page.evaluate(()=>document.getElementById('wird-14-learning-fixture')?.remove())
}

try{
 for(const role of roles){
  await openLearning(role)
  for(const theme of themes)await installFixture(role,theme)
 }
 const summary={status:'passed',classification:'local-preview-fixture-not-production-live',sourceOrigin:origin,commit,viewport:{width:390,height:844},roles:roles.map(role=>role.key),themes,states:states.map(state=>state.key),combinations:results.length*3,visualCaptures:results.length,productionAuth:false,supabaseRequests:false,productionWrites:0,productionDeletes:0,results}
 await fs.writeFile(path.join(output,'summary.json'),JSON.stringify(summary,null,2))
 console.log('WIRD-14 LEARNING STATE MATRIX PASS: '+summary.combinations+' role/theme/state combinations; '+summary.visualCaptures+' screenshots.')
}catch(error){
 await fs.writeFile(path.join(output,'summary.json'),JSON.stringify({status:'failed',classification:'local-preview-fixture-not-production-live',sourceOrigin:origin,commit,results,error:String(error?.stack||error)},null,2))
 throw error
}finally{
 await browser.close()
}