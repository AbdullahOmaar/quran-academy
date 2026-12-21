import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const origin=process.env.PWA_TEST_BASE_URL||'http://127.0.0.1:4173';
const out=path.resolve('artifacts/pwa-offline-390');fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true});
try{
 const swSource=fs.readFileSync(new URL('../public/sw.js',import.meta.url),'utf8');
 assert.match(swSource,/wird-shell-v2/,'A new PWA release must invalidate the previous shell and asset caches.');
 assert.match(swSource,/key\.startsWith\('wird-'\)/,'Service worker activation must remove old Wird caches.');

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
 const manifestHref=await page.locator('link[rel="manifest"]').getAttribute('href');assert.equal(manifestHref,'/manifest.webmanifest');
 const manifest=await page.evaluate(async href=>await (await fetch(href)).json(),manifestHref);assert.equal(manifest.display,'standalone');assert.ok(manifest.icons.some(icon=>icon.src==='/pwa-icon.svg'));
 const icon=await page.request.get(origin+'/pwa-icon.svg');assert.equal(icon.status(),200);
 await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller),{timeout:10000});
 await page.waitForFunction(async()=>{const keys=await caches.keys();return keys.includes('wird-shell-v2-shell')},{timeout:10000});
 const cacheState=await page.evaluate(async()=>({keys:await caches.keys(),urls:(await caches.open('wird-shell-v2-shell')).keys().then(requests=>requests.map(request=>request.url))}));
 assert.ok(cacheState.keys.includes('wird-shell-v2-shell'));
 assert.ok(!cacheState.keys.includes('wird-shell-v1-shell')&&!cacheState.keys.includes('wird-shell-v1-assets'),'Old PWA caches must be removed after the v2 worker activates.');
 const cached=await page.evaluate(async()=>{const result=[];for(const key of await caches.keys()){const cache=await caches.open(key);for(const request of await cache.keys())result.push(request.url)}return result});
 assert.ok(cached.some(url=>url.endsWith('/index.html')));
 assert.ok(cached.every(url=>!/(\/auth\/|\/rest\/|\/storage\/|\/functions\/|\/realtime\/)/.test(url)));
 await page.screenshot({path:path.join(out,'online-390.png'),fullPage:true});
 await context.setOffline(true);
 await page.evaluate(async()=>{const cache=await caches.open('wird-shell-v2-shell');await cache.delete('/index.html')});
 const offline=await context.newPage();
 await offline.goto(origin+'/offline-check',{waitUntil:'domcontentloaded'});
 await offline.getByRole('heading',{name:'أنت غير متصل بالإنترنت'}).waitFor({timeout:10000});
 await offline.screenshot({path:path.join(out,'offline-390.png'),fullPage:true});
 await offline.locator('#retry').waitFor({state:'visible'});
 // End the offline browser context completely before asserting recovery. This avoids carrying
 // Chromium's emulated offline state or an in-flight service-worker navigation into the check.
 await context.close();
 const recoveredContext=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'});
 const recovered=await recoveredContext.newPage();
 await recovered.goto(origin+'/',{waitUntil:'domcontentloaded'});
 await recovered.waitForFunction(()=>document.title.includes('وِرد أكاديمي')&&document.querySelector('#root')&&document.querySelector('#root').childElementCount>0,{timeout:15000});
 await recovered.screenshot({path:path.join(out,'restored-390.png'),fullPage:true});
 console.log('PASS: PWA v2 cache invalidation, blank-boot recovery, manifest/icon, cache privacy, offline fallback and online recovery at 390px.');
 await recoveredContext.close();
}finally{await browser.close()}
