import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const origin=process.env.LIVE_VISUAL_BASE_URL||'https://wirdacademy.pages.dev';
const expectedSha=process.env.CF_PAGES_COMMIT_SHA||'';
const verifyStaleCache=process.env.VERIFY_PUBLIC_PLANS_CACHE==='true';
const out=path.resolve('artifacts/live-public-plans');
const academyId=process.env.VITE_ACADEMY_ID||'26262452-5822-4fa4-b469-52c9d857b3a5';
const staleCachedPrices=[80,150,240];
const staleCachedPlans=[
 {id:'stale-8',name:'باقة الأساس — 8 حصص شهريًا',description:'stale fixture',billingMode:'monthly',price:80,currency:'USD',sessionsIncluded:8,durationDays:30,services:[],features:[],isActive:true,isFeatured:false,sortOrder:1},
 {id:'stale-12',name:'باقة التقدم — 12 حصة شهريًا',description:'stale fixture',billingMode:'monthly',price:150,currency:'USD',sessionsIncluded:12,durationDays:30,services:[],features:[],isActive:true,isFeatured:true,sortOrder:2},
 {id:'stale-16',name:'باقة الإتقان — 16 حصة شهريًا',description:'stale fixture',billingMode:'monthly',price:240,currency:'USD',sessionsIncluded:16,durationDays:30,services:[],features:[],isActive:true,isFeatured:false,sortOrder:3}
];
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,serviceWorkers:'block'});
page.setDefaultTimeout(12000);
page.setDefaultNavigationTimeout(30000);
const errors=[];
const mutations=[];
const network={requests:[],responses:[],failures:[],consoleErrors:[]};
const rpcTransport={requests:0,blocked:0,seeded:0};
let blockPublicPlansRpc=false,failFirstPlansRpc=process.env.VERIFY_PUBLIC_PLANS_COLD_RETRY==='true';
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
  text:(node.innerText||'').replace(/\\s+/g,' ').trim(),
  name:node.querySelector('h3')?.textContent?.trim()||'',
  description:node.querySelector('p')?.textContent?.trim()||'',
  price:node.querySelector('strong')?.textContent?.trim()||'',
  details:node.querySelector('small')?.textContent?.trim()||'',
  featured:node.classList.contains('featured'),
  features:[...node.querySelectorAll('ul li')].map(item=>item.textContent?.trim()||'')
 })));
 const required=[
  {name:'باقة الأساس',sessions:/8\\s*حصة|٨\\s*حصة/,price:/40|٤٠/,featured:false},
  {name:'باقة التقدم',sessions:/12\\s*حصة|١٢\\s*حصة/,price:/55|٥٥/,featured:true},
  {name:'باقة الإتقان',sessions:/16\\s*حصة|١٦\\s*حصة/,price:/70|٧٠/,featured:false}
 ];
 for(const item of required){
  const card=cards.find(value=>value.name.includes(item.name));
  if(!card||!item.sessions.test(card.details)||!item.price.test(card.price)||!card.price.includes('USD')||card.featured!==item.featured)
   throw new Error('Live admin-managed package mismatch for '+item.name+': '+JSON.stringify(cards));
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
 const text=(await section.innerText()).replace(/\\s+/g,' ').trim();
 const retryVisible=await section.getByRole('button',{name:/إعادة المحاولة|Try again/}).isVisible();
 if(!retryVisible)throw new Error('The designed unavailable state must retain its retry action: '+text);
 if(/(?:80|150|240)\\s*USD/.test(text))throw new Error('A stale 80/150/240 USD price leaked into the unavailable state: '+text);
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
 for(let sample=1;sample<=3;sample++){
  if(verifyStaleCache&&(sample>1||rpcTransport.blocked>0))blockPublicPlansRpc=true;
  await page.goto(origin+'/?plans-proof='+width+'-'+sample,{waitUntil:'domcontentloaded'});
  let state;
  if(verifyStaleCache&&blockPublicPlansRpc){
   const seeded=await page.evaluate(id=>{
    try{return JSON.parse(localStorage.getItem('wird:public-plans:v1:'+id)||'{}').plans?.map(plan=>plan.price)||[]}catch{return []}
   },academyId);
   if(JSON.stringify(seeded)!==JSON.stringify(staleCachedPrices))throw new Error('The browser did not receive the deliberately stale local-only cache fixture: '+JSON.stringify(seeded));
   state=await waitForUnavailable();
   repeatedLoads.push({sample,...state,staleCacheSeeded:true,seededStalePrices:seeded,rpcBlocked:rpcTransport.blocked});
  }else{
   const cards=await waitForPlans();
   repeatedLoads.push({sample,state:'live_admin_managed_prices',cards,staleCacheSeeded:verifyStaleCache,rpcBlocked:rpcTransport.blocked});
  }
 }
 const metrics=await page.evaluate(()=>({
  viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth,
  planCards:document.querySelectorAll('.public-plan-card').length,
  unavailable:(document.querySelector('.public-plans-section')?.innerText||'').includes('الباقات قيد التحديث')||(document.querySelector('.public-plans-section')?.innerText||'').includes('Plans are being updated')
 }));
 if(metrics.viewport!==width||metrics.document>width||metrics.body>width)throw new Error('Live public plans geometry failed at '+width+'px: '+JSON.stringify(metrics));
 if(verifyStaleCache&&(metrics.planCards!==0||!metrics.unavailable))throw new Error('Stale price cache was rendered instead of the designed unavailable state: '+JSON.stringify(metrics));
 await page.screenshot({path:path.join(out,file),fullPage:true});
 return {metrics,repeatedLoads,screenshot:file};
}
try{
 const versionResponse=await page.request.get(origin+'/version.json');
 if(!versionResponse.ok())throw new Error('Could not read live /version.json: HTTP '+versionResponse.status());
 const version=await versionResponse.json();
 if(expectedSha&&version.sha!==expectedSha)throw new Error('Live /version.json SHA mismatch: expected '+expectedSha+' got '+version.sha);
 const primed=await primeLivePlans();
 await installLivePlansRoute();
 const mobile=await capture(390,844,'live-home-plans-390.png');
 const desktop=await capture(1440,900,'live-home-plans-1440.png');
 if(verifyStaleCache){
  const successfulRpcResponses=network.responses.filter(response=>response.status>=200&&response.status<300);
  if(!network.failures.length||!successfulRpcResponses.length||rpcTransport.requests<6||rpcTransport.seeded!==1||!liveSeedDelivered)
   throw new Error('The live Supabase seed was not followed by failed refreshes and the real read-only response replay: '+JSON.stringify({network,rpcTransport,liveSeedStatus:liveSeed.status,liveSeedRows:liveSeed.data.length}));
  if(rpcTransport.blocked<5)throw new Error('Expected at least five blocked public-plan RPC refreshes: '+JSON.stringify(rpcTransport));
 }
 if(mutations.length)throw new Error('The public plan freshness audit attempted a production mutation: '+JSON.stringify(mutations));
 if(errors.length)throw new Error('Public plan freshness audit had runtime errors: '+JSON.stringify(errors));
 const summary={
  status:'passed',origin,expectedSha:expectedSha||null,version,mobile,desktop,pageErrors:errors,network,rpcTransport,
  liveSeed:{...primed},stalePriceCacheFixture:verifyStaleCache?{seededPrices:staleCachedPrices,behavior:'rejected; designed unavailable state shown',localStorageOnly:true}:null,
  productionWrites:0,productionDeletes:0,productionMutations:mutations
 };
 fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(summary,null,2)+'\\n');
 console.log('LIVE ADMIN-MANAGED PRICE FRESHNESS PASS '+JSON.stringify(summary));
}catch(error){
 const bodyText=await page.locator('body').innerText().catch(()=> '');
 await page.screenshot({path:path.join(out,'live-plans-failure.png'),fullPage:true}).catch(()=>{});
 fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify({status:'failed',origin,expectedSha:expectedSha||null,error:error.message,pageErrors:errors,network,rpcTransport,stalePriceCacheFixture:verifyStaleCache?{seededPrices:staleCachedPrices}:null,productionWrites:0,productionDeletes:0,productionMutations:mutations,bodyText:bodyText.slice(0,6000)},null,2)+'\\n');
 console.error('LIVE ADMIN-MANAGED PRICE FRESHNESS FAIL '+JSON.stringify({error:error.message,network,rpcTransport,mutations,bodyText:bodyText.slice(0,1200)}));
 process.exitCode=1;
}finally{
 await browser.close();
}
