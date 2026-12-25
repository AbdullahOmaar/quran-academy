import { createHash } from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { chromium } from 'playwright'
import { waitForSupabaseAuthSuccess } from './live-auth-retry.mjs'

const origin=(process.env.LIVE_VISUAL_BASE_URL||'https://wirdacademy.pages.dev').replace(/\/$/,'')
const expectedCommit=process.env.LIVE_EXPECTED_COMMIT||''
const expectedBundle=process.env.LIVE_EXPECTED_BUNDLE||''
const output=path.resolve('artifacts/wird-28-live-mascot-state-matrix')
await fs.mkdir(output,{recursive:true})
if(!/^[0-9a-f]{40}$/i.test(expectedCommit))throw new Error('LIVE_EXPECTED_COMMIT must be the exact deployed 40-character SHA.')
if(!expectedBundle.startsWith('/assets/'))throw new Error('LIVE_EXPECTED_BUNDLE must be the exact deployed asset path.')
const roles=['student','teacher','admin']
const themes=['light','dark']
const states=['loading','empty','error']
const viewports=[{key:'390',width:390,height:844},{key:'1440',width:1440,height:900}]
const readOnlyRpcPaths=new Set(['/rest/v1/rpc/academy_visible_people','/rest/v1/rpc/halaqa_learning_progress'])
const emptyWorkspaceReadTables=new Set(['academies','halaqat','enrollments','sessions','attendance','learning_records','recitation_assessments','teacher_reviews','postponement_requests'])
const identityReadTables=new Set(['profiles','academy_memberships','students','teachers'])
const credentials=Object.fromEntries(roles.map(role=>[role,{email:process.env['LIVE_DEMO_'+role.toUpperCase()+'_EMAIL']?.trim(),password:process.env['LIVE_DEMO_'+role.toUpperCase()+'_PASSWORD']}]))
const missing=roles.flatMap(role=>['email','password'].filter(key=>!credentials[role][key]).map(key=>'LIVE_DEMO_'+role.toUpperCase()+'_'+key.toUpperCase()))
if(missing.length)throw new Error('Missing owner-managed role secrets: '+missing.join(', '))

async function liveFingerprint(){
 const versionResponse=await fetch(origin+'/version.json?__wird28='+Date.now(),{cache:'no-store'})
 if(!versionResponse.ok)throw new Error('Production version.json returned HTTP '+versionResponse.status)
 const version=await versionResponse.json()
 if(version.sha!==expectedCommit)throw new Error('Production version SHA mismatch: expected '+expectedCommit+', observed '+version.sha)
 const indexResponse=await fetch(origin+'/?__wird28='+Date.now(),{cache:'no-store'})
 if(!indexResponse.ok)throw new Error('Production index returned HTTP '+indexResponse.status)
 const html=await indexResponse.text()
 const bundles=[...html.matchAll(/<script\b[^>]*\bsrc=(["'])(.*?)\1/gi)].map(match=>new URL(match[2],origin).pathname).filter(item=>/\.m?js(?:[?#]|$)/i.test(item))
 if(bundles.length!==1||bundles[0]!==expectedBundle)throw new Error('Production bundle mismatch: '+JSON.stringify(bundles))
 const bundleResponse=await fetch(origin+expectedBundle+'?__wird28='+Date.now(),{cache:'no-store'})
 if(!bundleResponse.ok)throw new Error('Production bundle returned HTTP '+bundleResponse.status)
 const bundleBytes=Buffer.from(await bundleResponse.arrayBuffer())
 return {origin,sourceCommit:version.sha,versionHttpStatus:versionResponse.status,indexHttpStatus:indexResponse.status,bundle:expectedBundle,bundleHttpStatus:bundleResponse.status,bundleSha256:createHash('sha256').update(bundleBytes).digest('hex'),checkedAt:new Date().toISOString()}
}
const fingerprint=await liveFingerprint()
const browser=await chromium.launch({headless:true})
const results=[]
const globalErrors=[]
const allBlockedMutations=[]
const allReadOnlyRpcCalls=[]
const allIntercepted=[]
function safePath(request){try{return new URL(request.url()).pathname}catch{return ''}}
function isSupabase(request){try{return new URL(request.url()).hostname.endsWith('.supabase.co')}catch{return false}}
function isMutation(method){return ['POST','PATCH','PUT','DELETE'].includes(method.toUpperCase())}
function safeErrorText(value){return String(value||'').replace(/\s+/g,' ').trim().slice(0,1200)}
function digest(buffer){return createHash('sha256').update(buffer).digest('hex')}

async function login(page,role){
 await page.goto(origin+'/login',{waitUntil:'domcontentloaded'})
 await page.locator('.login-card').waitFor({state:'visible',timeout:20000})
 await page.locator('.login-card input[type="email"]').fill(credentials[role].email)
 await page.locator('.login-card input[type="password"]').fill(credentials[role].password)
 const response=await waitForSupabaseAuthSuccess(page,()=>page.locator('.login-card').evaluate(form=>form.requestSubmit()),{role,timeoutMs:30000})
 const auth=await response.json()
 if(!auth?.user?.id||String(auth.user.email||'').toLowerCase()!==credentials[role].email.toLowerCase())throw new Error(role+' Auth response did not match the configured owner-managed account.')
 await page.waitForURL(url=>url.pathname==='/'+role||url.pathname.startsWith('/'+role+'/'),{timeout:60000})
 await page.locator('.top-avatar-button').waitFor({state:'visible',timeout:30000})
 await page.locator('.app-topbar').waitFor({state:'visible',timeout:30000})
 return {userId:auth.user.id,authStatus:response.status()}
}
async function ensureTheme(page,theme){
 const current=await page.evaluate(()=>document.body.dataset.theme==='dark'?'dark':'light')
 if(current===theme)return
 await page.locator('.top-avatar-button').click()
 await page.locator('#academy-drawer .theme-mode-control').waitFor({state:'visible'})
 await page.locator('#academy-drawer .theme-mode-control').click()
 await page.waitForFunction(expected=>((document.body.dataset.theme==='dark'?'dark':'light')===expected),theme)
 await page.locator('.top-avatar-button').click()
 await page.waitForFunction(()=>!document.querySelector('#academy-drawer')?.classList.contains('open'))
}
function routeHandler(page,state,ledger){
 return async route=>{
  const request=route.request()
  const method=request.method().toUpperCase()
  const pathname=safePath(request)
  const supabase=isSupabase(request)
  if(!supabase){await route.continue();return}
  if(pathname==='/auth/v1/token'&&method==='POST'){await route.continue();return}
  if(readOnlyRpcPaths.has(pathname)&&method==='POST'){
   allReadOnlyRpcCalls.push({role:ledger.role,state,method,path:pathname})
   ledger.readOnlyRpcCalls.push(pathname)
   if(pathname==='/rest/v1/rpc/academy_visible_people'){
    if(state==='loading'){
     ledger.loadingRequestObserved=true
     ledger.loadingRoutePending=true
     ledger.releaseObserved()
     try{
      await ledger.releaseGate
      ledger.injectedResponse='controlled empty response after capturing the real loading state; read-only RPC only'
      await route.fulfill({status:200,contentType:'application/json',headers:{'content-range':'0-0/0'},body:'[]'})
     }catch(error){
      ledger.routeContinuationError=safeErrorText(error?.message||error)
     }finally{
      ledger.loadingRoutePending=false
      ledger.resolveRouteResume()
     }
     return
    }
    if(state==='error'){
     ledger.injectedFault='controlled HTTP 503 for read-only academy_visible_people RPC'
     await route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({code:'QA_ONLY_503',message:'Service Unavailable (503)',details:'synthetic qa backend fault; must not be shown to user'})})
     return
    }
    if(state==='empty'){
     ledger.injectedResponse='empty array for read-only academy_visible_people RPC'
     await route.fulfill({status:200,contentType:'application/json',headers:{'content-range':'0-0/0'},body:'[]'})
     return
    }
   }
   if(state==='empty'){
    await route.fulfill({status:200,contentType:'application/json',headers:{'content-range':'0-0/0'},body:'[]'})
    return
   }
   await route.continue()
   return
  }
  if(method==='GET'&&pathname.startsWith('/rest/v1/')){
   const table=pathname.slice('/rest/v1/'.length).split('/')[0]
   if(state==='empty'&&emptyWorkspaceReadTables.has(table)){
    ledger.emptyReadPaths.push(pathname)
    if(table==='academies'){
     await route.fulfill({status:200,contentType:'application/json',headers:{'content-range':'0-0/1'},body:JSON.stringify({timezone:'Africa/Cairo'})})
    }else{
     await route.fulfill({status:200,contentType:'application/json',headers:{'content-range':'0-0/0'},body:'[]'})
    }
    return
   }
   await route.continue()
   return
  }
  if(isMutation(method)){
   const blocked={role:ledger.role,state,method,path:pathname}
   ledger.blockedMutations.push(blocked)
   allBlockedMutations.push(blocked)
   await route.abort('blockedbyclient')
   return
  }
  await route.continue()
 }
}
async function waitForReady(page){
 await page.locator('.top-avatar-button').waitFor({state:'visible',timeout:30000})
 await page.waitForFunction(()=>!document.querySelector('.workspace-state')||getComputedStyle(document.querySelector('.workspace-state')).display==='none'||getComputedStyle(document.querySelector('.workspace-state')).visibility==='hidden',null,{timeout:60000}).catch(async()=>{
  const text=await page.locator('.workspace-state').innerText().catch(()=> '')
  throw new Error('Workspace did not return to ready state: '+safeErrorText(text))
 })
}
function createLedger(role,state,theme){
 let release
 let observed
 const ledger={role,state,theme,readOnlyRpcCalls:[],emptyReadPaths:[],blockedMutations:[],loadingRequestObserved:false,injectedFault:null,injectedResponse:null,releaseGate:null,releaseObserved:null,routeResumePromise:null,resolveRouteResume:null,loadingRoutePending:false,routeContinuationError:null,release:null,observedPromise:null}
 ledger.releaseGate=new Promise(resolve=>{release=resolve})
 ledger.release=()=>release?.()
 ledger.releaseObserved=()=>{if(observed)observed()}
 ledger.routeResumePromise=new Promise(resolve=>{ledger.resolveRouteResume=resolve})
 ledger.observedPromise=new Promise(resolve=>{observed=resolve})
 return ledger
}
async function spaNavigate(page,pathname){
 await page.evaluate(path=>{
  window.history.pushState({},'',path)
  window.dispatchEvent(new PopStateEvent('popstate',{state:{}}))
 },pathname)
 await page.waitForURL(url=>url.pathname+url.search===pathname,{timeout:15000})
}
function assertStateRequestEvidence(state,ledger){
 const directoryRpc='/rest/v1/rpc/academy_visible_people'
 if(state==='loading'&&!ledger.loadingRequestObserved)throw new Error(ledger.role+'/'+ledger.theme+'/'+state+' state was not backed by the held read-only RPC.')
 if(state==='empty'&&!ledger.readOnlyRpcCalls.includes(directoryRpc))throw new Error(ledger.role+'/'+ledger.theme+'/'+state+' state was not backed by the allowlisted read-only workspace RPC.')
 if(state==='error'&&(!ledger.readOnlyRpcCalls.includes(directoryRpc)||!String(ledger.injectedFault||'').includes('HTTP 503')))throw new Error(ledger.role+'/'+ledger.theme+'/'+state+' state did not observe the injected read-only HTTP 503.')
}
async function captureRoleHero(page,role,theme,viewport){
 const layered=page.locator('.wird-role-hero .wird-mascot-layered')
 await layered.waitFor({state:'visible',timeout:30000})
 const wrapper=page.locator('.wird-role-hero [data-wird-mascot]').first()
 const label=await wrapper.getAttribute('aria-label')
 if(!label)throw new Error(role+' role hero mascot has no localized accessible label.')
 const details=await layered.evaluate(element=>{
  const images=[...element.querySelectorAll('image')]
  const rect=element.getBoundingClientRect()
  const animations=images.map(node=>getComputedStyle(node).animationName)
  return {asset:images[0]?.getAttribute('href')||images[0]?.getAttribute('xlink:href')||null,layerCount:images.length,animatedLayers:animations.filter(name=>name!=='none').length,width:Math.round(rect.width),height:Math.round(rect.height),before:Object.fromEntries(['cover','wave','pencil','scarf-tail','scarf-front','eyes','pages'].map(part=>[part,getComputedStyle(element.querySelector('.wird-mascot-layer--'+part)).transform]))}
 })
 if(!details.asset||details.layerCount!==8||details.animatedLayers!==7||details.width<=0||details.height<=0)throw new Error(role+' role hero is missing independently animated approved source layers: '+JSON.stringify(details))
 const assetResponse=await page.request.get(new URL(details.asset,origin).href)
 if(!assetResponse.ok())throw new Error('Role hero mascot source returned HTTP '+assetResponse.status())
 await page.waitForTimeout(950)
 const after=await layered.evaluate(element=>Object.fromEntries(['cover','wave','pencil','scarf-tail','scarf-front','eyes','pages'].map(part=>[part,getComputedStyle(element.querySelector('.wird-mascot-layer--'+part)).transform])))
 const movedParts=Object.keys(after).filter(part=>after[part]!==details.before[part])
 if(movedParts.length<4||!movedParts.includes('cover'))throw new Error(role+' role hero cover and parts did not move independently: '+JSON.stringify({before:details.before,after,movedParts}))
 const filename=role+'-'+theme+'-hero-'+viewport.key+'.png'
 const buffer=await page.screenshot({fullPage:false})
 await fs.writeFile(path.join(output,filename),buffer)
 const eyeLayer=layered.locator('.wird-mascot-layer--eyes')
 await eyeLayer.evaluate(node=>{
  const animation=node.getAnimations().find(item=>item.animationName==='wird-mascot-blink')
  if(!animation)throw new Error('Role hero eye layer has no independent blink animation.')
  animation.currentTime=Number(animation.effect?.getTiming().duration)*.95
 })
 await page.waitForTimeout(40)
 const blinkScale=await eyeLayer.evaluate(node=>{
  const match=getComputedStyle(node).transform.match(/matrix\\(([^)]+)\\)/)
  return match?Number(match[1].split(',')[3]):1
 })
 if(!Number.isFinite(blinkScale)||blinkScale>.5)throw new Error(role+' role hero eyes did not visibly close during blink: '+blinkScale)
 const reduced=await page.emulateMedia({reducedMotion:'reduce'}).then(async()=>{
  await page.waitForTimeout(80)
  return layered.locator('image').evaluateAll(nodes=>nodes.map(node=>getComputedStyle(node).animationName))
 })
 await page.emulateMedia({reducedMotion:'no-preference'})
 if(reduced.some(name=>name!=='none'))throw new Error(role+' role hero ignored prefers-reduced-motion: '+JSON.stringify(reduced))
 const result={role,theme,state:'role-hero',viewport:{width:viewport.width,height:viewport.height},route:new URL(page.url()).pathname,mascot:{label,...details,assetHttpStatus:assetResponse.status(),movedParts,blinkScale,reducedMotionAnimations:reduced},screenshot:filename,screenshotSha256:digest(buffer)}
 results.push(result)
 await fs.writeFile(path.join(output,role+'-'+theme+'-hero-'+viewport.key+'.json'),JSON.stringify(result,null,2)+'\n')
}
async function captureState(page,role,state,theme,viewport,ledger){
 page.on('pageerror',error=>globalErrors.push({role,state,message:safeErrorText(error.message)}))
 try{
  if(state==='empty'){
   await waitForReady(page)
   const emptyRoute=role==='student'?'/student?tab=classes':role==='teacher'?'/teacher?tab=postponements':'/admin?tab=groups'
   await spaNavigate(page,emptyRoute)
  }
  if(state==='loading'){
   await ledger.observedPromise
   await page.locator('.workspace-state [data-wird-mascot="loading"]').waitFor({state:'visible',timeout:30000})
  }else if(state==='error'){
   await page.locator('.workspace-state.is-error [data-wird-mascot="error"]').waitFor({state:'visible',timeout:45000})
  }else{
   await page.locator('.empty [data-wird-mascot="empty"]').first().waitFor({state:'visible',timeout:45000})
  }
  assertStateRequestEvidence(state,{...ledger,theme})
  const selector=state==='loading'?'.workspace-state [data-wird-mascot="loading"]':state==='error'?'.workspace-state.is-error [data-wird-mascot="error"]':'.empty [data-wird-mascot="empty"]'
  const mascot=page.locator(selector).first()
  if(!await mascot.isVisible())throw new Error(role+'/'+theme+'/'+state+' did not render the real mascot component.')
  const label=await mascot.getAttribute('aria-label')
  if(!label)throw new Error(role+'/'+state+' mascot has no accessible aria-label.')
  const asset=await mascot.evaluate(element=>{
   const layered=element.querySelector('.wird-mascot-layered')
   const target=layered||element
   const rect=target.getBoundingClientRect()
   if(layered){
    const images=[...layered.querySelectorAll('image')]
    const source=images[0]?.getAttribute('href')||images[0]?.getAttribute('xlink:href')||null
    const animations=images.map(node=>getComputedStyle(node).animationName)
    return {background:'approved artwork split into independently animated SVG masks',asset:source,width:Math.round(rect.width),height:Math.round(rect.height),layerCount:images.length,animatedLayers:animations.filter(name=>name!=='none').length}
   }
   const background=getComputedStyle(element).backgroundImage
   const match=background.match(/url\(["']?(.*?)["']?\)/)
   return {background,asset:match?.[1]||null,width:Math.round(rect.width),height:Math.round(rect.height),layerCount:0,animatedLayers:0}
  })
  if(!asset.asset||asset.width<=0||asset.height<=0)throw new Error(role+'/'+state+' mascot asset or visible geometry is missing: '+JSON.stringify(asset))
  if(['loading','empty'].includes(state)&&(asset.layerCount!==8||asset.animatedLayers!==7))throw new Error(role+'/'+state+' must use the eight approved SVG source layers and seven independent motions: '+JSON.stringify(asset))
  const assetUrl=new URL(asset.asset,origin).href
  const assetResponse=await page.request.get(assetUrl)
  if(!assetResponse.ok())throw new Error('Mascot asset failed HTTP '+assetResponse.status()+': '+assetUrl)
  const bodyText=await page.locator('body').innerText()
  const forbidden=['QA_ONLY_503','synthetic qa backend fault','PGRST','SQLSTATE','PostgREST','stack trace','supabase error']
  const leaked=forbidden.find(value=>bodyText.toLowerCase().includes(value.toLowerCase()))
  if(leaked)throw new Error('Raw backend diagnostic leaked into '+role+'/'+state+' UI: '+leaked)
  if(state==='error'){
   const friendly=bodyText.includes('الاتصال بالأكاديمية غير متاح الآن')||bodyText.includes('The academy connection is temporarily unavailable')
   if(!friendly)throw new Error('Error state did not render the approved friendly connection message.')
  }
  const actualTheme=await page.evaluate(()=>document.body.dataset.theme==='dark'?'dark':'light')
  if(actualTheme!==theme)throw new Error('Theme mismatch: expected '+theme+', observed '+actualTheme)
  const buffer=await page.screenshot({fullPage:false})
  const filename=role+'-'+theme+'-'+state+'-'+viewport.key+'.png'
  await fs.writeFile(path.join(output,filename),buffer)
  const result={role,theme,state,viewport:{width:viewport.width,height:viewport.height},route:new URL(page.url()).pathname,mascot:{label,asset:asset.asset,width:asset.width,height:asset.height,httpStatus:assetResponse.status()},screenshot:filename,screenshotSha256:digest(buffer),readOnlyRpcCalls:ledger.readOnlyRpcCalls,emptyReadPaths:ledger.emptyReadPaths,loadingRequestObserved:ledger.loadingRequestObserved,injectedFault:ledger.injectedFault,injectedResponse:ledger.injectedResponse,blockedMutations:ledger.blockedMutations}
  results.push(result)
  await fs.writeFile(path.join(output,role+'-'+theme+'-'+state+'-'+viewport.key+'.json'),JSON.stringify(result,null,2)+'\n')
  if(state==='loading'){
   ledger.release()
   await ledger.routeResumePromise
   if(ledger.routeContinuationError)throw new Error('The held read-only loading request could not resume cleanly: '+ledger.routeContinuationError)
  }
  if(ledger.blockedMutations.length)throw new Error('A production mutation was attempted and blocked: '+JSON.stringify(ledger.blockedMutations))
 }finally{
  ledger.release?.()
  if(ledger.loadingRoutePending)await ledger.routeResumePromise
 }
}
try{
 for(const role of roles){
  for(const theme of themes){
   for(const state of states){
    for(const viewport of viewports){
     const context=await browser.newContext({viewport:{width:viewport.width,height:viewport.height},deviceScaleFactor:1})
     await context.addInitScript(value=>localStorage.setItem('ward-theme-v1',value),theme)
     const page=await context.newPage()
     const ledger=createLedger(role,state,theme)
     try{
      await page.route('**/*',routeHandler(page,state,ledger))
      await login(page,role)
      await ensureTheme(page,theme)
      if(state==='loading')await captureRoleHero(page,role,theme,viewport)
      await captureState(page,role,state,theme,viewport,ledger)
     }finally{
      ledger.release?.()
      if(ledger.loadingRoutePending)await ledger.routeResumePromise
      await context.close()
     }
    }
   }
  }
 }
 if(globalErrors.length)throw new Error('Browser page errors during evidence capture: '+JSON.stringify(globalErrors))
 const summary={status:'passed',item:28,classification:'live-production-code-with-client-side-read-only-fault-injection; not natural backend data and not owner approval',production:fingerprint,roles,themes,states:['role-hero',...states],viewports,visualCaptures:results.length,combinations:results.length,productionWrites:0,productionDeletes:0,readOnlyRpcCalls:allReadOnlyRpcCalls,blockedMutations:allBlockedMutations,pageErrors:globalErrors,results}
 if(results.length!==48)throw new Error('Expected exactly 48 captures including 12 role heroes, got '+results.length)
 if(allBlockedMutations.length)throw new Error('Mutation guard blocked one or more production writes.')
 const checksumManifest=results.map(result=>result.screenshotSha256+'  '+result.screenshot).join('\n')+'\n'
 await fs.writeFile(path.join(output,'SHA256SUMS'),checksumManifest)
 await fs.writeFile(path.join(output,'summary.json'),JSON.stringify(summary,null,2)+'\n')
 await fs.writeFile(path.join(output,'provenance.json'),JSON.stringify({item:28,sourceCommit:fingerprint.sourceCommit,origin:fingerprint.origin,bundle:fingerprint.bundle,bundleSha256:fingerprint.bundleSha256,classification:summary.classification,productionWrites:0,productionDeletes:0,visualCaptures:results.length,viewports,createdAt:new Date().toISOString()},null,2)+'\n')
 console.log('WIRD-28 LIVE MASCOT STATE MATRIX PASS '+JSON.stringify({sourceCommit:fingerprint.sourceCommit,bundle:fingerprint.bundle,visualCaptures:results.length,productionWrites:0,productionDeletes:0}))
}catch(error){
 await fs.writeFile(path.join(output,'failure.json'),JSON.stringify({status:'failed',sourceCommit:fingerprint.sourceCommit,origin,results,blockedMutations:allBlockedMutations,error:String(error?.stack||error)},null,2)+'\n')
 throw error
}finally{
 await browser.close()
}
