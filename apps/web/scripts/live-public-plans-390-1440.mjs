import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const origin=process.env.LIVE_VISUAL_BASE_URL||'https://wirdacademy.pages.dev';
const expectedSha=process.env.CF_PAGES_COMMIT_SHA||'';
const verifyStaleCache=process.env.VERIFY_PUBLIC_PLANS_CACHE==='true';
const verifyEmptyCatalogue=process.env.VERIFY_PUBLIC_PLANS_EMPTY_SOURCE==='true';
if(verifyEmptyCatalogue&&!verifyStaleCache)throw new Error('Empty-catalogue proof requires the stale-cache candidate proof mode.');
const out=path.resolve('artifacts/live-public-plans');
const academyId=process.env.VITE_ACADEMY_ID||'26262452-5822-4fa4-b469-52c9d857b3a5';
const staleCachedPrices=[80,150,240];
const staleCachedSarPrices=[25,45,80];
const staleCachedPlans=[
 {id:'stale-8',name:'باقة الأساس — 8 حصص شهريًا',description:'stale fixture',billingMode:'monthly',price:80,currency:'USD',sessionsIncluded:8,durationDays:30,services:[],features:[],isActive:true,isFeatured:false,sortOrder:1},
 {id:'stale-12',name:'باقة التقدم — 12 حصة شهريًا',description:'stale fixture',billingMode:'monthly',price:150,currency:'USD',sessionsIncluded:12,durationDays:30,services:[],features:[],isActive:true,isFeatured:true,sortOrder:2},
 {id:'stale-16',name:'باقة الإتقان — 16 حصة شهريًا',description:'stale fixture',billingMode:'monthly',price:240,currency:'USD',sessionsIncluded:16,durationDays:30,services:[],features:[],isActive:true,isFeatured:false,sortOrder:3},
 {id:'stale-sar-4',name:'باقة قديمة — 4 حصص',description:'stale SAR fixture',billingMode:'monthly',price:25,currency:'SAR',sessionsIncluded:4,durationDays:30,services:[],features:[],isActive:true,isFeatured:false,sortOrder:4},
 {id:'stale-sar-8',name:'باقة قديمة — 8 حصص',description:'stale SAR fixture',billingMode:'monthly',price:45,currency:'SAR',sessionsIncluded:8,durationDays:30,services:[],features:[],isActive:true,isFeatured:false,sortOrder:5},
 {id:'stale-sar-12',name:'باقة قديمة — 12 حصة',description:'stale SAR fixture',billingMode:'monthly',price:80,currency:'SAR',sessionsIncluded:12,durationDays:30,services:[],features:[],isActive:true,isFeatured:false,sortOrder:6}
];
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,serviceWorkers:'block'});
page.setDefaultTimeout(12000);
page.setDefaultNavigationTimeout(30000);
const errors=[];
const mutations=[];
const network={requests:[],responses:[],failures:[],consoleErrors:[]};
const rpcTransport={requests:0,blocked:0,seeded:0,empty:0};
let blockPublicPlansRpc=false,failFirstPlansRpc=process.env.VERIFY_PUBLIC_PLANS_COLD_RETRY==='true';
let emptyPublicPlansNext=false,emptyPublicPlansDelivered=false;
let liveSeed=null,liveSeedDelivered=false;
page.on('pageerror',error=>errors.push(error.message));
page.on('console',message=>{if(message.type()==='error')network.consoleErrors.push(message.text());});
page.on('request',request=>{
 const url=new URL(request.url());
 if(url.pathname.includes('/rpc/public_academy_plans')){
  const h=request.headers();
  network.requests.push({method:request.method(),url:request.url(),origin:h.origin||null,contentProfile:h['content-profile']||null,acceptProfile:h['accept-profile']||null,contentType:h['content-type']||null});
 }
 if(url.hostname==='xcgyepborwglivrmyyto.supabase.co'&&!['GET','HEAD','OPTIONS'].includes(request.method())&&!(url.pathname==='/rest/v1/rpc/public_academy_plans'&&request.method()==='POST')){
  mutations.push({method:request.method(),path:url.pathname});
 }
});
page.on('requestfailed',request=>{if(request.url().includes('/rpc/public_academy_plans'))network.failures.push({method:request.method(),url:request.url(),failure:request.failure()?.errorText||'unknown'});});
page.on('response',async response=>{
 if(response.url().includes('/rpc/public_academy_plans')){
  const h=await response.allHeaders();let raw='';
  try{raw=await response.text()}catch{}
  network.responses.push({method:response.request().method(),url:response.url(),status:response.status(),allowOrigin:h['access-control-allow-origin']||null,allowMethods:h['access-control-allow-methods']||null,allowHeaders:h['access-control-allow-headers']||null,contentType:h['content-type']||null,body:raw.slice(0,1200)});
  if(response.ok()&&!liveSeed){try{const data=JSON.parse(raw);if(Array.isArray(data)&&data.length===3)liveSeed={status:response.status(),data}}catch{}}
 }
});
if(verifyStaleCache){
 await page.addInitScript(({id,plans})=>{
  localStorage.setItem('ward-language-v1','ar');
  localStorage.setItem('wird:public-plans:v1:'+id,JSON.stringify({savedAt:Date.now(),plans}));
 },{id:academyId,plans:staleCachedPlans});
}
const corsHeaders={
 'access-control-allow-origin':'*',
 'access-control-allow-methods':'POST, OPTIONS',
 'access-control-allow-headers':'apikey, authorization, content-type, x-client-info, content-profile, accept-profile, prefer',
 'access-control-max-age':'86400'
};
async function installLivePlansRoute(){
 await page.route('**/rest/v1/rpc/public_academy_plans*',async route=>{
  const method=route.request().method();
  if(method==='OPTIONS')return route.continue();
  if(method!=='POST')return route.continue();
  rpcTransport.requests++;
  if(emptyPublicPlansNext){emptyPublicPlansNext=false;emptyPublicPlansDelivered=true;rpcTransport.empty++;return route.fulfill({status:200,contentType:'application/json',headers:corsHeaders,body:'[]'})}
  if(failFirstPlansRpc){failFirstPlansRpc=false;rpcTransport.blocked++;return route.abort('failed')}
  if(!liveSeed)return route.continue();
  if(!liveSeedDelivered){liveSeedDelivered=true;rpcTransport.seeded++;return route.fulfill({status:liveSeed.status,contentType:'application/json',headers:corsHeaders,body:JSON.stringify(liveSeed.data)})}
  if(blockPublicPlansRpc){rpcTransport.blocked++;return route.abort('failed')}
  return route.continue();
 });
}
async function waitForPlans(){
 await page.waitForFunction(()=>document.querySelectorAll('.public-plan-card').length===3,null,{timeout:75000});
 const cards=await page.locator('.public-plan-card').evaluateAll(nodes=>nodes.map(node=>({
  text:(node.innerText||'').replace(/\s+/g,' ').trim(),
  name:node.querySelector('h3')?.textContent?.trim()||'',
  description:node.querySelector('p')?.textContent?.trim()||'',
  price:node.querySelector('strong')?.textContent?.trim()||'',
  details:node.querySelector('small')?.textContent?.trim()||'',
  featured:node.classList.contains('featured'),
  features:[...node.querySelectorAll('ul li')].map(item=>item.textContent?.trim()||'')
 })));
 const normalizeDigits=value=>value.replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
 if(cards.length!==3)throw new Error('The admin-managed public catalogue must expose exactly three active package rows: '+JSON.stringify(cards));
 const names=cards.map(card=>card.name.trim());
 if(names.some(name=>!name)||new Set(names).size!==3)throw new Error('Every active admin-managed package must have a non-empty unique name: '+JSON.stringify(names));
 const readSessions=card=>Number(normalizeDigits(card.details).match(/\\d+/)?.[0]||0);
 const readPrice=card=>Number(normalizeDigits(card.price).match(/\\d+(?:[.,]\\d+)?/)?.[0]||0);
 const expected=[{sessions:8,price:40,featured:false},{sessions:12,price:55,featured:true},{sessions:16,price:70,featured:false}];
 const sessionOrder=cards.map(readSessions);
 if(JSON.stringify(sessionOrder)!==JSON.stringify([8,12,16]))throw new Error('Admin-managed packages must render in deterministic 8/12/16-session order: '+JSON.stringify({sessionOrder,cards}));
 for(const item of expected){
  const card=cards.find(value=>readSessions(value)===item.sessions);
  if(!card||readPrice(card)!==item.price||!card.price.includes('USD')||card.featured!==item.featured)
   throw new Error('Live admin-managed package mismatch for '+item.sessions+' sessions: '+JSON.stringify(cards));
  if(!card.description.includes('45 دقيقة')||!card.description.includes('فردية')||!card.features.some(feature=>feature.includes('45 دقيقة')))
   throw new Error('Live plan must identify an individual 45-minute class: '+JSON.stringify(card));
 }
 return cards;
}
async function waitForUnavailable(){
 await page.waitForFunction(()=>{
  const section=document.querySelector('.public-plans-section');
  if(!section||section.querySelectorAll('.public-plan-card').length!==0)return false;
  const text=section.innerText||'';
  return text.includes('الباقات قيد التحديث')||text.includes('Plans are being updated');
 },null,{timeout:45000});
 const section=page.locator('.public-plans-section');
 const text=(await section.innerText()).replace(/\s+/g,' ').trim();
 const retryVisible=await section.getByRole('button',{name:/إعادة المحاولة|Try again/}).isVisible();
 if(!retryVisible)throw new Error('The designed unavailable state must retain its retry action: '+text);
 if(/(?:\b\d+(?:[.,]\d+)?\s*(?:USD|SAR|ر\.س)|(?:USD|SAR|ر\.س)\s*\d+)/i.test(text))throw new Error('A stale USD/SAR monetary value leaked into the unavailable state: '+text);
 return {state:'temporarily_unavailable',message:text,retryVisible,cards:0,staleCachedPricesNotRendered:true};
}
async function primeLivePlans(){
 await page.goto(origin+'/?plans-live-seed=production',{waitUntil:'domcontentloaded'});
 const cards=await waitForPlans();
 if(!liveSeed||liveSeed.data.length!==3)throw new Error('The deployed browser did not receive the live public_academy_plans RPC response: '+JSON.stringify({cards,network,rpcTransport}));
 return {status:liveSeed.status,rows:liveSeed.data.length,cards};
}
async function capture(width,height,file){
 await page.setViewportSize({width,height});
 const repeatedLoads=[];
 let stablePlanFingerprint=null,heroText='';
 for(let sample=1;sample<=3;sample++){
  blockPublicPlansRpc=false;
  await page.goto(origin+'/?plans-proof='+width+'-'+sample,{waitUntil:'domcontentloaded'});
  heroText=(await page.locator('.landing-copy h1').innerText()).replace(/\s+/g,' ').trim();
  if(heroText!=='رحلتك مع القرآن تبدأ بوِرد')throw new Error('Public Arabic hero changed at '+width+'px/sample '+sample+': '+heroText);
  const cards=await waitForPlans();
  const fingerprint=JSON.stringify(cards.map(card=>({name:card.name,price:card.price,details:card.details,featured:card.featured})));
  if(stablePlanFingerprint!==null&&stablePlanFingerprint!==fingerprint)throw new Error('Repeated admin-managed catalogue loads changed at '+width+'px: '+JSON.stringify({stablePlanFingerprint,fingerprint}));
  stablePlanFingerprint=fingerprint;
  let seededUsd=[],seededSar=[];
  if(verifyStaleCache){
   const seeded=await page.evaluate(id=>{try{return JSON.parse(localStorage.getItem('wird:public-plans:v1:'+id)||'{}').plans||[]}catch{return []}},academyId);
   seededUsd=seeded.filter(plan=>plan.currency==='USD').map(plan=>Number(plan.price));
   seededSar=seeded.filter(plan=>plan.currency==='SAR').map(plan=>Number(plan.price));
   if(JSON.stringify(seededUsd)!==JSON.stringify(staleCachedPrices)||JSON.stringify(seededSar)!==JSON.stringify(staleCachedSarPrices))throw new Error('The browser did not receive both deliberately stale local-only currency fixtures: '+JSON.stringify({seededUsd,seededSar}));
  }
  repeatedLoads.push({sample,state:'live_admin_managed_prices',heroText,cards,stablePlanFingerprint,staleLocalStorageSeeded:verifyStaleCache,seededUsd,seededSar,rpcBlocked:rpcTransport.blocked});
 }
 const metrics=await page.evaluate(()=>({
  viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth,
  planCards:document.querySelectorAll('.public-plan-card').length,
  unavailable:(document.querySelector('.public-plans-section')?.innerText||'').includes('الباقات قيد التحديث')||(document.querySelector('.public-plans-section')?.innerText||'').includes('Plans are being updated')
 }));
 if(metrics.viewport!==width||metrics.document>width||metrics.body>width||metrics.planCards!==3||metrics.unavailable)throw new Error('Live public Home/pricing geometry or state failed at '+width+'px: '+JSON.stringify(metrics));
 await page.screenshot({path:path.join(out,file),fullPage:true});
 return {metrics,repeatedLoads,stablePlanFingerprint,heroText,screenshot:file};
}
async function captureUnavailable(width,height,kind,file){
 await page.setViewportSize({width,height});
 if(kind==='rpc_failure')blockPublicPlansRpc=true;
 else if(kind==='empty_catalogue')emptyPublicPlansNext=true;
 else throw new Error('Unknown unavailable proof mode: '+kind);
 await page.goto(origin+'/?plans-unavailable='+kind+'-'+width,{waitUntil:'domcontentloaded'});
 const heroText=(await page.locator('.landing-copy h1').innerText()).replace(/\s+/g,' ').trim();
 if(heroText!=='رحلتك مع القرآن تبدأ بوِرد')throw new Error('Public Arabic hero changed in '+kind+' state at '+width+'px: '+heroText);
 const state=await waitForUnavailable();
 const metrics=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth,planCards:document.querySelectorAll('.public-plan-card').length}));
 if(metrics.viewport!==width||metrics.document>width||metrics.body>width||metrics.planCards!==0)throw new Error('Unavailable public plan state geometry failed at '+width+'px: '+JSON.stringify(metrics));
 await page.screenshot({path:path.join(out,file),fullPage:true});
 blockPublicPlansRpc=false;
 return {kind,heroText,state,metrics,screenshot:file};
}
try{
 const versionResponse=await page.request.get(origin+'/version.json');
 if(!versionResponse.ok())throw new Error('Could not read live /version.json: HTTP '+versionResponse.status());
 const version=await versionResponse.json();
 if(expectedSha&&version.sha!==expectedSha)throw new Error('Live /version.json SHA mismatch: expected '+expectedSha+' got '+version.sha);
 const primed=await primeLivePlans();
 await installLivePlansRoute();
 const mobile375=await capture(375,812,'live-home-plans-375.png');
 const mobile=await capture(390,844,'live-home-plans-390.png');
 const desktop=await capture(1440,900,'live-home-plans-1440.png');
 const planFingerprints=[mobile375.stablePlanFingerprint,mobile.stablePlanFingerprint,desktop.stablePlanFingerprint];
 if(new Set(planFingerprints).size!==1)throw new Error('Admin-managed prices differ between 375/390/1440 viewport loads: '+JSON.stringify(planFingerprints));
 const unavailable=[];
 if(verifyStaleCache){
  unavailable.push(await captureUnavailable(375,812,'rpc_failure','live-home-plans-rpc-failure-375.png'));
  unavailable.push(await captureUnavailable(390,844,'rpc_failure','live-home-plans-rpc-failure-390.png'));
  unavailable.push(await captureUnavailable(1440,900,'rpc_failure','live-home-plans-rpc-failure-1440.png'));
 }
 if(verifyEmptyCatalogue){
  unavailable.push(await captureUnavailable(390,844,'empty_catalogue','live-home-plans-empty-catalogue-390.png'));
  if(!emptyPublicPlansDelivered||rpcTransport.empty!==1)throw new Error('An empty public catalogue response was not exercised exactly once: '+JSON.stringify(rpcTransport));
 }
 if(verifyStaleCache){
  const successfulRpcResponses=network.responses.filter(response=>response.status>=200&&response.status<300);
  if(!network.failures.length||!successfulRpcResponses.length||rpcTransport.requests<6||rpcTransport.seeded!==1||!liveSeedDelivered)
   throw new Error('The live Supabase seed was not followed by failed refreshes and the real read-only response replay: '+JSON.stringify({network,rpcTransport,liveSeedStatus:liveSeed.status,liveSeedRows:liveSeed.data.length}));
  if(rpcTransport.blocked<9)throw new Error('Expected at least nine blocked public-plan RPC attempts across three widths: '+JSON.stringify(rpcTransport));
 }
 if(mutations.length)throw new Error('The public plan freshness audit attempted a production mutation: '+JSON.stringify(mutations));
 if(errors.length)throw new Error('Public plan freshness audit had runtime errors: '+JSON.stringify(errors));
 const summary={
  status:'passed',origin,expectedSha:expectedSha||null,version,mobile375,mobile,desktop,unavailable,emptyCatalogueProof:verifyEmptyCatalogue?{delivered:emptyPublicPlansDelivered,emptyResponses:rpcTransport.empty}:null,pageErrors:errors,network,rpcTransport,
  liveSeed:{...primed},stalePriceCacheFixture:verifyStaleCache?{seededUsdPrices:staleCachedPrices,seededSarPrices:staleCachedSarPrices,behavior:'ignored by public loader; RPC failure/empty catalogue render designed unavailable state',localStorageOnly:true}:null,
  productionWrites:0,productionDeletes:0,productionMutations:mutations
 };
 fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(summary,null,2)+'\n');
 console.log('LIVE ADMIN-MANAGED PRICE FRESHNESS PASS '+JSON.stringify(summary));
}catch(error){
 const bodyText=await page.locator('body').innerText().catch(()=> '');
 await page.screenshot({path:path.join(out,'live-plans-failure.png'),fullPage:true}).catch(()=>{});
 fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify({status:'failed',origin,expectedSha:expectedSha||null,error:error.message,pageErrors:errors,network,rpcTransport,stalePriceCacheFixture:verifyStaleCache?{seededUsdPrices:staleCachedPrices,seededSarPrices:staleCachedSarPrices}:null,productionWrites:0,productionDeletes:0,productionMutations:mutations,bodyText:bodyText.slice(0,6000)},null,2)+'\n');
 console.error('LIVE ADMIN-MANAGED PRICE FRESHNESS FAIL '+JSON.stringify({error:error.message,network,rpcTransport,mutations,bodyText:bodyText.slice(0,1200)}));
 process.exitCode=1;
}finally{
 await browser.close();
}
