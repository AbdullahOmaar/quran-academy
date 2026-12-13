import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const origin = process.env.VISUAL_BASE_URL || 'http://127.0.0.1:4173';
const out = path.resolve('artifacts/profile-layout');
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ headless: true });
const failures = [];
const results = [];

async function login(page, role) {
  const email = role === 'student' ? 'youssef@ward.demo' : 'ahmed@ward.demo';
  await page.goto(origin + '/login', { waitUntil: 'domcontentloaded', timeout: 15000 });
  const emailInput=page.locator('input[type="email"]');
  if(!(await emailInput.isVisible())){const disclosure=page.locator('details.form-disclosure').first();if(await disclosure.count()){await disclosure.locator('summary').click();}else{const show=page.getByText('إظهار النموذج',{exact:true}).first();if(await show.count())await show.click();}}
  await emailInput.waitFor({state:'visible'});
  await emailInput.fill(email);
  await page.locator('input[type="password"]').fill('ward123');
  await page.locator('button[type="submit"]').click();
  await page.waitForURL(role === 'student' ? '**/student' : '**/teacher', { timeout: 8000 });
  await page.goto(origin + '/' + role + '?tab=profile', { waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.locator('.fb-cover').waitFor({ state: 'visible', timeout: 8000 });
}

for (const viewport of [{name:'mobile-390',width:390,height:844},{name:'desktop-1440',width:1440,height:1000}]) {
  for (const role of ['student','teacher']) {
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
      if (metrics.document.width > metrics.viewport.width + tolerance) failures.push(role + '/' + viewport.name + ': horizontal overflow');
      if (metrics.main.left < -tolerance || metrics.main.right > metrics.viewport.width + tolerance) failures.push(role + '/' + viewport.name + ': main escapes viewport');
      if (metrics.content.left < -tolerance || metrics.content.right > metrics.viewport.width + tolerance) failures.push(role + '/' + viewport.name + ': content escapes viewport');
      if (viewport.width <= 720 && Math.abs(metrics.main.left) > tolerance) failures.push(role + '/' + viewport.name + ': mobile main has horizontal offset ' + metrics.main.left);
      if (viewport.width > 1050 && Math.abs(metrics.main.right - (viewport.width - 255)) > tolerance) failures.push(role + '/' + viewport.name + ': desktop sidebar reservation is incorrect');
      await page.screenshot({ path:path.join(out, role + '-' + viewport.name + '.png'), fullPage:true });
      results.push({role,viewport:viewport.name,...metrics});
    } catch (error) {
      failures.push(role + '/' + viewport.name + ': ' + error.message);
    } finally { await page.close(); }
  }
}
await browser.close();
fs.writeFileSync(path.join(out,'layout-metrics.json'), JSON.stringify({results,failures}, null, 2));
console.log(JSON.stringify({results,failures}, null, 2));
if (failures.length) process.exit(1);
