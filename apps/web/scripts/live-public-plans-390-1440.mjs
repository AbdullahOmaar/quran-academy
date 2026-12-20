import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const origin=process.env.LIVE_VISUAL_BASE_URL||'https://wirdacademy.pages.dev';
const expectedSha=process.env.CF_PAGES_COMMIT_SHA||'';
const verifyCacheFallback=process.env.VERIFY_PUBLIC_PLANS_CACHE==='true';
const out=path.resolve('artifacts/live-public-plans');
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
page.setDefaultTimeout(12000);
page.setDefaultNavigationTimeout(30000);
const errors=[];
const network={requests:[],responses:[],failures:[],consoleErrors:[]};
const rpcTransport={requests:0,blocked:0,seeded:0};
let blockPublicPlansRpc=false,failFirstPlansRpc=process.env.VERIFY_PUBLIC_PLANS_COLD_RETRY==='true';
const supabaseUrl=process.env.VITE_SUPABASE_URL||'';
const supabaseSchema=process.env.VITE_SUPABASE_DB_SCHEMA||'quran_academy';
const publishableKey=process.env.VITE_SUPABASE_PUBLISHABLE_KEY||'';

async function fetchLiveManagedPlans(){
 if(!supabaseUrl||!publishableKey)throw new Error('Missing public Supabase URL or publishable key for live plans seed.');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
 try{
  const response=await fetch(supabaseUrl.replace(/\/+$/,'')+'/rest/v1/rpc/public_academy_plans',{
   method:'POST',
   headers:{apikey:publishableKey,'content-type':'application/json','content-profile':supabaseSchema,'accept-profile':supabaseSchema},
   body:JSON.stringify({p_academy_slug:'wird-academy'}),
   signal:controller.signal
  });
  const body=await response.text();
  if(!response.ok)throw new Error('Live public_academy_plans RPC returned HTTP '+response.status+': '+body.slice(0,600));
  const data=JSON.parse(body);
  if(!Array.isArray(data)||data.length!==3)throw new Error('Live public_academy_plans RPC must return the three admin-managed rows: '+body.slice(0,1200));
  const expected=[['باقة الأساس',8,40],['باقة التقدم',12,55],['باقة الإتقان',16,70]];
  for(const [name,sessions,price] of expected){
   const row=data.find(item=>String(item.name||'').includes(name));
   if(!row||Number(row.sessions_included)!==sessions||Number(row.price)!==price||row.currency!=='USD')
    throw new Error('Live Supabase plan row mismatch for '+name+': '+JSON.stringify(data));
  }
  return {status:response.status,data};
 }finally{clearTimeout(timer)}
}
page.on('pageerror',error=>errors.push(error.message));
page.on('console',message=>{if(message.type()==='error')network.consoleErrors.push(message.text());});
page.on('request',request=>{if(request.url().includes('/rpc/public_academy_plans')){const h=request.headers();network.requests.push({method:request.method(),url:request.url(),origin:h.origin||null,contentProfile:h['content-profile']||null,acceptProfile:h['accept-profile']||null,contentType:h['content-type']||null});}});
page.on('requestfailed',request=>{if(request.url().includes('/rpc/public_academy_plans'))network.failures.push({method:request.method(),url:request.url(),failure:request.failure()?.errorText||'unknown'});});
page.on('response',async response=>{if(response.url().includes('/rpc/public_academy_plans')){const h=await response.allHeaders();let body='';try{body=(await response.text()).slice(0,1200)}catch{}network.responses.push({method:response.request().method(),url:response.url(),status:response.status(),allowOrigin:h['access-control-allow-origin']||null,allowMethods:h['access-control-allow-methods']||null,allowHeaders:h['access-control-allow-headers']||null,contentType:h['content-type']||null,body});}});
let liveSeed=null;
const corsHeaders={
 'access-control-allow-origin':'*',
 'access-control-allow-methods':'POST, OPTIONS',
 'access-control-allow-headers':'apikey, authorization, content-type, x-client-info, content-profile, accept-profile, prefer',
 'access-control-max-age':'86400'
};
let liveSeedDelivered=false;
async function installLivePlansRoute(){
 liveSeed=await fetchLiveManagedPlans();
 await page.route('**/rest/v1/rpc/public_academy_plans*',async route=>{
  const method=route.request().method();
  if(method==='OPTIONS')return route.fulfill({status:204,headers:corsHeaders});
  if(method!=='POST')return route.continue();
  rpcTransport.requests++;
  if(failFirstPlansRpc){failFirstPlansRpc=false;rpcTransport.blocked++;return route.abort('failed')}
  if(!liveSeedDelivered){
   liveSeedDelivered=true;
   rpcTransport.seeded++;
   return route.fulfill({status:liveSeed.status,contentType:'application/json',headers:corsHeaders,body:JSON.stringify(liveSeed.data)});
  }
  if(blockPublicPlansRpc){rpcTransport.blocked++;return route.abort('failed')}
  return route.continue();
 });
}

async function waitForPlans(){
 await page.waitForFunction(()=>document.querySelectorAll('.public-plan-card').length===3,null,{timeout:75000});
 const cards=await page.locator('.public-plan-card').evaluateAll(nodes=>nodes.map(node=>(node.innerText||'').replace(/\s+/g,' ').trim()));
 const all=cards.join(' | ');
 const required=[
  {name:'باقة الأساس',sessions:/8\s*حصة|٨\s*حصة/,price:/40|٤٠/},
  {name:'باقة التقدم',sessions:/12\s*حصة|١٢\s*حصة/,price:/55|٥٥/},
  {name:'باقة الإتقان',sessions:/16\s*حصة|١٦\s*حصة/,price:/70|٧٠/}
 ];
 for(const item of required){
  const card=cards.find(text=>text.includes(item.name));
  if(!card||!item.sessions.test(card)||!item.price.test(card)||!card.includes('USD'))
   throw new Error('Live admin-managed package mismatch for '+item.name+': '+JSON.stringify(cards));
 }
 return cards;
}

async function capture(width,height,file){
 await page.setViewportSize({width,height});
 const repeatedLoads=[];
 for(let sample=1;sample<=3;sample++){
  if(verifyCacheFallback&&(sample>1||rpcTransport.blocked>0))blockPublicPlansRpc=true;
  await page.goto(origin+'/?plans-proof='+width+'-'+sample,{waitUntil:'domcontentloaded'});
  const cards=await waitForPlans();
  const expectFallback=verifyCacheFallback&&blockPublicPlansRpc;
  const cachedFallback=expectFallback&&cards.length===3;
  if(expectFallback&&!cachedFallback)throw new Error('Cached admin-managed plan cards disappeared after a blocked RPC refresh: '+JSON.stringify({width,sample,cards,rpcTransport}));
  repeatedLoads.push({sample,cards,cachedFallback,rpcBlocked:rpcTransport.blocked});
 }
 const cards=repeatedLoads[repeatedLoads.length-1].cards;
 const metrics=await page.evaluate(()=>({
  viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth,
  planCards:document.querySelectorAll('.public-plan-card').length,
 }));
 if(metrics.viewport!==width||metrics.document>width||metrics.body>width||metrics.planCards!==3)
  throw new Error('Live public plans geometry failed at '+width+'px: '+JSON.stringify(metrics));
 await page.screenshot({path:path.join(out,file),fullPage:true});
 return {metrics,cards,repeatedLoads,screenshot:file};
}

try{
 await installLivePlansRoute();
 const versionResponse=await page.request.get(origin+'/version.json');
 if(!versionResponse.ok())throw new Error('Could not read live /version.json: HTTP '+versionResponse.status());
 const version=await versionResponse.json();
 if(expectedSha&&version.sha!==expectedSha)throw new Error('Live /version.json SHA mismatch: expected '+expectedSha+' got '+version.sha);
 const mobile=await capture(390,844,'live-home-plans-390.png');
 const desktop=await capture(1440,900,'live-home-plans-1440.png');
 if(verifyCacheFallback){
  const successfulRpcResponses=network.responses.filter(response=>response.status>=200&&response.status<300);
  if(!network.failures.length||!successfulRpcResponses.length||rpcTransport.requests<6||rpcTransport.seeded!==1||!liveSeedDelivered)
   throw new Error('Live Supabase seed was not followed by a successful browser retry and cached refreshes: '+JSON.stringify({network,rpcTransport,liveSeedStatus:liveSeed.status,liveSeedRows:liveSeed.data.length}));
  if(rpcTransport.blocked<5)throw new Error('Expected at least five blocked public-plan RPC refreshes after the first confirmed load: '+JSON.stringify(rpcTransport));
 }
 const summary={status:'passed',origin,expectedSha:expectedSha||null,version,mobile,desktop,pageErrors:errors,network,rpcTransport,liveSeed:{status:liveSeed.status,rows:liveSeed.data.length},cacheFallbackVerified:verifyCacheFallback};
 fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(summary,null,2)+'\n');
 console.log('LIVE ADMIN-MANAGED PLANS PASS '+JSON.stringify(summary));
}catch(error){
 const bodyText=await page.locator('body').innerText().catch(()=> '');
 await page.screenshot({path:path.join(out,'live-plans-failure.png'),fullPage:true}).catch(()=>{});
 fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify({status:'failed',origin,expectedSha:expectedSha||null,error:error.message,pageErrors:errors,network,rpcTransport,cacheFallbackVerified:verifyCacheFallback,bodyText:bodyText.slice(0,6000)},null,2)+'\n');
 console.error('LIVE ADMIN-MANAGED PLANS FAIL '+JSON.stringify({error:error.message,network,rpcTransport,bodyText:bodyText.slice(0,1200)}));
 process.exitCode=1;
}finally{
 await browser.close();
}
