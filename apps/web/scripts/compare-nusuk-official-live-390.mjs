import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const root=path.resolve('artifacts');
const referenceDir=path.join(root,'nusuk-reference-comparison');
const liveDir=path.join(root,'nusuk-theme-matrix');
const out=path.join(root,'nusuk-official-live-comparison');
fs.mkdirSync(out,{recursive:true});

const roles=['student','teacher'];
const themes=['light','dark'];
const comparisons=[];
const browser=await chromium.launch({headless:true});
try{
 for(const role of roles){
  for(const theme of themes){
   const reference=path.join(referenceDir,'nusuk-reference-'+theme+'-390.png');
   const previewCandidate=path.join(liveDir,'candidate-'+role+'-'+theme+'-390-00-viewport.png');
   const deployedLive=path.join(liveDir,'baseline-'+role+'-'+theme+'-390-00-viewport.png');
   const isPrPreview=Boolean(process.env.GITHUB_EVENT_NAME==='pull_request'||(process.env.VISUAL_BASE_URL||'').includes('127.0.0.1'));
   const candidate=isPrPreview?previewCandidate:deployedLive;
   for(const file of [reference,candidate]){
    if(!fs.existsSync(file))throw new Error('Required '+(file===candidate?(isPrPreview?'PR candidate':'deployed live'):'official Nusuk reference')+' visual evidence is missing: '+path.relative(process.cwd(),file));
   }
   const referenceData=fs.readFileSync(reference).toString('base64');
   const candidateData=fs.readFileSync(candidate).toString('base64');
   const page=await browser.newPage({viewport:{width:812,height:900},deviceScaleFactor:1});
   await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>
   *{box-sizing:border-box}body{margin:0;padding:10px;background:#ece8df;color:#252729;font:12px Arial,sans-serif}
   header{display:flex;justify-content:space-between;gap:8px;padding:0 4px 8px;font-weight:700}
   main{display:grid;grid-template-columns:390px 390px;gap:10px}
   figure{margin:0;padding:5px;background:#fff;border:1px solid #d9d2c5;border-radius:8px}
   figcaption{padding:4px 2px;color:#5b625b;font-size:11px;font-weight:700}
   img{display:block;width:390px;height:844px;object-fit:contain;background:#f7f5f0}
   </style></head><body><header><span>${role} · ${theme} · 390px</span><span>Nusuk reference vs live Wird</span></header><main>
   <figure><figcaption>NUSUK REFERENCE — ${theme.toUpperCase()} (Michele Sabty case-study screen)</figcaption><img src="data:image/png;base64,${referenceData}"></figure>
   <figure><figcaption>WIRD CANDIDATE — ${role.toUpperCase()} · ${theme.toUpperCase()}</figcaption><img src="data:image/png;base64,${candidateData}"></figure>
   </main></body></html>`,{waitUntil:'load'});
   await page.waitForFunction(()=>[...document.images].every(img=>img.complete&&img.naturalWidth>0));
   const file=role+'-'+theme+'-390-nusuk-vs-wird.png';
   await page.screenshot({path:path.join(out,file),fullPage:true});
   await page.close();
   comparisons.push({role,theme,viewport:{width:390,height:844},reference:{file:path.relative(process.cwd(),reference),source:'Michele Sabty Nusuk case-study screen crop; original light home / final dark UI'},candidate:{file:path.relative(process.cwd(),candidate),source: candidate===previewCandidate ? 'authenticated PR candidate preview at 390px' : 'authenticated deployed live Wird at 390px'},comparison:file});
  }
 }
 if(comparisons.length===0)throw new Error('No Nusuk-to-Wird comparisons were produced.');
 const summary={status:'passed',baseline:'Nusuk reference assets from docs/NUSUK-RESOURCES.md',candidateOrigin:process.env.VISUAL_BASE_URL||'https://wirdacademy.pages.dev',candidateKind:isPrPreview?'PR preview':'deployed live Wird',comparisonCount:comparisons.length,roles,themes,comparisons,officialProductSources:['https://apps.apple.com/us/app/nusuk-%D9%86%D8%B3%D9%83/id6469515422','https://play.google.com/store/apps/details?id=com.moh.nusukapp']};
 fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(summary,null,2)+'\n');
 console.log('OFFICIAL NUSUK / LIVE WIRD COMPARISON PASS '+JSON.stringify({comparisonCount:summary.comparisonCount,roles,themes}));
}catch(error){
 fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify({status:'failed',comparisonCount:comparisons.length,comparisons,error:String(error?.stack||error)},null,2)+'\n');
 throw error;
}finally{await browser.close()}
