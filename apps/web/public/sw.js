const requestedRelease=new URL(self.location.href).searchParams.get('release')||'local';
const RELEASE=/^[a-f0-9]{7,40}$/i.test(requestedRelease)?requestedRelease:'local';
const CACHE_PREFIX='wird-shell-'+RELEASE;
const SHELL_CACHE=CACHE_PREFIX+'-shell';
const ASSET_CACHE=CACHE_PREFIX+'-assets';
const SHELL=['/','/index.html','/offline.html','/manifest.webmanifest','/pwa-icon.svg'];
const PRIVATE_PATHS=['/auth/','/rest/','/storage/','/functions/','/realtime/','/graphql/'];
self.addEventListener('install',event=>{event.waitUntil((async()=>{const cache=await caches.open(SHELL_CACHE);await cache.addAll(SHELL);await self.skipWaiting()})())});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('wird-')&&![SHELL_CACHE,ASSET_CACHE].includes(key))await caches.delete(key);await self.clients.claim()})())});
self.addEventListener('fetch',event=>{
 const request=event.request;if(request.method!=='GET')return;
 const url=new URL(request.url);if(url.origin!==self.location.origin)return;
 if(PRIVATE_PATHS.some(prefix=>url.pathname.startsWith(prefix)))return;
 if(request.mode==='navigate'){
  event.respondWith((async()=>{try{const response=await fetch(request);if(response.ok){const cache=await caches.open(SHELL_CACHE);await cache.put('/index.html',response.clone())}return response}catch{return (await caches.match('/index.html'))||(await caches.match('/offline.html'))}})());return;
 }
 if((url.pathname.startsWith('/assets/')&&/\.(?:js|css|woff2?|png|jpe?g|webp|avif|svg)$/.test(url.pathname))||SHELL.includes(url.pathname)){
  event.respondWith((async()=>{const cache=await caches.open(ASSET_CACHE);const cached=await cache.match(request);if(cached)return cached;try{const response=await fetch(request);if(response.ok&&response.type==='basic')await cache.put(request,response.clone());return response}catch{return cached||Response.error()}})())
 }
});
