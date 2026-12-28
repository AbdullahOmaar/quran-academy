import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const origin=process.env.PWA_TEST_BASE_URL||'http://127.0.0.1:4173';
const out=path.resolve('artifacts/pwa-offline-390');fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true});
try{
 const swSource=fs.readFileSync(new URL('../public/sw.js',import.meta.url),'utf8');
 const mainSource=fs.readFileSync(new URL('../src/main.tsx',import.meta.url),'utf8');
 assert.ok(swSource.includes("searchParams.get('release')"),'the cache namespace must be derived from the exact service-worker release URL');
 assert.ok(swSource.includes("CACHE_PREFIX='wird-shell-'+RELEASE"),'each deployed build must receive an isolated shell/assets cache namespace');
 assert.ok(swSource.includes("key.startsWith('wird-')"),'service-worker activation must remove all prior Wird release caches');
 assert.ok(mainSource.includes('meta[name="wird-build-commit"]'),'the app must read the build SHA injected into index.html');
 assert.ok(mainSource.includes("register(`/sw.js?release=${encodeURIComponent(release)}`"),'the service worker URL must change with the exact build SHA');
 assert.ok(mainSource.includes("updateViaCache:'none'"),'service-worker script updates must bypass the browser HTTP cache');

 // Simulate the failure mode reported by visitors: the HTML loads but the app JavaScript does not.
 const brokenContext=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
 const brokenPage=await brokenContext.newPage();
 await brokenPage.route('**/assets/*.js',route=>route.abort());
 await brokenPage.goto(origin,{waitUntil:'domcontentloaded'});
 await brokenPage.getByRole('heading',{name:'تعذّر تحميل وِرد أكاديمي'}).waitFor({timeout:18000});
 const recoveryText=await brokenPage.locator('#root').innerText();
 assert.match(recoveryText,/امسح النسخة المحفوظة وحاول مرة أخرى/);
 await brokenPage.screenshot({path:path.join(out,'boot-recovery-390.png'),fullPage:true});
 await brokenContext.close();

 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'});
 const page=await context.newPage();
 await page.goto(origin,{waitUntil:'networkidle'});
 const release=await page.locator('meta[name="wird-build-commit"]').getAttribute('content');
 assert.match(release,/^[a-f0-9]{7,40}$/i,'the build must expose its exact commit SHA');
 const shellCache='wird-shell-'+release+'-shell';
 const assetCache='wird-shell-'+release+'-assets';
 const manifestHref=await page.locator('link[rel="manifest"]').getAttribute('href');assert.equal(manifestHref,'/manifest.webmanifest');
 const manifest=await page.evaluate(async href=>await (await fetch(href)).json(),manifestHref);assert.equal(manifest.display,'standalone');assert.ok(manifest.icons.some(icon=>icon.src==='/pwa-icon.svg'));
 const icon=await page.request.get(origin+'/pwa-icon.svg');assert.equal(icon.status(),200);
 await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller),null,{timeout:10000});
 await page.waitForFunction(name=>caches.keys().then(keys=>keys.includes(name)),shellCache,{timeout:10000});
 await page.evaluate(async(names)=>{await (await caches.open(names[0])).put('/previous-shell-marker',new Response('old shell'));await (await caches.open(names[1])).put('/previous-assets-marker',new Response('old assets'))},['wird-shell-previous-release-shell','wird-shell-previous-release-assets']);

 // Register a different exact release to exercise the real activate/cleanup path, then restore this build's release.
 const nextRelease=release==='b'.repeat(40)?'a'.repeat(40):'b'.repeat(40);
 const waitForRelease=async(next)=>page.evaluate(async(release)=>{
  const registration=await navigator.serviceWorker.register('/sw.js?release='+release,{scope:'/',updateViaCache:'none'});
  await new Promise((resolve,reject)=>{
   let timer;
   const cleanup=()=>{if(timer)clearTimeout(timer);registration.removeEventListener('updatefound',watch);navigator.serviceWorker.removeEventListener('controllerchange',check)};
   const check=()=>{if(registration.active?.scriptURL.includes(release)&&navigator.serviceWorker.controller?.scriptURL.includes(release)){cleanup();resolve()}};
   const watch=()=>registration.installing?.addEventListener('statechange',check);
   timer=setTimeout(()=>{cleanup();reject(new Error('service worker release did not activate: '+release))},15000);
   registration.addEventListener('updatefound',watch);
   watch();
   navigator.serviceWorker.addEventListener('controllerchange',check);
   check();
  });
 },next);
 await waitForRelease(nextRelease);
 const upgradedKeys=await page.evaluate(()=>caches.keys());
 assert.ok(!upgradedKeys.includes('wird-shell-previous-release-shell')&&!upgradedKeys.includes('wird-shell-previous-release-assets'),'new release activation must delete previous shell and asset caches');
 await waitForRelease(release);
 await page.waitForFunction(value=>navigator.serviceWorker.controller?.scriptURL.includes(value),release,{timeout:15000});
 const cacheState=await page.evaluate(async(name)=>({keys:await caches.keys(),urls:(await caches.open(name)).keys().then(requests=>requests.map(request=>request.url))}),shellCache);
 assert.ok(cacheState.keys.includes(shellCache),'the exact current release shell cache must be active');
 assert.ok(cacheState.urls.some(url=>url.endsWith('/index.html')));
 assert.ok(!cacheState.keys.some(key=>key.startsWith('wird-shell-')&&key!==shellCache&&key!==assetCache),'no prior release cache may survive activation');
 const cached=await page.evaluate(async()=>{const result=[];for(const key of await caches.keys()){const cache=await caches.open(key);for(const request of await cache.keys())result.push(request.url)}return result});
 assert.ok(cached.every(url=>!['/auth/','/rest/','/storage/','/functions/','/realtime/','/graphql/'].some(prefix=>new URL(url).pathname.includes(prefix))));
 await page.screenshot({path:path.join(out,'online-390.png'),fullPage:true});
 await context.setOffline(true);
 await page.evaluate(async(name)=>{const cache=await caches.open(name);await cache.delete('/index.html')},shellCache);
 const offline=await context.newPage();
 await offline.goto(origin+'/offline-check',{waitUntil:'domcontentloaded'});
 await offline.getByRole('heading',{name:'أنت غير متصل بالإنترنت'}).waitFor({timeout:10000});
 await offline.screenshot({path:path.join(out,'offline-390.png'),fullPage:true});
 await offline.locator('#retry').waitFor({state:'visible'});
 await context.close();
 const recoveredContext=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'});
 const recovered=await recoveredContext.newPage();
 await recovered.goto(origin+'/',{waitUntil:'domcontentloaded'});
 await recovered.waitForFunction(()=>document.title.includes('وِرد أكاديمي')&&document.querySelector('#root')&&document.querySelector('#root').childElementCount>0,{timeout:15000});
 await recovered.screenshot({path:path.join(out,'restored-390.png'),fullPage:true});
 console.log('PASS: exact-release PWA cache rollover, blank-boot recovery, manifest/icon, cache privacy, offline fallback and online recovery at 390px.');
 await recoveredContext.close();
}finally{await browser.close()}
