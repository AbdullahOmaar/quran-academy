import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const out=path.resolve('artifacts/nusuk-reference-comparison');
fs.mkdirSync(out,{recursive:true});
const assets=[
 {source:'Jorge Rabasco',name:'jorge-hero',url:'https://images.squarespace-cdn.com/content/v1/618111a84d9e6f3e440cd85f/1c93582c-46c0-493b-a86f-af14ac7021f6/Screenshot+2026-04-29+at+15.42.09.png?format=1500w'},
 {source:'Jorge Rabasco',name:'jorge-screen-02',url:'https://images.squarespace-cdn.com/content/v1/618111a84d9e6f3e440cd85f/61846a76-116d-4c09-b204-f372ea181d14/Project_nusuk_image_+2.png?format=1500w'},
 {source:'Jorge Rabasco',name:'jorge-screen-07',url:'https://images.squarespace-cdn.com/content/v1/618111a84d9e6f3e440cd85f/5037fc52-acc9-453a-ba61-6bdd3453d3c6/Project_nusuk_image_+7.png?format=1500w'},
 {source:'Jorge Rabasco',name:'jorge-screen-03',url:'https://images.squarespace-cdn.com/content/v1/618111a84d9e6f3e440cd85f/533b0d6b-7e2a-4358-bb65-3a69c7864a81/Project_nusuk_image_+3.png?format=1500w'},
 {source:'Jorge Rabasco',name:'jorge-screen-10',url:'https://images.squarespace-cdn.com/content/v1/618111a84d9e6f3e440cd85f/72bf0f81-96e1-4c41-a72c-b109489178b6/Project_nusuk_image_+10.png?format=1500w'},
 {source:'Apple App Store — official Nusuk screenshots',name:'app-store-01-home',url:'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/8d/e3/48/8de348b7-501e-778d-1d79-79d6887431e9/Status_U003d01_U002c_RTL_U003dOff.png/600x1300bb.webp'},
 {source:'Apple App Store — official Nusuk screenshots',name:'app-store-02-services',url:'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/28/12/1e/28121e8e-dcfa-f0b1-88d9-5e04adb21682/Status_U003d02_U002c_RTL_U003dOff.png/600x1300bb.webp'},
 {source:'Apple App Store — official Nusuk screenshots',name:'app-store-03-journey',url:'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/da/ad/6f/daad6f37-fce2-2b72-ff11-e352bf39ab05/Status_U003d03_U002c_RTL_U003dOff.png/600x1300bb.webp'},
 {source:'Google Play — official Nusuk screenshots',name:'google-play-01',url:'https://play-lh.googleusercontent.com/C_7Hm_1TVZU-STWcpQvdDW7uLmGPqFBKq1JEuoui2bJRmI-bof-JG8qzTNtnWQU1G2Hu-e5BJxdR7JXNf3DD=w1052-h592-rw'},
 {source:'Google Play — official Nusuk screenshots',name:'google-play-02',url:'https://play-lh.googleusercontent.com/kmjCsOfKslutpneAxjlehWp63y_TBqz_tMMkKwMg5ZQniJJFM0hFnV9I2rJWzTfHDh0W5BcL8Os46kd4STDvLho=w1052-h592-rw'},
 {source:'Google Play — official Nusuk screenshots',name:'google-play-03',url:'https://play-lh.googleusercontent.com/_beSl-_HavI71nMikGJaYroQLu8ph3TtVu-RlplHVzwzh6HolUpfiTbQmWSBEUDNfFFTWYA_OAD-bOgDkCsB=w1052-h592-rw'},
 {source:'Michele Sabty',name:'michele-01',url:'https://framerusercontent.com/images/UKmdykgG4iwWpGd8u9RHCQXXB8Q.png?scale-down-to=1024'},
 {source:'Michele Sabty',name:'michele-02',url:'https://framerusercontent.com/images/hi2cPitCN7JRPEp03w3aIMC68J8.png?scale-down-to=1024'},
 {source:'Michele Sabty',name:'michele-03',url:'https://framerusercontent.com/images/owSMjrGlym9Sdhy1sSDyXBwWeU.png?scale-down-to=1024'},
 {source:'Michele Sabty',name:'michele-04',url:'https://framerusercontent.com/images/DUyaIu6KHxNeOogmFQiHejIn3Nw.png?scale-down-to=1024'},
 {source:'Michele Sabty',name:'michele-05',url:'https://framerusercontent.com/images/q18BnVpp90k7yPHDJAaHk6f33Ls.png?scale-down-to=1024'},
 {source:'Michele Sabty',name:'michele-06',url:'https://framerusercontent.com/images/SVE6OxZaMgsSfbg0RRwqc05w.png?scale-down-to=1024'}
];
const captured=[];
for(const asset of assets){
 const response=await fetch(asset.url,{headers:{'user-agent':'Mozilla/5.0 Wird-Nusuk-Reference-QA'}});
 if(!response.ok)throw new Error(asset.name+' reference image download failed: HTTP '+response.status);
 const bytes=Buffer.from(await response.arrayBuffer());
 if(bytes.length<1000)throw new Error(asset.name+' reference image is unexpectedly small: '+bytes.length);
 const type=response.headers.get('content-type')||'image/png';
 const ext=type.includes('webp')?'webp':type.includes('jpeg')||type.includes('jpg')?'jpg':'png';
 const file=asset.name+'.'+ext;
 fs.writeFileSync(path.join(out,file),bytes);
 captured.push({...asset,file,bytes:bytes.length,type,data:'data:'+type+';base64,'+bytes.toString('base64')});
}
const cards=captured.map((asset,index)=>'<article><header><b>'+asset.source+'</b><span>'+asset.name+'</span></header><img src="'+asset.data+'" alt="'+asset.name+'"><footer>'+asset.bytes.toLocaleString()+' bytes · '+asset.type+'</footer></article>').join('');
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1});
 await page.setContent('<!doctype html><html><head><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;padding:24px;background:#f2eee5;color:#20231f;font:14px Arial,sans-serif}.intro{margin:0 0 18px}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}article{min-width:0;padding:12px;background:#fff;border:1px solid #ded8cc;border-radius:12px;display:flex;flex-direction:column;gap:8px}header{display:flex;justify-content:space-between;gap:8px;align-items:center}header span,footer{color:#5b625b;font-size:11px}img{display:block;width:100%;height:440px;object-fit:contain;background:#f7f5f0;border-radius:8px}</style></head><body><h1 class="intro">Nusuk source assets — official stores, Jorge Rabasco & Michele Sabty</h1><p class="intro">Official App Store and Google Play screenshots plus original case-study assets, captured unchanged for visual review. The portfolio page chrome is excluded from palette inspection; store screenshots are the shipped-product reference.</p><main class="grid">'+cards+'</main></body></html>',{waitUntil:'load'});
 await page.waitForFunction(()=>[...document.images].every(image=>image.complete&&image.naturalWidth>0),null,{timeout:60000});
 await page.screenshot({path:path.join(out,'nusuk-reference-contact-sheet-1440.png'),fullPage:true});
 const caseStudy=captured.find(asset=>asset.name==='michele-05');
 if(!caseStudy)throw new Error('Michele Sabty final Nusuk screen reference is missing.');
 const referenceScreens=[];
 for(const [theme,rect] of Object.entries({light:{x:130,y:126,width:151,height:327},dark:{x:752,y:126,width:151,height:327}})){
  const data=await page.evaluate(async({src,rect})=>{
   const image=new Image();image.src=src;await image.decode();
   const canvas=document.createElement('canvas');canvas.width=390;canvas.height=844;
   const context=canvas.getContext('2d');if(!context)throw new Error('Canvas is unavailable for the Nusuk reference crop.');
   context.drawImage(image,rect.x,rect.y,rect.width,rect.height,0,0,390,844);
   return canvas.toDataURL('image/png');
  },{src:caseStudy.data,rect});
  const file='nusuk-reference-'+theme+'-390.png';
  fs.writeFileSync(path.join(out,file),Buffer.from(data.split(',')[1],'base64'));
  referenceScreens.push({theme,file,source:'Michele Sabty case-study final/original phone screen',sourceAsset:caseStudy.name,crop:rect,viewport:{width:390,height:844}});
 }

 const summary={status:'passed',sources:['https://apps.apple.com/us/app/nusuk-%D9%86%D8%B3%D9%83/id6469515422','https://play.google.com/store/apps/details?id=com.moh.nusukapp','https://www.jorgerabasco.es/work/nusuk','https://www.michelesabty.com/work-nusuk'],captured:captured.map(({source,name,url,file,bytes,type})=>({source,name,url,file,bytes,type})),contactSheet:'nusuk-reference-contact-sheet-1440.png',referenceScreens};
 fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(summary,null,2)+'\n');
 console.log('NUSUK SOURCE ASSETS CAPTURED '+JSON.stringify(summary));
}catch(error){
 fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify({status:'failed',error:String(error?.stack||error),captured:captured.map(({name,file,bytes})=>({name,file,bytes}))},null,2)+'\n');
 throw error;
}finally{await browser.close()}
