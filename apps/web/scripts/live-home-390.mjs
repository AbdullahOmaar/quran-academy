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
  if (errors.length) throw new Error('Live page runtime errors: ' + JSON.stringify(errors));
  fs.writeFileSync(path.join(out, 'live-home-390.json'), JSON.stringify({ origin, status: response.status(), scriptBundles, arabic, english, errors }, null, 2));
  console.log('LIVE 390 PROOF PASS', { origin, status: response.status(), scriptBundles, arabic, english });
} finally {
  await page.close();
  await browser.close();
}
