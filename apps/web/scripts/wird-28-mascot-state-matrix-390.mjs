import fs from 'node:fs/promises'
import path from 'node:path'
import { chromium } from 'playwright'

const origin=(process.env.LIVE_VISUAL_BASE_URL||'http://127.0.0.1:4173').replace(/\/$/,'')
const output=path.resolve('artifacts/wird-28-mascot-state-matrix')
await fs.mkdir(output,{recursive:true})
const browser=await chromium.launch({headless:true})
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1})
page.setDefaultTimeout(10000)

const roles=[
 {key:'student',loginLabel:'دخول سريع كـ الطالب',path:'/student',hero:'student',heroLabel:'شخصية وِرد ترحّب بالطالب'},
 {key:'teacher',loginLabel:'دخول سريع كـ المعلم',path:'/teacher',hero:'teacher',heroLabel:'شخصية وِرد ترشد المعلم'},
 {key:'admin',loginLabel:'دخول سريع كـ الأدمن',path:'/admin',hero:'achievement',heroLabel:'شخصية وِرد تحتفل بالإنجاز'}
]
const themes=['light','dark']
const states=[
 {key:'loading',label:'تحميل',aria:'شخصية وِرد تفكر أثناء التحميل'},
 {key:'empty',label:'فارغ',aria:'شخصية وِرد تستريح حتى يظهر المحتوى'},
 {key:'error',label:'خطأ',aria:'شخصية وِرد تنبّه إلى تعذّر إتمام الخطوة'}
]
const results=[]
const assetChecks=new Map()

async function openRole(role){
 await page.goto(origin+'/login',{waitUntil:'domcontentloaded'})
 const quick=page.locator('.demo-access')
 await quick.waitFor({state:'visible'})
 if(await quick.locator('button').count()!==3)throw new Error('Login must expose exactly three local quick-access roles.')
 await page.getByRole('button',{name:role.loginLabel,exact:true}).click()
 await page.waitForURL(url=>url.pathname===role.path)
 await page.locator('.top-avatar-button').waitFor({state:'visible'})
 await page.locator('.wird-role-hero .wird-mascot').waitFor({state:'visible'})
}

async function closeRole(){
 await page.evaluate(()=>document.getElementById('wird-28-mascot-fixture')?.remove())
 await page.locator('.top-avatar-button').click()
 await page.locator('#academy-drawer .drawer-logout').click()
 await page.waitForURL(url=>url.pathname==='/login')
}

async function installFixture(role,theme){
 await page.evaluate(({role,theme})=>{
  document.getElementById('wird-28-mascot-fixture')?.remove()
  document.body.dataset.theme=theme
  const sourceMascot=document.querySelector('.wird-role-hero .wird-mascot')
  if(!sourceMascot?.querySelector('.wird-mascot-layered'))throw new Error('Actual role hero must provide the approved layered mascot source.')
  let cloneIndex=0
  const cloneMascot=(variant,label)=>{
   let mascot
   if(variant==='error'){
    mascot=document.createElement('span')
    mascot.className='wird-mascot wird-mascot--error'
   }else{
    mascot=sourceMascot.cloneNode(true)
    mascot.className='wird-mascot wird-mascot--'+variant
    const layered=mascot.querySelector('.wird-mascot-layered')
    if(!layered)throw new Error('Layered source is missing for '+variant)
    layered.className='wird-mascot-layered wird-mascot-layered--'+variant
    layered.dataset.wirdLayeredMascot=variant
    const prefix='wird28-fixture-'+role+'-'+theme+'-'+variant+'-'+cloneIndex++
    const nodes=[mascot,...mascot.querySelectorAll('*')]
    const ids=new Map()
    for(const node of nodes){
     if(node.id){const original=node.id;const unique=prefix+'-'+original;ids.set(original,unique);node.id=unique}
    }
    for(const node of nodes){
     for(const attribute of ['mask','clip-path']){
      if(!node.hasAttribute(attribute))continue
      node.setAttribute(attribute,node.getAttribute(attribute).replace(/url\(#([^)]+)\)/g,(_,id)=>'url(#'+(ids.get(id)||id)+')'))
     }
    }
   }
   mascot.setAttribute('role','img')
   mascot.setAttribute('aria-label',label)
   mascot.dataset.wirdMascot=variant
   return mascot
  }
  const fixture=document.createElement('section')
  fixture.id='wird-28-mascot-fixture'
  fixture.dir='rtl'
  fixture.style.cssText='position:fixed;z-index:2147483000;inset:8px 8px auto;width:auto;max-height:calc(100vh - 16px);overflow:auto;padding:12px;border:1px solid #b8c7bd;border-radius:14px;background:'+(theme==='dark'?'#172522':'#fffefa')+';color:'+(theme==='dark'?'#edf4ef':'#193d3b')+';box-shadow:0 12px 40px #0003;font:14px/1.5 system-ui,sans-serif'
  const heading=document.createElement('strong')
  heading.textContent='وِرد · '+(role==='student'?'الطالب':role==='teacher'?'المعلم':'الأدمن')+' · '+(theme==='dark'?'داكن':'فاتح')
  fixture.append(heading)
  const hero=document.createElement('div')
  hero.className='wird-role-hero'
  hero.style.cssText='min-height:104px;margin-top:8px;padding:6px 10px;gap:8px'
  const copy=document.createElement('div')
  copy.className='wird-role-hero-copy'
  const copyTitle=document.createElement('strong')
  copyTitle.textContent='معاينة الشخصية حسب الدور'
  const copyDesc=document.createElement('span')
  copyDesc.textContent='اختبار بصري محلي غير متصل ببيانات الأكاديمية.'
  copy.append(copyTitle,copyDesc)
  const heroVariant=role==='admin'?'achievement':role
  const heroLabel=role==='student'?'شخصية وِرد ترحّب بالطالب':role==='teacher'?'شخصية وِرد ترشد المعلم':'شخصية وِرد تحتفل بالإنجاز'
  const heroMascot=cloneMascot(heroVariant,heroLabel)
  hero.append(copy,heroMascot)
  fixture.append(hero)
  const grid=document.createElement('div')
  grid.style.cssText='display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:10px'
  const items=[['loading','تحميل','شخصية وِرد تفكر أثناء التحميل'],['empty','فارغ','شخصية وِرد تستريح حتى يظهر المحتوى'],['error','خطأ','شخصية وِرد تنبّه إلى تعذّر إتمام الخطوة']]
  for(const [variant,label,aria] of items){
   const card=document.createElement('article')
   card.style.cssText='min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:8px 3px;border:1px solid '+(theme==='dark'?'#40584f':'#e5e0d7')+';border-radius:10px;background:'+(theme==='dark'?'#202f2b':'#f8f6f1')
   const mascot=cloneMascot(variant,aria)
   const caption=document.createElement('b')
   caption.textContent=label
   card.append(mascot,caption)
   grid.append(card)
  }
  fixture.append(grid)
  document.body.append(fixture)
 },{role:role.key,theme})
 await page.locator('#wird-28-mascot-fixture [data-wird-mascot]').first().waitFor({state:'visible'})
 const details=await page.locator('#wird-28-mascot-fixture [data-wird-mascot]').evaluateAll(elements=>elements.map(element=>{
  const style=getComputedStyle(element)
  const layered=element.querySelector('.wird-mascot-layered')
  const images=layered?[...layered.querySelectorAll('image')]:[]
  const match=style.backgroundImage.match(/url\(["']?(.*?)["']?\)/)
  const rect=(layered||element).getBoundingClientRect()
  const animations=images.map(node=>getComputedStyle(node).animationName)
  return {variant:element.dataset.wirdMascot,label:element.getAttribute('aria-label'),backgroundImage:style.backgroundImage,asset:images[0]?.getAttribute('href')||images[0]?.getAttribute('xlink:href')||match?.[1]||null,width:Math.round(rect.width),height:Math.round(rect.height),layerCount:images.length,animatedLayers:animations.filter(name=>name!=='none').length}
 }))
 if(details.length!==4)throw new Error('Expected one role pose and three state poses; got '+details.length)
 for(const item of details){
  if(!item.asset)throw new Error('Mascot asset missing for '+item.variant+': '+JSON.stringify(item))
  if(item.width<=0||item.height<=0)throw new Error('Mascot has no visible geometry: '+JSON.stringify(item))
  if(!item.label)throw new Error('Mascot pose is missing an accessible label: '+item.variant)
  if(item.variant==='error'){
   if(item.backgroundImage==='none'||item.layerCount!==0)throw new Error('Approved static error pose must remain available: '+JSON.stringify(item))
  }else if(item.layerCount!==8||item.animatedLayers!==7||item.backgroundImage!=='none'){
   throw new Error('Layered mascot must use eight source layers and seven independent motions without a backing image: '+JSON.stringify(item))
  }
  const response=await page.request.get(new URL(item.asset,page.url()).href)
  if(!response.ok())throw new Error('Mascot asset request failed ('+response.status()+'): '+item.asset)
  assetChecks.set(item.asset,{status:response.status(),contentType:response.headers()['content-type']||null})
 }
 const expected=states.map(item=>item.key)
 const found=details.filter(item=>expected.includes(item.variant)).map(item=>item.variant).sort()
 if(JSON.stringify(found)!==JSON.stringify([...expected].sort()))throw new Error('State matrix is incomplete: '+JSON.stringify(found))
 const stateLabels=details.filter(item=>expected.includes(item.variant))
 for(const state of states){
  const item=stateLabels.find(candidate=>candidate.variant===state.key)
  if(item.label!==state.aria)throw new Error('Unexpected accessible label for '+state.key+': '+item.label)
 }
 await page.emulateMedia({reducedMotion:'no-preference'})
 const normalAnimation=await page.locator('[data-wird-mascot="loading"] .wird-mascot-layer--wave').first().evaluate(element=>getComputedStyle(element).animationName)
 const normalCoverAnimation=await page.locator('[data-wird-mascot="loading"] .wird-mascot-layer--cover').first().evaluate(element=>getComputedStyle(element).animationName)
 if(normalAnimation!=='wird-mascot-wave'||normalCoverAnimation!=='wird-mascot-cover')throw new Error('Loading pose must animate independent wave and cover layers: '+JSON.stringify({normalAnimation,normalCoverAnimation}))
 await page.emulateMedia({reducedMotion:'reduce'})
 const reducedAnimations=await page.locator('[data-wird-mascot="loading"] .wird-mascot-layered image').evaluateAll(nodes=>nodes.map(element=>getComputedStyle(element).animationName))
 if(reducedAnimations.some(name=>name!=='none'))throw new Error('Reduced-motion must disable all mascot part animations; got '+JSON.stringify(reducedAnimations))
 await page.emulateMedia({reducedMotion:'no-preference'})
 const screenshot=role.key+'-'+theme+'-390.png'
 await page.screenshot({path:path.join(output,screenshot),fullPage:false})
 results.push({role:role.key,theme,viewport:390,states:stateLabels.map(item=>({variant:item.variant,label:item.label,width:item.width,height:item.height,asset:item.asset})),hero:details.find(item=>item.variant===(role.key==='admin'?'achievement':role.key)),reducedMotion:{normal:normalAnimation,cover:normalCoverAnimation,reduced:reducedAnimations},screenshot})
}

try{
 for(const role of roles){
  await openRole(role)
  for(const theme of themes)await installFixture(role,theme)
  await closeRole()
 }
 const summary={status:'passed',origin,viewport:{width:390,height:844},source:'local seeded demo fixture only; no production auth or data access',roles:roles.map(role=>role.key),themes,states:states.map(state=>state.key),combinations:results.length*3,visualCaptures:results.length,assets:[...assetChecks.entries()].map(([url,meta])=>({url,...meta})),results}
 await fs.writeFile(path.join(output,'summary.json'),JSON.stringify(summary,null,2))
 console.log('WIRD-28 MASCOT STATE MATRIX PASS: '+summary.combinations+' role/theme/state combinations; '+summary.visualCaptures+' screenshots.')
}catch(error){
 await fs.writeFile(path.join(output,'summary.json'),JSON.stringify({status:'failed',origin,results,error:String(error?.stack||error)},null,2))
 throw error
}finally{
 await browser.close()
}
