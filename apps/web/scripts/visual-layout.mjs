import { assertNoHorizontalOverflow } from './responsive-geometry.mjs'
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const origin = process.env.VISUAL_BASE_URL || 'http://127.0.0.1:4173';
const out = path.resolve('artifacts/profile-layout');
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ headless: true });
const failures = [];
const results = [];

// Owner priority: lock the approved public home and a clean login form without public demo shortcuts at 390px.
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  page.setDefaultTimeout(10000);
  try {
    await page.goto(origin + '/', { waitUntil: 'domcontentloaded' });
    const hero = page.locator('.landing-copy h1');
    await hero.waitFor({ state: 'visible' });
    const headerLoginLinks = await page.locator('.public-header a[href="/login"]').count();
    const heroLoginLinks = await page.locator('.landing-copy a[href="/login"].hero-cta').count();
    if (headerLoginLinks !== 0) failures.push('home/390: login must not appear in the top header; language switch owns that position');
    if (heroLoginLinks !== 1) failures.push('home/390: the single primary login action must remain in the hero');
    if (!(await page.locator('.public-header .public-language-toggle').isVisible())) failures.push('home/390: language switch must be visible in the public header');

    const headline = (await hero.innerText()).replace(/\s+/g, ' ').trim();
    if (!headline.includes('رحلتك مع القرآن') || !headline.includes('تبدأ بوِرد')) failures.push('home/390: approved journey headline is missing: ' + headline);
    const homeWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    if (homeWidth > 392) failures.push('home/390: horizontal overflow ' + homeWidth);
    await page.screenshot({ path: path.join(out, 'home-approved-390.png'), fullPage: true });
    await page.locator('.public-language-toggle').click();
    await page.waitForFunction(()=>document.documentElement.lang==='en'&&document.documentElement.dir==='ltr'&&document.body.dir==='ltr');
    const homeEnglish=(await page.locator('.landing-copy h1').innerText()).replace(/\s+/g,' ').trim();
    if(!homeEnglish.includes('Your Quran journey')||!homeEnglish.includes('starts with Wird')) failures.push('home/english-390: public hero did not translate: '+homeEnglish);
    await page.screenshot({path:path.join(out,'home-english-390.png'),fullPage:true});
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>document.documentElement.lang==='en'&&document.documentElement.dir==='ltr');
    await page.locator('.public-language-toggle').click();
    await page.waitForFunction(()=>document.documentElement.lang==='ar'&&document.documentElement.dir==='rtl');

    await page.goto(origin + '/login', { waitUntil: 'domcontentloaded' });
    await page.locator('.demo-access button').first().waitFor({ state: 'visible', timeout: 10000 });
    const quickLoginButtons = page.locator('.demo-access button');
    const quickLoginCount = await quickLoginButtons.count();
    const arabicDemoRoles = (await page.locator('.demo-access button > span:first-child').allTextContents()).map(value => value.trim());
    if (quickLoginCount !== 3 || !['الطالب', 'المعلم', 'الأدمن'].every(role => arabicDemoRoles.includes(role))) failures.push('login/390: development mode must show exactly three quick demo roles: ' + JSON.stringify({ quickLoginCount, arabicDemoRoles }));
    if (!(await page.locator('.login-card').isVisible())) failures.push('login/390: login form must be directly visible');
    await page.screenshot({ path: path.join(out, 'login-demo-access-390.png'), fullPage: true });
    await page.locator('.public-language-toggle').click();
    await page.waitForFunction(()=>document.documentElement.lang==='en'&&document.documentElement.dir==='ltr'&&document.body.dir==='ltr');
    if(!(await page.locator('.login-card h2').innerText()).includes('Log in')) failures.push('login/english-390: login heading did not translate');
    const englishDemoRoles = (await page.locator('.demo-access button > span:first-child').allTextContents()).map(value => value.trim());
    if (await page.locator('.demo-access button').count() !== 3 || !['Student', 'Teacher', 'Admin'].every(role => englishDemoRoles.includes(role))) failures.push('login/english-390: quick demo role labels must translate: ' + JSON.stringify(englishDemoRoles));
    await page.screenshot({path:path.join(out,'login-demo-access-english-390.png'),fullPage:true});
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>document.documentElement.lang==='en'&&document.documentElement.dir==='ltr');
    await page.locator('.public-language-toggle').click();
    await page.waitForFunction(()=>document.documentElement.lang==='ar'&&document.documentElement.dir==='rtl');
  } catch (error) {
    failures.push('home-login/390: ' + error.message);
  } finally {
    await page.close();
  }
}

async function login(page, role) {
  const email = role === 'student' ? 'youssef@ward.demo' : role === 'admin' ? 'admin@ward.demo' : 'ahmed@ward.demo';
  await page.goto(origin + '/login', { waitUntil: 'domcontentloaded', timeout: 15000 });
  const emailInput=page.locator('input[type="email"]');
  if(!(await emailInput.isVisible())){const disclosure=page.locator('details.form-disclosure').first();if(await disclosure.count()){await disclosure.locator('summary').click();}else{const show=page.getByText('إظهار النموذج',{exact:true}).first();if(await show.count())await show.click();}}
  await emailInput.waitFor({state:'visible'});
  await emailInput.fill(email);
  await page.locator('input[type="password"]').fill('ward123');
  await page.locator('button[type="submit"]').click();
  await page.waitForURL(role === 'student' ? '**/student' : role === 'admin' ? '**/admin' : '**/teacher', { timeout: 8000 });
  if(role==='admin') { await page.goto(origin + '/admin', { waitUntil:'domcontentloaded', timeout:15000 }); await page.locator('.top-avatar-button').waitFor({state:'visible',timeout:8000}); }
  else { await page.goto(origin + '/' + role + '?tab=profile', { waitUntil: 'domcontentloaded', timeout: 15000 }); await page.locator('.fb-cover').waitFor({ state: 'visible', timeout: 8000 }); }
}

async function setAppLanguage(page,language,stage='') {
  const current=await page.evaluate(()=>document.documentElement.lang);
  if(current===language)return;
  await page.locator('.top-translate-toggle').click();
  const picker=page.locator('.language-popover');
  await picker.waitFor({state:'visible'});
  await picker.getByRole('button',{name:language==='en'?'English':'العربية'}).click();
  try {
    await page.waitForFunction(expected=>document.documentElement.lang===expected&&document.documentElement.dir===(expected==='en'?'ltr':'rtl')&&document.body.dir===(expected==='en'?'ltr':'rtl'),language,{timeout:5000});
  } catch(error) {
    const actual=await page.evaluate(()=>({lang:document.documentElement.lang,dir:document.documentElement.dir,bodyDir:document.body.dir,nav:document.querySelector('.mobile-bottom-nav')?.textContent||''}));
    throw new Error('setAppLanguage '+(stage||language)+' did not settle: '+error.message+'; actual='+JSON.stringify(actual));
  }
}

for (const viewport of [{name:'mobile-360',width:360,height:800},{name:'mobile-390',width:390,height:844},{name:'tablet-768',width:768,height:1024},{name:'desktop-1440',width:1440,height:1000}]) {
  for (const role of ['student','teacher','admin']) {
    const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height }, deviceScaleFactor: 1 });
    page.setDefaultTimeout(10000);
    page.setDefaultNavigationTimeout(15000);
    try {
      await login(page, role);
      const metrics = await page.evaluate(() => {
        const rect = selector => {
          const el = document.querySelector(selector);
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return {x:r.x,width:r.width,left:r.left,right:r.right};
        };
        return {
          viewport:{width:innerWidth,height:innerHeight},
          document:{width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight},
          shell:rect('.app-shell'), sidebar:rect('.sidebar'), main:rect('.app-main'),
          content:rect('.dashboard-content'), profile:rect('.fb-profile'), cover:rect('.fb-cover')
        };
      });
      const tolerance = 2;
      try { assertNoHorizontalOverflow(metrics.document.width, metrics.viewport.width); } catch (error) { failures.push(role + '/' + viewport.name + ': ' + error.message); }
      if (metrics.main.left < -tolerance || metrics.main.right > metrics.viewport.width + tolerance) failures.push(role + '/' + viewport.name + ': main escapes viewport');
      if (metrics.content.left < -tolerance || metrics.content.right > metrics.viewport.width + tolerance) failures.push(role + '/' + viewport.name + ': content escapes viewport');
      if (viewport.width <= 720 && Math.abs(metrics.main.left) > tolerance) failures.push(role + '/' + viewport.name + ': mobile main has horizontal offset ' + metrics.main.left);
      if (viewport.width > 1050 && (Math.abs(metrics.main.left) > tolerance || Math.abs(metrics.main.right - viewport.width) > tolerance)) failures.push(role + '/' + viewport.name + ': overlay drawer must not reserve a desktop content rail');
      await page.screenshot({ path:path.join(out, role + '-' + viewport.name + '.png'), fullPage:true });
      if([360,390,768,1440].includes(viewport.width)){
        await setAppLanguage(page,'en');
        await page.waitForFunction(()=>document.querySelectorAll('.mobile-bottom-nav a').length===4&&document.querySelector('.mobile-bottom-nav')?.textContent.includes('Home'));
        const english=await page.evaluate(()=>({lang:document.documentElement.lang,dir:document.documentElement.dir,bodyDir:document.body.dir,nav:document.querySelector('.mobile-bottom-nav')?.textContent||'',drawer:document.querySelector('.side-nav')?.textContent||''}));
        if(english.lang!=='en'||english.dir!=='ltr'||english.bodyDir!=='ltr') failures.push(role+'/english-390: document language and direction did not switch');
        if(!english.nav.includes('Home')||english.nav.includes('الرئيسية')||english.drawer.includes('Overview')) failures.push(role+'/english-390: four-item primary navigation was not translated or a duplicate home link remains');
        await page.screenshot({path:path.join(out,role+'-english-'+viewport.name+'.png'),fullPage:true});
        // Capture the profile itself in dark mode for both student and teacher at 390px.
        await page.locator('.top-avatar-button').click();
        const profileTheme=page.locator('.theme-mode-control');
        await profileTheme.waitFor({state:'visible'});
        await profileTheme.click();
        await page.waitForFunction(()=>document.documentElement.dataset.theme==='dark'&&document.body.dataset.theme==='dark');
        // Close the drawer so the evidence shows the dark profile itself, not a drawer overlay.
        await page.locator('.close-side').click();
        await page.screenshot({path:path.join(out,role+'-english-dark-'+viewport.name+'.png'),fullPage:true});
        await page.locator('.top-avatar-button').click();
        await page.locator('.theme-mode-control').waitFor({state:'visible'});
        await page.locator('.theme-mode-control').click();
        await page.waitForFunction(()=>document.documentElement.dataset.theme==='light'&&document.body.dataset.theme==='light');
        await page.locator('.close-side').click();
      }
      results.push({role,viewport:viewport.name,...metrics});
    } catch (error) {
      failures.push(role + '/' + viewport.name + ': ' + error.message);
    } finally { await page.close(); }
  }
}

// Owner regression gates: login/chat remain open, named disclosures, drawer stays on-screen,
// profile -> notifications -> language order, and the persisted dark-mode switch.
{
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
  page.setDefaultTimeout(10000);
  try {
    await page.goto(origin+'/login',{waitUntil:'domcontentloaded'});
    if(!(await page.locator('.login-card').isVisible())) failures.push('login/390: login form must be visible without disclosure');
    if(await page.locator('.login-page details.form-disclosure').count()) failures.push('login/390: login must not be wrapped in a disclosure');

    await login(page,'admin');
    const photo=page.locator('.top-avatar-button');
    const bell=page.locator('.notification-wrap');
    const language=page.locator('.top-translate-toggle');
    // The demo session is restored after the 420ms app boot gate on a fresh navigation.
    // Wait for the actual admin shell before asserting its profile action, as for student/teacher.
    await photo.waitFor({state:'visible',timeout:8000});
    if(!(await photo.isVisible())) failures.push('admin/390: profile photo action is missing');
    const order=await Promise.all([photo,bell,language].map(x=>x.boundingBox()));
    if(order.some(x=>!x)||!(order[0].x>order[1].x&&order[1].x>order[2].x)) failures.push('admin/390: RTL top actions must read profile, notifications, language from right to left '+JSON.stringify(order));
    await page.screenshot({path:path.join(out,'admin-dashboard-390.png'),fullPage:true});

    await page.locator('.top-translate-toggle').click();
    await page.waitForFunction(()=>document.documentElement.lang==='en'&&document.documentElement.dir==='ltr'&&document.body.dir==='ltr');
    await page.waitForFunction(()=>document.querySelectorAll('.mobile-bottom-nav a').length===4&&document.querySelector('.mobile-bottom-nav')?.textContent.includes('Home'));
    const englishDrawer=page.locator('#academy-drawer.sidebar');
    // Language changes close the drawer and update its direction in the same render;
    // wait for the CSS transform transition to finish before asserting its final geometry.
    await page.waitForFunction(()=>{
      const el=document.querySelector('#academy-drawer.sidebar');
      return !!el && el.getBoundingClientRect().right<=0;
    },null,{timeout:3000});
    const hiddenEnglishDrawer=await englishDrawer.boundingBox();
    if(!hiddenEnglishDrawer||hiddenEnglishDrawer.x+hiddenEnglishDrawer.width>0) failures.push('admin/english/390: closed drawer should be positioned fully off the left edge');
    const adminEnglishNav=await page.locator('.mobile-bottom-nav').evaluate(el=>el.textContent||'');
    if(!adminEnglishNav.includes('Home')||adminEnglishNav.includes('الرئيسية')||await page.locator('.mobile-bottom-nav a').count()!==4) failures.push('admin/english-390: four-item primary navigation was not translated');
    await page.screenshot({path:path.join(out,'admin-english-390.png'),fullPage:true});
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>document.documentElement.lang==='en'&&document.documentElement.dir==='ltr'&&document.body.dir==='ltr');
    await page.waitForFunction(()=>document.querySelectorAll('.mobile-bottom-nav a').length===4&&document.querySelector('.mobile-bottom-nav')?.textContent.includes('Home'));
    await page.screenshot({path:path.join(out,'admin-english-persisted-390.png'),fullPage:true});
    const englishShell=await page.evaluate(()=>({lang:document.documentElement.lang,dir:document.documentElement.dir,bodyDir:document.body.dir,nav:document.querySelector('.mobile-bottom-nav')?.textContent||'',overviewHeading:document.querySelector('.admin-overview .compact-heading h1')?.innerText||''}));
    if(englishShell.lang!=='en'||englishShell.dir!=='ltr'||englishShell.bodyDir!=='ltr') failures.push('admin/english/390: root/body language direction mismatch');
    if(!englishShell.nav.includes('Home')||englishShell.nav.includes('الرئيسية')) failures.push('admin/english/390: primary navigation did not translate');
    if(!englishShell.overviewHeading.includes('Overview')) failures.push('admin/english/390: admin overview heading did not translate');
    await page.screenshot({path:path.join(out,'admin-dashboard-english-390.png'),fullPage:true});

    await page.locator('.top-avatar-button').click();
    const drawer=page.locator('#academy-drawer.sidebar.open');
    await drawer.waitFor({state:'visible'});
    await page.waitForFunction(() => {
      const el=document.querySelector('#academy-drawer.sidebar.open');
      if(!el)return false;
      const rect=el.getBoundingClientRect();
      return rect.width>0&&rect.left>=-1&&rect.right<=innerWidth+1;
    },null,{timeout:2500});
    const drawerBox=await drawer.boundingBox();
    if(!drawerBox||drawerBox.x < -1||drawerBox.x+drawerBox.width>391) failures.push('admin/english/390: drawer escapes viewport '+JSON.stringify(drawerBox));
    await page.screenshot({path:path.join(out,'admin-drawer-english-390.png'),fullPage:false});
    await page.locator('.close-side').click();
    await page.locator('.top-avatar-button').click();
    const theme=page.locator('.theme-mode-control');
    await theme.click();
    const dark=await page.evaluate(()=>({root:document.documentElement.dataset.theme,body:document.body.dataset.theme,checked:document.querySelector('.theme-mode-control')?.getAttribute('aria-checked')}));
    if(dark.root!=='dark'||dark.body!=='dark'||dark.checked!=='true') failures.push('admin/english/390: dark mode switch did not activate both theme roots');
    await page.screenshot({path:path.join(out,'admin-dashboard-english-dark-390.png'),fullPage:true});
    await theme.click();
    if(await page.evaluate(()=>document.body.dataset.theme)!=='light') failures.push('admin/390: dark mode switch did not return to light');
    await page.locator('.close-side').click();
    await setAppLanguage(page,'ar','owner-regressions Arabic restore');

    await page.goto(origin+'/admin?tab=notifications',{waitUntil:'domcontentloaded'});
    const notificationDisclosure=page.locator('details.form-disclosure').filter({has:page.locator('form.admin-form')}).first();
    const summary=notificationDisclosure.locator('summary');
    if((await summary.innerText()).trim()!=='إرسال إشعار') failures.push('admin/390: notification form toggle must use its form name');
    if(await notificationDisclosure.evaluate(el=>el.open)) failures.push('admin/390: notification form must start closed');
  } catch(error) {
    const state=await page.evaluate(()=>({lang:document.documentElement.lang,dir:document.documentElement.dir,bodyDir:document.body.dir,nav:document.querySelector('.mobile-bottom-nav')?.textContent||'',drawerOpen:Boolean(document.querySelector('#academy-drawer.sidebar.open'))})).catch(()=>null);
    failures.push('owner-regressions/390: '+error.message+'; state='+JSON.stringify(state));
  }
  finally { await page.close(); }
}
{
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
  try {
    await login(page,'student');
    await page.goto(origin+'/student?tab=chat',{waitUntil:'domcontentloaded'});
    const compose=page.locator('form.chat-compose');
    if(!(await compose.isVisible())) failures.push('student-chat/390: chat compose must remain visible');
    if(await page.locator('details.form-disclosure form.chat-compose').count()) failures.push('student-chat/390: chat compose must not be inside a disclosure');
    await page.screenshot({path:path.join(out,'student-chat-390.png'),fullPage:true});
  } catch(error) { failures.push('student-chat/390: '+error.message); }
  finally { await page.close(); }
}

await browser.close();
fs.writeFileSync(path.join(out,'layout-metrics.json'), JSON.stringify({results,failures}, null, 2));
console.log(JSON.stringify({results,failures}, null, 2));
if (failures.length) process.exit(1);
