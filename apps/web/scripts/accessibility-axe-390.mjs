import { chromium } from 'playwright';
import axe from 'axe-core';
import fs from 'node:fs';
import path from 'node:path';

const origin=process.env.VISUAL_BASE_URL||'http://127.0.0.1:4173';
const out=path.resolve('artifacts/accessibility-axe-matrix');
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const failures=[];
const results=[];
const roles=[
  {key:'student',label:'الطالب',route:'/student'},
  {key:'teacher',label:'المعلم',route:'/teacher'},
  {key:'admin',label:'الأدمن',route:'/admin'}
];

async function waitForVisualAnimations(page){
  await page.evaluate(async()=>{
    const pending=document.getAnimations({subtree:true}).filter(animation=>{
      const iterations=animation.effect?.getTiming().iterations;
      return animation.playState!=='finished'&&iterations!==Infinity;
    });
    await Promise.all(pending.map(animation=>animation.finished.catch(()=>undefined)));
  });
}

async function audit(page,role,state,viewport){
  // Audit the settled UI, not intermediate opacity/transform frames of route, drawer or sheet transitions.
  await waitForVisualAnimations(page);
  const result=await page.evaluate(async()=>await window.axe.run(document,{
    runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}
  }));
  const violationDetails=result.violations.map(item=>({id:item.id,impact:item.impact,help:item.help,nodes:item.nodes.map(node=>({target:node.target,failureSummary:(node.failureSummary||'').replace(/\\s+/g,' ').slice(0,500)}))}));
  if(violationDetails.length)failures.push(role+'/'+viewport.width+'/'+state+': '+violationDetails.map(item=>item.id+' impact='+String(item.impact||'unknown')+' ('+item.nodes.length+'): '+item.nodes.slice(0,8).map(node=>node.target.join(' ')+' '+node.failureSummary).join(' || ')).join(' ; '));
  const smallText=await page.evaluate(()=>{
    const visible=el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&!el.closest('[aria-hidden="true"]')};
    return [...document.querySelectorAll('body *')].filter(el=>el.children.length===0&&el.textContent?.trim()&&visible(el)&&!['SVG','PATH'].includes(el.tagName))
      .map(el=>({tag:el.tagName,text:el.textContent.trim().slice(0,50),size:Number.parseFloat(getComputedStyle(el).fontSize)}))
      .filter(item=>item.size<12);
  });
  if(smallText.length)failures.push(role+'/'+viewport.width+'/'+state+': visible text below 12px: '+JSON.stringify(smallText.slice(0,12)));
  results.push({role,viewport,state,violations:violationDetails,smallText});
}

try{
  for(const viewport of [{key:'375',width:375,height:812},{key:'390',width:390,height:844},{key:'1440',width:1440,height:900}]){
    for(const role of roles){
    const page=await browser.newPage({viewport:{width:viewport.width,height:viewport.height},deviceScaleFactor:1});
    page.setDefaultTimeout(10000);
    try{
      await page.goto(origin+'/login',{waitUntil:'domcontentloaded'});
      const quick=page.locator('.demo-access button').filter({hasText:role.label}).first();
      await quick.waitFor({state:'visible'});
      await quick.click();
      await page.waitForURL(url=>url.pathname===role.route||url.pathname.startsWith(role.route+'/'),{timeout:12000});
      await page.locator('.app-main').waitFor({state:'visible'});
      await page.waitForFunction(()=>{
        const link=document.getElementById('internal-nusuk-theme');
        return Boolean(link&&link.media==='all'&&link.sheet);
      },null,{timeout:15000}).catch(async error=>{
        const diagnostic=await page.evaluate(()=>{
          const link=document.getElementById('internal-nusuk-theme');
          return {
            pathname:location.pathname,
            appShell:Boolean(document.querySelector('.app-shell')),
            appMain:Boolean(document.querySelector('.app-main')),
            themeLink:link?{href:link.href,media:link.media,disabled:link.disabled,loaded:Boolean(link.sheet)}:null,
            stylesheets:[...document.styleSheets].map(sheet=>sheet.href).filter(Boolean)
          };
        });
        throw new Error('Internal Nusuk stylesheet did not load for accessibility audit: '+JSON.stringify(diagnostic)+'; '+error.message);
      });
      await page.addScriptTag({content:axe.source});
      const landmarks=await page.evaluate(()=>({
        main:document.querySelectorAll('main,[role="main"]').length,
        navigation:[...document.querySelectorAll('nav,[role="navigation"]')].map(el=>el.getAttribute('aria-label')||el.getAttribute('aria-labelledby')||'')
      }));
      if(landmarks.main!==1)failures.push(role.key+'/base: expected one main landmark, got '+landmarks.main);
      if(landmarks.navigation.some(label=>!label.trim()))failures.push(role.key+'/base: unnamed navigation landmark');
      await audit(page,role.key,'base',viewport);
      await page.screenshot({path:path.join(out,role.key+'-base-'+viewport.key+'.png'),fullPage:true});

      const opener=page.locator('.top-avatar-button');
      await opener.click();
      const drawer=page.locator('#academy-drawer.sidebar.open');
      await drawer.waitFor({state:'visible'});
      await page.waitForFunction(()=>document.querySelector('#academy-drawer.sidebar.open')?.contains(document.activeElement));
      const focusInside=await drawer.evaluate(el=>el.contains(document.activeElement));
      if(!focusInside)failures.push(role.key+'/drawer: focus did not move into the drawer');
      await audit(page,role.key,'drawer',viewport);
      await page.keyboard.press('Shift+Tab');
      if(!(await drawer.evaluate(el=>el.contains(document.activeElement))))failures.push(role.key+'/drawer: Shift+Tab escaped the focus trap');
      await page.keyboard.press('Escape');
      await page.waitForFunction(()=>!document.querySelector('#academy-drawer.sidebar.open'));
      await page.waitForFunction(()=>document.querySelector('.top-avatar-button')===document.activeElement,{timeout:3000});
      const restored=await opener.evaluate(el=>el===document.activeElement);
      if(!restored)failures.push(role.key+'/drawer: focus did not return to the avatar trigger');
      await page.screenshot({path:path.join(out,role.key+'-drawer-closed-'+viewport.key+'.png'),fullPage:true});

      const summaries=page.locator('details.form-disclosure:visible > summary');
      if(await summaries.count()){
        const summary=summaries.first();
        await summary.click();
        const sheet=summary.locator('xpath=..');
        await page.waitForFunction(()=>Boolean(document.querySelector('details.form-disclosure[open]')));
        await page.waitForFunction(()=>{const el=document.querySelector('details.form-disclosure[open]');return Boolean(el&&el.contains(document.activeElement))});
        await audit(page,role.key,'sheet',viewport);
        await page.keyboard.press('Escape');
        await page.waitForFunction(()=>!document.querySelector('details.form-disclosure[open]'));
        const returned=await summary.evaluate(el=>el===document.activeElement);
        if(!returned)failures.push(role.key+'/sheet: focus did not return to the summary trigger');
      }
      await page.screenshot({path:path.join(out,role.key+'-final-'+viewport.key+'.png'),fullPage:true});
    }catch(error){failures.push(role.key+'/'+viewport.width+': '+error.message)}
    finally{await page.close()}
    }
  }
  const summary={origin,viewports:[{width:375,height:812},{width:390,height:844},{width:1440,height:900}],roles:results,failures};
  fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(summary,null,2));
  if(failures.length)throw new Error('WIRD-067 accessibility acceptance failed: '+failures.join(' | '));
  console.log('PASS: axe WCAG 2.1 A/AA and 12px text floor across student, teacher and admin at 375px, 390px and 1440px.');
}finally{await browser.close()}
