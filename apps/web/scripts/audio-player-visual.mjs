import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const out=path.resolve('artifacts/audio-player');
fs.mkdirSync(out,{recursive:true});
const fixtures={audio:[
 {id:'audio-track-1',academyId:'demo',title:'Track One',reciter:'Test Reciter',surahId:1,riwayahCode:'hafs',audioUrl:'https://example.invalid/track-one.mp3',durationSeconds:120,sourceName:'CI fixture',licenseNote:'Synthetic CI-only fixture',isPublished:true},
 {id:'audio-track-2',academyId:'demo',title:'Track Two',reciter:'Test Reciter',surahId:2,riwayahCode:'hafs',audioUrl:'https://example.invalid/track-two.mp3',durationSeconds:180,sourceName:'CI fixture',licenseNote:'Synthetic CI-only fixture',isPublished:true}
]};
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1});
await context.addInitScript(({key,value})=>localStorage.setItem(key,JSON.stringify(value)),{key:'ward-loop1304-learning-v1',value:fixtures});
const page=await context.newPage();
page.setDefaultTimeout(12000);
const errors=[];
page.on('pageerror',error=>errors.push(error.message));
try{
 await page.goto('http://127.0.0.1:4173/login',{waitUntil:'domcontentloaded'});
 const student=page.locator('.demo-access button').filter({hasText:'الطالب'}).first();
 await student.waitFor({state:'visible'});
 await student.click();
 await page.waitForURL('**/student',{timeout:10000});
 await page.goto('http://127.0.0.1:4173/student/learning',{waitUntil:'domcontentloaded'});
 const heading=page.getByRole('heading',{name:/مكتبة الصوتيات والتلاوات|Audio recitation library/});
 await heading.waitFor({state:'visible'});
 const card=page.locator('section').filter({has:heading}).first();
 if(await card.locator('audio').count()!==0)throw new Error('Audio must not autoplay or create a player before the learner explicitly selects a track.');
 const cardToggle=card.getByRole('button').first();
 if(await cardToggle.getAttribute('aria-expanded')!=='true')await cardToggle.click();
 if(await card.locator('details.form-disclosure[open]').count())throw new Error('Audio catalogue form must start closed.');
 const playButtons=card.getByRole('button',{name:'تشغيل'});
 if(await playButtons.count()!==2)throw new Error('Expected two synthetic queue items, got '+await playButtons.count());
 await playButtons.first().click();
 const player=card.locator('section[aria-label="مشغل التلاوة"]');
 await player.locator('audio[controls]').waitFor({state:'visible'});
 const selectedTitle=player.locator('div').first().locator('b');
 if((await selectedTitle.textContent())?.trim()!=='Track One')throw new Error('Initial selected audio title is not Track One.');
 await player.getByRole('button',{name:'التالي'}).click();
 await page.waitForFunction(()=>document.querySelector('section[aria-label="مشغل التلاوة"] b')?.textContent?.trim()==='Track Two',{timeout:5000});
 if((await selectedTitle.textContent())?.trim()!=='Track Two')throw new Error('Next did not select Track Two after the player state settled.');
 await player.getByRole('button',{name:'السابق'}).click();
 await page.waitForFunction(()=>document.querySelector('section[aria-label="مشغل التلاوة"] b')?.textContent?.trim()==='Track One',{timeout:5000});
 if((await selectedTitle.textContent())?.trim()!=='Track One')throw new Error('Previous did not restore Track One after the player state settled.');

 const geometry=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth}));
 if(geometry.viewport!==390||geometry.document>390||geometry.body>390)throw new Error('Audio player overflows mobile viewport: '+JSON.stringify(geometry));
 await page.screenshot({path:path.join(out,'audio-player-390.png'),fullPage:true});
 if(errors.length)throw new Error('Audio player runtime errors: '+JSON.stringify(errors));
 fs.writeFileSync(path.join(out,'audio-player-390.json'),JSON.stringify({viewport:390,tracks:2,queue:['Track One','Track Two'],explicitSelection:true,noAutoplay:true,errors},null,2));
 console.log('AUDIO PLAYER 390 PASS',{viewport:390,tracks:2,noAutoplay:true});
}finally{await browser.close();}
