import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const origin = process.env.LIVE_VISUAL_BASE_URL || 'https://wirdacademy.pages.dev';
const out = path.resolve('artifacts/live-390');
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', error => errors.push(error.message));

try {
  const response = await page.goto(origin, { waitUntil: 'networkidle', timeout: 45000 });
  if (!response || response.status() !== 200) throw new Error('Live homepage did not return HTTP 200: ' + response?.status());
  await page.locator('.landing-copy h1').waitFor({ state: 'visible' });
  await page.waitForFunction(() => document.documentElement.lang === 'ar' && document.documentElement.dir === 'rtl');
  const scriptBundles = await page.evaluate(() => [...document.querySelectorAll('script[src]')].map(script => new URL(script.src, location.href).pathname.split('/').pop()).filter(Boolean));
  if (!scriptBundles.length || scriptBundles.includes('index-ixRdXVeg.js')) {
    throw new Error('Live deployment must expose a fresh JavaScript entry bundle, not the stale index-ixRdXVeg.js: ' + JSON.stringify(scriptBundles));
  }
  const arabic = await page.evaluate(() => ({
    lang: document.documentElement.lang,
    dir: document.documentElement.dir,
    width: innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    heading: document.querySelector('.landing-copy h1')?.textContent?.trim()
  }));
  if (arabic.width !== 390 || arabic.scrollWidth > 390 || !arabic.heading?.includes('رحلتك مع القرآن')) {
    throw new Error('Live Arabic 390px home assertion failed: ' + JSON.stringify(arabic));
  }
  await page.screenshot({ path: path.join(out, 'live-home-ar-390.png'), fullPage: true });
  await page.locator('.public-language-toggle').click();
  await page.waitForFunction(() => document.documentElement.lang === 'en' && document.documentElement.dir === 'ltr' && document.body.dir === 'ltr');
  const english = await page.evaluate(() => ({
    lang: document.documentElement.lang,
    dir: document.documentElement.dir,
    bodyDir: document.body.dir,
    width: innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    heading: document.querySelector('.landing-copy h1')?.textContent?.trim()
  }));
  if (english.width !== 390 || english.scrollWidth > 390 || !english.heading?.includes('Your Quran journey')) {
    throw new Error('Live English 390px home assertion failed: ' + JSON.stringify(english));
  }
  await page.screenshot({ path: path.join(out, 'live-home-en-390.png'), fullPage: true });
  await page.locator('.public-language-toggle').click();
  await page.waitForFunction(() => document.documentElement.lang === 'ar' && document.documentElement.dir === 'rtl');

  const loginResponse = await page.goto(origin + '/login', { waitUntil: 'networkidle', timeout: 45000 });
  if (!loginResponse || loginResponse.status() !== 200) throw new Error('Live /login did not return HTTP 200: ' + loginResponse?.status());
  await page.locator('.login-card').waitFor({ state: 'visible' });
  const login = await page.evaluate(() => ({
    lang: document.documentElement.lang, dir: document.documentElement.dir,
    width: innerWidth, documentWidth: document.documentElement.scrollWidth,
    bodyWidth: document.body.scrollWidth,
    heading: document.querySelector('.login-card h2')?.textContent?.trim()
  }));
  if (login.width !== 390 || login.documentWidth > 390 || login.bodyWidth > 390) {
    throw new Error('Live /login 390px geometry failed: ' + JSON.stringify(login));
  }
  await page.screenshot({ path: path.join(out, 'live-login-390.png'), fullPage: true });

  const quickButtons = page.locator('.demo-access button');
  const quickCount = await quickButtons.count();
  let quickAccess = { status: quickCount === 0 ? 'not_exposed_in_production' : 'visible', count: quickCount, roles: [] };
  if (quickCount !== 0 && quickCount !== 3) throw new Error('Expected either zero or all three quick demo buttons; found ' + quickCount);
  if (quickCount === 3) {
    const roles = [
      { key: 'student', label: 'الطالب', route: '/student' },
      { key: 'teacher', label: 'المعلم', route: '/teacher' },
      { key: 'admin', label: 'الأدمن', route: '/admin' }
    ];
    for (const role of roles) {
      await page.evaluate(() => sessionStorage.clear());
      await page.goto(origin + '/login', { waitUntil: 'domcontentloaded' });
      const button = page.locator('.demo-access button').filter({ hasText: role.label }).first();
      await button.waitFor({ state: 'visible' });
      await button.click();
      await page.waitForURL(url => url.pathname === role.route || url.pathname.startsWith(role.route + '/'), { timeout: 12000 });
      await page.locator('.app-topbar .top-actions').waitFor({ state: 'visible' });
      const routeMetrics = await page.evaluate(() => ({
        width: innerWidth, documentWidth: document.documentElement.scrollWidth,
        bodyWidth: document.body.scrollWidth, route: location.pathname
      }));
      if (routeMetrics.width !== 390 || routeMetrics.documentWidth > 390 || routeMetrics.bodyWidth > 390) {
        throw new Error('Quick demo ' + role.key + ' route overflowed at 390px: ' + JSON.stringify(routeMetrics));
      }
      await page.screenshot({ path: path.join(out, 'quick-access-' + role.key + '-390.png'), fullPage: true });
      quickAccess.roles.push({ ...role, routeMetrics });
    }
    quickAccess.status = 'all_three_visible_and_navigable';
  }
  if (errors.length) throw new Error('Live page runtime errors: ' + JSON.stringify(errors));
  fs.writeFileSync(path.join(out, 'live-home-390.json'), JSON.stringify({ origin, status: response.status(), scriptBundles, arabic, english, login, quickAccess, errors }, null, 2));
  console.log('LIVE 390 PROOF PASS', { origin, status: response.status(), scriptBundles, arabic, english, login, quickAccess });
} finally {
  await page.close();
  await browser.close();
}
