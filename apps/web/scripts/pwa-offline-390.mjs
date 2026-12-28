import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const origin=process.env.PWA_TEST_BASE_URL||'http://127.0.0.1:4173';
const out=path.resolve('artifacts/pwa-offline-390');fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true});
let generatedWorkerPath=null;
try{
 const swSource=fs.readFileSync(new URL('../public/sw.js',import.meta.url),'utf8');
 const mainSource=fs.readFileSync(new URL('../src/main.tsx',import.meta.url),'utf8');
 const viteSource=fs.readFileSync(new URL('../vite.config.ts',import.meta.url),'utf8');
 assert.ok(swSource.includes("const BUILD_RELEASE='__WIRD_RELEASE__'"),'the public service worker must carry a build-time release placeholder');
 assert.ok(swSource.includes("CACHE_PREFIX='wird-shell-'+RELEASE"),'each deployed build must receive an isolated shell/assets cache namespace');
 assert.ok(swSource.includes("key.startsWith('wird-'")&&swSource.includes("self.clients.claim()"),'activation must remove prior Wird release caches before claiming clients');
 assert.ok(mainSource.includes("register('/sw.js'")&&mainSource.includes("updateViaCache:'none'"),'the app must revalidate the service worker script without HTTP cache');
 assert.ok(viteSource.includes('writeBundle(outputOptions)')&&viteSource.includes('worker.replace(placeholder'), 'Vite must inject the exact source commit into the service worker bytes');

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
 const builtWorkerPath=path.resolve('dist/sw.js');
 const builtWorker=fs.readFileSync(builtWorkerPath,'utf8');
 const currentReleaseLine='const BUILD_RELEASE='+JSON.stringify(release)+';';
 assert.ok(builtWorker.includes(currentReleaseLine),'the built service worker bytes must contain the exact same release SHA as index.html');
 const manifestHref=await page.locator('link[rel="manifest"]').getAttribute('href');assert.equal(manifestHref,'/manifest.webmanifest');
 const manifest=await page.evaluate(async href=>await (await fetch(href)).json(),manifestHref);assert.equal(manifest.display,'standalone');assert.ok(manifest.icons.some(icon=>icon.src==='/pwa-icon.svg'));
 const icon=await page.request.get(origin+'/pwa-icon.svg');assert.equal(icon.status(),200);
 await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller),null,{timeout:10000});
 await page.waitForFunction(name=>caches.keys().then(keys=>keys.includes(name)),shellCache,{timeout:10000});
 await page.evaluate(async(names)=>{await (await caches.open(names[0])).put('/previous-shell-marker',new Response('old shell'));await (await caches.open(names[1])).put('/previous-assets-marker',new Response('old assets'))},['wird-shell-previous-release-shell','wird-shell-previous-release-assets']);

 // Simulate a real service-worker upgrade with different script bytes, not a query-only URL change.
 const nextRelease=release==='b'.repeat(40)?'a'.repeat(40):'b'.repeat(40);
 const nextWorkerPath=path.resolve('dist/sw-next.js');generatedWorkerPath=nextWorkerPath;
 const nextWorkerSource=builtWorker.replace(currentReleaseLine,'const BUILD_RELEASE='+JSON.stringify(nextRelease)+';');
 assert.notEqual(nextWorkerSource,builtWorker,'the simulated next release must change service-worker script bytes');
 fs.writeFileSync(nextWorkerPath,nextWorkerSource);
 const waitForScript=async(scriptPath)=>page.evaluate(async(path)=>{
  const registration=await navigator.serviceWorker.register(path,{scope:'/',updateViaCache:'none'});
  await new Promise((resolve,reject)=>{
   let timer;
   const cleanup=()=>{if(timer)clearTimeout(timer);registration.removeEventListener('updatefound',watch);navigator.serviceWorker.removeEventListener('controllerchange',check)};
   const check=()=>{if(registration.active?.state==='activated'&&registration.active?.scriptURL.endsWith(path)&&navigator.serviceWorker.controller?.scriptURL.endsWith(path)){cleanup();resolve()}};
   const watch=()=>registration.installing?.addEventListener('statechange',check);
   timer=setTimeout(()=>{cleanup();reject(new Error('service worker script did not activate: '+path))},15000);
   registration.addEventListener('updatefound',watch);watch();
   navigator.serviceWorker.addEventListener('controllerchange',check);check();
  });
 },scriptPath);
 await waitForScript('/sw-next.js');
 await page.waitForFunction(async()=>{const keys=await caches.keys();return !keys.includes('wird-shell-previous-release-shell')&&!keys.includes('wird-shell-previous-release-assets')},null,{timeout:10000});
 const upgradedKeys=await page.evaluate(()=>caches.keys());
 assert.ok(!upgradedKeys.includes('wird-shell-previous-release-shell')&&!upgradedKeys.includes('wird-shell-previous-release-assets'),'new release activation must delete previous shell and asset caches: '+JSON.stringify(upgradedKeys));
 await waitForScript('/sw.js');
 await page.waitForFunction(()=>navigator.serviceWorker.controller?.scriptURL.endsWith('/sw.js'),null,{timeout:15000});
 fs.rmSync(nextWorkerPath,{force:true});generatedWorkerPath=null;
 const cacheState=await page.evaluate(async(name)=>({keys:await caches.keys(),urls:await (await caches.open(name)).keys().then(requests=>requests.map(request=>request.url))}),shellCache);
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
}finally{if(generatedWorkerPath)fs.rmSync(generatedWorkerPath,{force:true});await browser.close()}
