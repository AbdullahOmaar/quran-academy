import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

const out=path.resolve('artifacts/nusuk-reference-comparison');
fs.mkdirSync(out,{recursive:true});
const assets=[
 {sourceStore:'Apple App Store',name:'app-store-01-home',url:'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/8d/e3/48/8de348b7-501e-778d-1d79-79d6887431e9/Status_U003d01_U002c_RTL_U003dOff.png/600x1300bb.webp'},
 {sourceStore:'Apple App Store',name:'app-store-02-services',url:'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/28/12/1e/28121e8e-dcfa-f0b1-88d9-5e04adb21682/Status_U003d02_U002c_RTL_U003dOff.png/600x1300bb.webp'},
 {sourceStore:'Apple App Store',name:'app-store-03-journey',url:'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/da/ad/6f/daad6f37-fce2-2b72-ff11-e352bf39ab05/Status_U003d03_U002c_RTL_U003dOff.png/600x1300bb.webp'},
 {sourceStore:'Google Play',name:'google-play-01',url:'https://play-lh.googleusercontent.com/C_7Hm_1TVZU-STWcpQvdDW7uLmGPqFBKq1JEuoui2bJRmI-bof-JG8qzTNtnWQU1G2Hu-e5BJxdR7JXNf3DD=w1052-h592-rw'},
 {sourceStore:'Google Play',name:'google-play-02',url:'https://play-lh.googleusercontent.com/kmjCsOfKslutpneAxjlehWp63y_TBqz_tMMkKwMg5ZQniJJFM0hFnV9I2rJWzTfHDh0W5BcL8Os46kd4STDvLho=w1052-h592-rw'},
 {sourceStore:'Google Play',name:'google-play-03',url:'https://play-lh.googleusercontent.com/_beSl-_HavI71nMikGJaYroQLu8ph3TtVu-RlplHVzwzh6HolUpfiTbQmWSBEUDNfFFTWYA_OAD-bOgDkCsB=w1052-h592-rw'}
];
const captured=[];
const browser=await chromium.launch({headless:true});
try{
 for(const asset of assets){
  const response=await fetch(asset.url,{headers:{'user-agent':'Mozilla/5.0 Wird-Nusuk-Official-Store-QA'}});
  if(!response.ok)throw new Error(asset.name+' official store asset download failed: HTTP '+response.status);
  const bytes=Buffer.from(await response.arrayBuffer());
  if(bytes.length<1000)throw new Error(asset.name+' official asset is unexpectedly small: '+bytes.length);
  const type=response.headers.get('content-type')||'image/webp';
  const ext=type.includes('webp')?'webp':type.includes('jpeg')||type.includes('jpg')?'jpg':'png';
  const file=asset.name+'.'+ext;
  const filepath=path.join(out,file);
  fs.writeFileSync(filepath,bytes);
  const page=await browser.newPage();
  await page.setContent('<img id="asset" src="data:'+type+';base64,'+bytes.toString('base64')+'">');
  const dimensions=await page.locator('#asset').evaluate(async image=>{await image.decode();return {width:image.naturalWidth,height:image.naturalHeight}});
  await page.close();
  captured.push({...asset,file,bytes:bytes.length,type,sha256:createHash('sha256').update(bytes).digest('hex'),dimensions});
 }
 const cards=captured.map(asset=>{
  const bytes=fs.readFileSync(path.join(out,asset.file));
  const data='data:'+asset.type+';base64,'+bytes.toString('base64');
  return '<article><header><b>'+asset.sourceStore+'</b><span>'+asset.name+'</span></header><img src="'+data+'" alt="'+asset.name+'"><footer>'+asset.dimensions.width+'×'+asset.dimensions.height+' · '+asset.bytes.toLocaleString()+' bytes</footer></article>';
 }).join('');
 const contact=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1});
 await contact.setContent('<!doctype html><html><head><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;padding:24px;background:#f2eee5;color:#20231f;font:14px Arial,sans-serif}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}article{min-width:0;padding:12px;background:#fff;border:1px solid #ded8cc;border-radius:12px;display:flex;flex-direction:column;gap:8px}header{display:flex;justify-content:space-between;gap:8px}header span,footer{color:#5b625b;font-size:11px}img{display:block;width:100%;height:440px;object-fit:contain;background:#f7f5f0;border-radius:8px}</style></head><body><h1>Official Nusuk App Store and Google Play assets</h1><p>Unchanged store listing assets; promotional layouts may include device frames.</p><main class="grid">'+cards+'</main></body></html>',{waitUntil:'load'});
 await contact.waitForFunction(()=>[...document.images].every(image=>image.complete&&image.naturalWidth>0),null,{timeout:60000});
 const contactSheet='nusuk-reference-contact-sheet-1440.png';
 await contact.screenshot({path:path.join(out,contactSheet),fullPage:true});
 await contact.close();
 const summary={status:'passed',sourcePolicy:'official_app_store_and_google_play_assets_only',contactSheet,sources:['https://apps.apple.com/us/app/nusuk-%D9%86%D8%B3%D9%83/id6469515422','https://play.google.com/store/apps/details?id=com.moh.nusukapp'],captured};
 fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(summary,null,2)+'\n');
 console.log('NUSUK OFFICIAL STORE ASSETS CAPTURED '+JSON.stringify({count:captured.length,assets:captured.map(({name,file,sourceStore,sha256,dimensions})=>({name,file,sourceStore,sha256,dimensions}))}));
}catch(error){
 fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify({status:'failed',sourcePolicy:'official_app_store_and_google_play_assets_only',error:String(error?.stack||error),captured},null,2)+'\n');
 throw error;
}finally{await browser.close()}
