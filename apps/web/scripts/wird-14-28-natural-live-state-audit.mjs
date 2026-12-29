import { createHash } from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { chromium } from 'playwright'
import { waitForSupabaseAuthSuccess } from './live-auth-retry.mjs'
import { classifyNaturalBackendErrorEvidence } from '../src/lib/natural-live-error-evidence.mjs'

const origin=(process.env.LIVE_VISUAL_BASE_URL||'https://wirdacademy.pages.dev').replace(/\/$/,'')
const expectedCommit=process.env.LIVE_EXPECTED_COMMIT||''
const expectedBundle=process.env.LIVE_EXPECTED_BUNDLE||''
const supabaseOrigin=new URL(process.env.VITE_SUPABASE_URL||'https://xcgyepborwglivrmyyto.supabase.co').origin
const output=path.resolve('artifacts/wird-14-28-natural-live-state-audit')
const roles=['student','teacher','admin']
const viewports=[{key:'390',width:390,height:844},{key:'1440',width:1440,height:1000}]
const readOnlyRpcPaths=new Set(['/rest/v1/rpc/academy_visible_people','/rest/v1/rpc/halaqa_learning_progress'])
const credentials=Object.fromEntries(roles.map(role=>[role,{email:process.env['LIVE_DEMO_'+role.toUpperCase()+'_EMAIL']?.trim(),password:process.env['LIVE_DEMO_'+role.toUpperCase()+'_PASSWORD']}]))
const missing=roles.flatMap(role=>['email','password'].filter(key=>!credentials[role][key]).map(key=>'LIVE_DEMO_'+role.toUpperCase()+'_'+key.toUpperCase()))
if(missing.length)throw new Error('Natural live-state audit requires existing owner-managed role credentials: '+missing.join(', '))
if(!/^[0-9a-f]{40}$/i.test(expectedCommit))throw new Error('LIVE_EXPECTED_COMMIT must be the exact deployed 40-character SHA.')
if(!expectedBundle.startsWith('/assets/'))throw new Error('LIVE_EXPECTED_BUNDLE must be the exact deployed asset path.')
await fs.mkdir(output,{recursive:true})

const digest=buffer=>createHash('sha256').update(buffer).digest('hex')
const safeText=value=>String(value||'').replace(/\s+/g,' ').trim().slice(0,1000)
const requestUrl=request=>{try{return new URL(request.url())}catch{return null}}
const pathname=request=>requestUrl(request)?.pathname||''
const isMutation=method=>['POST','PUT','PATCH','DELETE'].includes(String(method||'').toUpperCase())

async function verifyDeployment(){
 const versionResponse=await fetch(origin+'/version.json?__natural_state='+Date.now(),{cache:'no-store'})
 if(!versionResponse.ok)throw new Error('Production version.json returned HTTP '+versionResponse.status)
 const version=await versionResponse.json()
 if(version.sha!==expectedCommit)throw new Error('Production SHA mismatch: '+JSON.stringify({expected:expectedCommit,observed:version.sha}))
 const indexResponse=await fetch(origin+'/?__natural_state='+Date.now(),{cache:'no-store'})
 if(!indexResponse.ok)throw new Error('Production index returned HTTP '+indexResponse.status)
 const html=await indexResponse.text()
 const bundles=[...html.matchAll(/<script\b[^>]*\bsrc=(['"])(.*?)\1/gi)].map(match=>new URL(match[2],origin).pathname).filter(value=>/\.m?js(?:[?#]|$)/i.test(value))
 if(bundles.length!==1||bundles[0]!==expectedBundle)throw new Error('Production bundle mismatch: '+JSON.stringify(bundles))
 const bundleResponse=await fetch(origin+expectedBundle+'?__natural_state='+Date.now(),{cache:'no-store'})
 if(!bundleResponse.ok)throw new Error('Production bundle returned HTTP '+bundleResponse.status)
 const bundleBytes=Buffer.from(await bundleResponse.arrayBuffer())
 return {origin,expectedSha:expectedCommit,deployedSha:version.sha,versionHttpStatus:versionResponse.status,indexHttpStatus:indexResponse.status,bundle:expectedBundle,bundleHttpStatus:bundleResponse.status,bundleSha256:digest(bundleBytes),checkedAt:new Date().toISOString()}
}

async function login(page,role,cdp){
 await page.goto(origin+'/login',{waitUntil:'domcontentloaded'})
 await page.locator('.login-card').waitFor({state:'visible',timeout:20000})
 await page.locator('.login-card input[type="email"]').fill(credentials[role].email)
 await page.locator('.login-card input[type="password"]').fill(credentials[role].password)
 await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:900,downloadThroughput:96*1024,uploadThroughput:48*1024,connectionType:'cellular3g'})
 const response=await waitForSupabaseAuthSuccess(page,()=>page.locator('.login-card').evaluate(form=>form.requestSubmit()),{role,timeoutMs:30000,maxAttempts:5})
 if(!response||response.status()!==200)throw new Error(role+' Supabase Auth did not return HTTP 200.')
 const auth=await response.json()
 if(!auth?.user?.id||String(auth.user.email||'').toLowerCase()!==credentials[role].email.toLowerCase())throw new Error(role+' authenticated identity mismatch.')
 await page.waitForURL(url=>url.pathname==='/'+role||url.pathname.startsWith('/'+role+'/'),{timeout:60000})
 return {userId:auth.user.id,authentication:'authenticated_supabase'}
}

function observeVisibleState(page){
 return page.evaluate(()=>{
  const visible=node=>{if(!node)return false;const r=node.getBoundingClientRect(),s=getComputedStyle(node);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity||1)>.01}
  const mascotNodes=[...document.querySelectorAll('[data-wird-mascot]')].filter(visible).map(node=>{
   const layered=node.querySelector('.wird-mascot-layered')
   const images=layered?[...layered.querySelectorAll('image')]:[]
   const background=getComputedStyle(node).backgroundImage
   const asset=images[0]?.getAttribute('href')||images[0]?.getAttribute('xlink:href')||background.match(/url\(["']?(.*?)["']?\)/)?.[1]||null
   const rect=(layered||node).getBoundingClientRect()
   const animations=images.map(image=>getComputedStyle(image).animationName)
   return {state:node.getAttribute('data-wird-mascot'),label:node.getAttribute('aria-label')||'',asset,layerCount:images.length,animatedLayers:animations.filter(name=>name!=='none').length,rect:{width:Math.round(rect.width),height:Math.round(rect.height)}}
  })
  const visibleAlerts=[...document.querySelectorAll('[role="alert"],.form-error,.error-message,.workspace-state.is-error')].filter(visible).map(node=>(node.innerText||'').trim()).filter(Boolean)
  const emptyMessages=[...document.querySelectorAll('.app-main p,.app-main small,.app-main span,.app-main .empty')].filter(visible).map(node=>(node.innerText||'').trim()).filter(value=>/لا توجد|لم توجد|لم .* بعد|No .* yet|No .* available|No .* in this list/i.test(value)).slice(0,40)
  const workspace=document.querySelector('.workspace-state')
  const loader=document.querySelector('.academy-loader')
  return {route:location.pathname,lang:document.documentElement.lang,dir:document.documentElement.dir,theme:document.body.dataset.theme==='dark'?'dark':'light',workspaceStateVisible:visible(workspace),academyLoaderVisible:visible(loader),loadingVisible:mascotNodes.some(item=>item.state==='loading')||visible(loader),emptyMascotVisible:mascotNodes.some(item=>item.state==='empty'),errorMascotVisible:mascotNodes.some(item=>item.state==='error'),mascots:mascotNodes,alerts:visibleAlerts,emptyMessages,bodyText:(document.querySelector('.app-main')?.innerText||'').slice(0,16000)}
 })
}

async function inspect(role,viewport,deployment,browser){
 const context=await browser.newContext({viewport:{width:viewport.width,height:viewport.height},deviceScaleFactor:1})
 await context.addInitScript(()=>localStorage.setItem('ward-theme-v1','light'))
 const page=await context.newPage()
 page.setDefaultTimeout(15000)
 const responses=[]
 const requestFailures=[]
 const runtimeErrors=[]
 const rawBackendLeaks=[]
 const blockedMutations=[]
 const requestLog=[]
 const authTokenRequests=[]
 page.on('pageerror',error=>runtimeErrors.push(safeText(error.message)))
 page.on('requestfailed',request=>{const url=requestUrl(request);requestFailures.push({origin:url?.origin||'',method:request.method(),path:url?.pathname||'',failure:safeText(request.failure()?.errorText)})})
 page.on('response',response=>{
  const request=response.request(),url=requestUrl(request),pathName=url?.pathname||''
  if(url?.origin===supabaseOrigin&&pathName.startsWith('/rest/v1/'))responses.push({origin:url.origin,method:request.method(),path:pathName,status:response.status()})
 })
 await page.route('**/*',async route=>{
  const request=route.request(),method=request.method().toUpperCase(),url=requestUrl(request)
  if(!url||url.origin!==supabaseOrigin){await route.continue();return}
  const pathName=url.pathname
  requestLog.push({method,path:pathName})
  if(method==='POST'&&pathName==='/auth/v1/token'){authTokenRequests.push({method,path:pathName});await route.continue();return}
  if(method==='POST'&&readOnlyRpcPaths.has(pathName)){await route.continue();return}
  if(['GET','HEAD','OPTIONS'].includes(method)){await route.continue();return}
  if(isMutation(method)||!['GET','HEAD','OPTIONS'].includes(method)){const blocked={role,viewport:viewport.key,method,path:pathName};blockedMutations.push(blocked);await route.abort('blockedbyclient');return}
 })
 try{
  const cdp=await context.newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true})
  const auth=await login(page,role,cdp)
  const loadingObserved=await page.waitForFunction(role=>{
   const isRoleRoute=location.pathname==='/'+role||location.pathname.startsWith('/'+role+'/')
   if(!isRoleRoute)return false
   const visible=node=>{if(!node)return false;const r=node.getBoundingClientRect(),s=getComputedStyle(node);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity||1)>.01}
   return visible(document.querySelector('[data-wird-mascot="loading"]'))||visible(document.querySelector('.academy-loader'))
  },role,{timeout:12000}).then(()=>true).catch(()=>false)
  const bootState=await observeVisibleState(page)
  const isRoleRoute=bootState.route==='/'+role||bootState.route.startsWith('/'+role+'/')
  const loadingMascotObserved=isRoleRoute&&bootState.mascots.some(item=>item.state==='loading')
  const loadingUiObserved=isRoleRoute&&loadingObserved
  const loadingScreenshot=loadingUiObserved?role+'-'+viewport.key+'-natural-loading.png':null
  if(loadingScreenshot)await page.screenshot({path:path.join(output,loadingScreenshot),fullPage:false})
  await page.locator('.app-shell').waitFor({state:'visible',timeout:30000})
  await page.waitForFunction(()=>{
   const node=document.querySelector('.workspace-state')
   if(!node)return true
   const s=getComputedStyle(node)
   return s.display==='none'||s.visibility==='hidden'||Number(s.opacity||1)<=.01||Boolean(node.querySelector('[data-wird-mascot="error"]'))
  },null,{timeout:60000})
  await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1})
  const dashboardState=await observeVisibleState(page)
  const learningRoute='/'+role+'/learning'
  await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:900,downloadThroughput:96*1024,uploadThroughput:48*1024,connectionType:'cellular3g'})
  await page.evaluate(path=>{history.pushState({},'',path);dispatchEvent(new PopStateEvent('popstate',{state:null}))},learningRoute)
  await page.waitForURL(url=>url.pathname===learningRoute,{timeout:15000})
  const learningLoadingObserved=await page.waitForFunction(()=>{
   const node=document.querySelector('.learning-state-loading [data-wird-mascot="loading"]')
   if(!node)return false
   const r=node.getBoundingClientRect(),s=getComputedStyle(node)
   return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity||1)>.01
  },null,{timeout:15000}).then(()=>true).catch(()=>false)
  const learningLoadingState=await observeVisibleState(page)
  const learningLoadingScreenshot=learningLoadingObserved?role+'-'+viewport.key+'-learning-natural-loading.png':null
  if(learningLoadingScreenshot)await page.screenshot({path:path.join(output,learningLoadingScreenshot),fullPage:false})
  await page.getByRole('heading',{name:/المسابقات والصوتيات والواجبات والتقارير|Contests, recitations, assignments & reports/}).waitFor({state:'visible',timeout:30000})
  await page.locator('.learning-module-card').nth(3).waitFor({state:'visible',timeout:30000})
  await page.waitForFunction(()=>!document.querySelector('.learning-state-loading'),null,{timeout:60000})
  await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1})
  await page.waitForTimeout(500)
  const learningState=await observeVisibleState(page)
  const learningSettledScreenshot=role+'-'+viewport.key+'-learning-natural-settled.png'
  await page.screenshot({path:path.join(output,learningSettledScreenshot),fullPage:false})
  const rawTerms=['PGRST','SQLSTATE','PostgREST','stack trace','supabase error','internal server error','TypeError:','ReferenceError:']
  for(const term of rawTerms){if((dashboardState.bodyText+' '+learningState.bodyText+' '+dashboardState.alerts.join(' ')+' '+learningState.alerts.join(' ')).toLowerCase().includes(term.toLowerCase()))rawBackendLeaks.push({term,role,viewport:viewport.key})}
  const naturalErrorEvidence=classifyNaturalBackendErrorEvidence(responses,requestFailures,readOnlyRpcPaths,supabaseOrigin)
  const naturalErrorResponse=naturalErrorEvidence.hasBackendFailure
  const errorObserved=(dashboardState.errorMascotVisible||learningState.errorMascotVisible||dashboardState.alerts.length>0||learningState.alerts.length>0)&&naturalErrorResponse
  const learningErrorObserved=(learningState.errorMascotVisible||learningState.alerts.length>0)&&naturalErrorResponse
  const learningEmptyObserved=learningState.emptyMascotVisible||learningState.emptyMessages.length>0
  const emptyObserved=dashboardState.emptyMascotVisible||learningEmptyObserved||dashboardState.emptyMessages.length>0
  const geometry=await page.evaluate(()=>{const nav=document.querySelector('.mobile-bottom-nav'),r=nav?.getBoundingClientRect();return {viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth,bottomNavVisible:Boolean(r&&r.width>0&&r.height>0&&getComputedStyle(nav).display!=='none'),bottomNavTop:r?.top??null}})
  if(geometry.viewport!==viewport.width||geometry.document>viewport.width||geometry.body>viewport.width||(viewport.width===390&&!geometry.bottomNavVisible))throw new Error(role+' viewport geometry failed: '+JSON.stringify(geometry))
  const finalScreenshot=role+'-'+viewport.key+'-natural-settled.png'
  await page.screenshot({path:path.join(output,finalScreenshot),fullPage:false})
  const allStateText=dashboardState.bodyText+' '+learningState.bodyText
  const result={role,userId:auth.userId,authentication:auth.authentication,viewport,origin,deployment:{deployedSha:deployment.deployedSha,bundle:deployment.bundle,bundleSha256:deployment.bundleSha256},classification:'natural_live_observation_no_response_interception',routes:{dashboard:'/'+role,learning:learningRoute},naturalStates:{loading:{observed:loadingMascotObserved,loadingUiObserved,academyLoaderObserved:isRoleRoute&&bootState.academyLoaderVisible,mascot:bootState.mascots.find(item=>item.state==='loading')||null},empty:{observed:Boolean(emptyObserved),mascotObserved:dashboardState.emptyMascotVisible||learningState.emptyMascotVisible,visibleMessages:[...dashboardState.emptyMessages,...learningState.emptyMessages]},error:{observed:Boolean(errorObserved),uiVisible:dashboardState.errorMascotVisible||learningState.errorMascotVisible||dashboardState.alerts.length>0||learningState.alerts.length>0,backedByNaturalBackendFailure:naturalErrorResponse,alerts:[...dashboardState.alerts,...learningState.alerts]}},bootState:{loadingVisible:bootState.loadingVisible,workspaceStateVisible:bootState.workspaceStateVisible,mascots:bootState.mascots},dashboardState:{loadingVisible:dashboardState.loadingVisible,emptyMascotVisible:dashboardState.emptyMascotVisible,errorMascotVisible:dashboardState.errorMascotVisible,emptyMessages:dashboardState.emptyMessages,alerts:dashboardState.alerts,mascots:dashboardState.mascots},learningRouteStates:{loading:{observed:learningLoadingObserved,mascotObserved:learningLoadingState.mascots.some(item=>item.state==='loading'),screenshot:learningLoadingScreenshot},empty:{observed:learningEmptyObserved,mascotObserved:learningState.emptyMascotVisible,visibleMessages:learningState.emptyMessages},error:{observed:learningErrorObserved,mascotObserved:learningState.errorMascotVisible,uiVisible:learningState.alerts.length>0,backedByNaturalBackendFailure:naturalErrorResponse,alerts:learningState.alerts},settledScreenshot:learningSettledScreenshot},geometry,learningState:{loadingVisible:learningState.loadingVisible,emptyMascotVisible:learningState.emptyMascotVisible,errorMascotVisible:learningState.errorMascotVisible,emptyMessages:learningState.emptyMessages,alerts:learningState.alerts,mascots:learningState.mascots,sectionCount:await page.locator('.learning-module-card').count()},responses,requestFailures,naturalBackendErrorResponses:naturalErrorEvidence.backendErrorResponses,naturalTransportFailures:naturalErrorEvidence.transportFailures,blockedMutations,requestLog,authTokenRequests,runtimeErrors,rawBackendLeaks,productionWrites:0,productionDeletes:0,screenshots:{loading:loadingScreenshot,settled:finalScreenshot,learningLoading:learningLoadingScreenshot,learningSettled:learningSettledScreenshot},bodyTextLength:allStateText.length}
  result.screenshotSha256={settled:digest(await fs.readFile(path.join(output,finalScreenshot))),...(loadingScreenshot?{loading:digest(await fs.readFile(path.join(output,loadingScreenshot)))}:{}),learningSettled:digest(await fs.readFile(path.join(output,learningSettledScreenshot))),...(learningLoadingScreenshot?{learningLoading:digest(await fs.readFile(path.join(output,learningLoadingScreenshot)))}:{})}
  await fs.writeFile(path.join(output,role+'-'+viewport.key+'.json'),JSON.stringify(result,null,2)+'\n')
  if(result.learningState.sectionCount===0)throw new Error(role+' learning route lost all learning sections.')
  if(blockedMutations.length)throw new Error(role+' attempted PostgREST mutations; requests were blocked: '+JSON.stringify(blockedMutations))
  if(runtimeErrors.length)throw new Error(role+' runtime errors: '+JSON.stringify(runtimeErrors))
  if(rawBackendLeaks.length)throw new Error(role+' raw backend diagnostics leaked into visible UI: '+JSON.stringify(rawBackendLeaks))
  return result
 }finally{await context.close()}
}

const browser=await chromium.launch({headless:true})
const results=[]
const failures=[]
try{
 const deployment=await verifyDeployment()
 for(const viewport of viewports){
  for(const role of roles){
   try{const result=await inspect(role,viewport,deployment,browser);results.push(result);console.log('PASS natural live state audit '+role+' '+viewport.key)}
   catch(error){failures.push({role,viewport:viewport.key,error:String(error?.stack||error)});console.error('FAIL natural live state audit '+role+' '+viewport.key+': '+error.message)}
  }
 }
 const stateNames=['loading','empty','error']
 const observedStates=stateNames.filter(state=>results.some(result=>result.naturalStates[state].observed))
 const notObservedStates=stateNames.filter(state=>!observedStates.includes(state))
 const stateDisposition=stateNames.map(state=>({state,classification:observedStates.includes(state)?'observed':'not_observed'}))
 const learningRouteObservedStates=stateNames.filter(state=>results.some(result=>result.learningRouteStates[state].observed))
 const learningRouteNotObservedStates=stateNames.filter(state=>!learningRouteObservedStates.includes(state))
 const runtimeErrors=results.flatMap(result=>result.runtimeErrors.map(message=>({role:result.role,viewport:result.viewport.key,message})))
 const rawBackendLeaks=results.flatMap(result=>result.rawBackendLeaks)
 const blockedMutations=results.flatMap(result=>result.blockedMutations)
 const screenshotRecords=results.flatMap(result=>Object.entries(result.screenshots).filter(([,file])=>Boolean(file)).map(([kind,file])=>({file,sha256:result.screenshotSha256[kind]})))
 const summary={status:failures.length===0&&results.length===6?'passed':'failed',itemIds:[14,28],classification:'natural_live_observation_no_response_interception',origin,deployment,roles,viewports,visualCaptures:screenshotRecords.length,captures:results.length,observedStates,notObservedStates,stateDisposition,learningRouteObservedStates,learningRouteNotObservedStates,results,failures,productionWrites:0,productionDeletes:0,blockedMutations,runtimeErrors,rawBackendLeaks,createdAt:new Date().toISOString()}
 await fs.writeFile(path.join(output,'SHA256SUMS'),screenshotRecords.map(item=>item.sha256+'  '+item.file).join('\n')+'\n')
 await fs.writeFile(path.join(output,'summary.json'),JSON.stringify(summary,null,2)+'\n')
 console.log('NATURAL LIVE STATE AUDIT '+JSON.stringify({status:summary.status,deployedSha:deployment.deployedSha,captures:results.length,visualCaptures:screenshotRecords.length,observedStates,notObservedStates,productionWrites:0,productionDeletes:0}))
 if(summary.status!=='passed')throw new Error('Natural live state audit failed: '+JSON.stringify(failures))
}catch(error){
 if(!await fs.stat(path.join(output,'summary.json')).catch(()=>null))await fs.writeFile(path.join(output,'summary.json'),JSON.stringify({status:'failed',origin,results,failures,error:String(error?.stack||error),productionWrites:0,productionDeletes:0},null,2)+'\n')
 throw error
}finally{await browser.close()}
