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
const isPrPreview=Boolean(process.env.GITHUB_EVENT_NAME==='pull_request'||(process.env.VISUAL_BASE_URL||'').includes('127.0.0.1'));
const officialAssets={
 'student-light':'app-store-01-home',
 'teacher-light':'app-store-02-services',
 'student-dark':'app-store-03-journey',
 'teacher-dark':'google-play-01'
};
const referenceSummaryPath=path.join(referenceDir,'summary.json');
if(!fs.existsSync(referenceSummaryPath))throw new Error('Official Nusuk store asset manifest is missing.');
const referenceSummary=JSON.parse(fs.readFileSync(referenceSummaryPath,'utf8'));
if(referenceSummary.status!=='passed'||referenceSummary.sourcePolicy!=='official_app_store_and_google_play_assets_only')throw new Error('Nusuk reference manifest is not verified as official-store-only.');
const officialNames=new Set(['app-store-01-home','app-store-02-services','app-store-03-journey','google-play-01','google-play-02','google-play-03']);
const officialByName=new Map((referenceSummary.captured||[]).map(asset=>[asset.name,asset]));
for(const asset of referenceSummary.captured||[]){
 if(!officialNames.has(asset.name)||!['Apple App Store','Google Play'].includes(asset.sourceStore)||!/^https:\/\/(is[0-9]-ssl\.mzstatic\.com|play-lh\.googleusercontent\.com)\//.test(asset.url))throw new Error('Non-official Nusuk reference rejected: '+asset.name);
}
const comparisons=[];
const browser=await chromium.launch({headless:true});
try{
 for(const role of roles){
  for(const theme of themes){
   const key=role+'-'+theme;
   const officialName=officialAssets[key];
   const referenceMeta=officialByName.get(officialName);
   if(!referenceMeta)throw new Error('Required official Nusuk store asset is missing: '+officialName);
   const reference=path.join(referenceDir,referenceMeta.file);
   const previewCandidate=path.join(liveDir,'candidate-'+role+'-'+theme+'-390-00-viewport.png');
   const deployedLive=path.join(liveDir,'baseline-'+role+'-'+theme+'-390-00-viewport.png');
   const candidate=isPrPreview?previewCandidate:deployedLive;
   for(const file of [reference,candidate]){
    if(!fs.existsSync(file))throw new Error('Required '+(file===candidate?(isPrPreview?'PR candidate':'deployed live'):'official Nusuk reference')+' evidence is missing: '+path.relative(process.cwd(),file));
   }
   const referenceData=fs.readFileSync(reference).toString('base64');
   const candidateData=fs.readFileSync(candidate).toString('base64');
   const mime=referenceMeta.type||'image/webp';
   const page=await browser.newPage({viewport:{width:812,height:900},deviceScaleFactor:1});
   await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>
   *{box-sizing:border-box}body{margin:0;padding:10px;background:#ece8df;color:#252729;font:12px Arial,sans-serif}
   header{display:flex;justify-content:space-between;gap:8px;padding:0 4px 8px;font-weight:700}
   main{display:grid;grid-template-columns:390px 390px;gap:10px}
   figure{margin:0;padding:5px;background:#fff;border:1px solid #d9d2c5;border-radius:8px;min-width:0}
   figcaption{padding:4px 2px;color:#5b625b;font-size:11px;font-weight:700}
   .frame{width:390px;height:844px;display:grid;place-items:center;background:#f7f5f0;overflow:hidden}
   img{display:block;max-width:390px;max-height:844px;width:auto;height:auto;object-fit:contain}
   .candidate img{width:390px;height:844px;object-fit:contain}
   </style></head><body><header><span>${role} · ${theme} · 390px</span><span>Official Nusuk store asset vs live Wird</span></header><main>
   <figure><figcaption>OFFICIAL NUSUK STORE ASSET — ${referenceMeta.sourceStore.toUpperCase()} · ${officialName}</figcaption><div class="frame"><img src="data:${mime};base64,${referenceData}"></div></figure>
   <figure class="candidate"><figcaption>WIRD ${isPrPreview?'PR CANDIDATE':'DEPLOYED LIVE'} — ${role.toUpperCase()} · ${theme.toUpperCase()}</figcaption><div class="frame"><img src="data:image/png;base64,${candidateData}"></div></figure>
   </main></body></html>`,{waitUntil:'load'});
   await page.waitForFunction(()=>[...document.images].every(img=>img.complete&&img.naturalWidth>0));
   const file=key+'-390-official-nusuk-vs-wird.png';
   await page.screenshot({path:path.join(out,file),fullPage:true});
   const written=path.join(out,file);
   if(!fs.existsSync(written)||fs.statSync(written).size<1000)throw new Error('Comparison output was not written: '+file);
   comparisons.push({role,theme,viewport:{width:390,height:844},reference:{file:path.relative(process.cwd(),reference),sourceStore:referenceMeta.sourceStore,sourceUrl:referenceMeta.url,assetKind:'official_store_promo_or_listing_screenshot',sha256:referenceMeta.sha256,dimensions:referenceMeta.dimensions},candidate:{file:path.relative(process.cwd(),candidate),source:isPrPreview?'PR preview at 390px':'deployed live Wird at 390px'},comparison:file,comparisonBytes:fs.statSync(written).size});
   await page.close();
  }
 }
 const verified=comparisons.filter(item=>fs.existsSync(path.join(out,item.comparison))&&fs.statSync(path.join(out,item.comparison)).size>1000);
 if(verified.length!==4)throw new Error('Expected exactly four written 390px comparisons; verified '+verified.length+'.');
 const summary={status:'passed',baseline:'official Apple App Store / Google Play Nusuk assets only',sourcePolicy:'official_app_store_and_google_play_assets_only',candidateOrigin:process.env.VISUAL_BASE_URL||'https://wirdacademy.pages.dev',candidateKind:isPrPreview?'PR preview':'deployed live Wird',comparisonCount:verified.length,roles,themes,comparisons:verified,parityStatus:'not_signed_off',reviewNote:'Official store screenshots are promotional/listing assets and may include device frames or presentation layouts. These are directional UI/UX references, not raw 390px captures and not pixel-parity evidence. Owner and BOSS review required.'};
 fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(summary,null,2)+'\n');
 console.log('OFFICIAL NUSUK / LIVE WIRD COMPARISON PASS '+JSON.stringify({comparisonCount:summary.comparisonCount,roles,themes,parityStatus:summary.parityStatus}));
}catch(error){
 fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify({status:'failed',comparisonCount:comparisons.length,comparisons,error:String(error?.stack||error)},null,2)+'\n');
 throw error;
}finally{await browser.close()}
