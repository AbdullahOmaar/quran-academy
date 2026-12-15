import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const origin = process.env.LIVE_VISUAL_BASE_URL || 'https://wirdacademy.pages.dev';
const out = path.resolve('artifacts/live-home-desktop-english');
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', error => errors.push(error.message));

try {
  const response = await page.goto(origin, { waitUntil: 'networkidle', timeout: 45000 });
  if (!response || response.status() !== 200) throw new Error('Live homepage did not return HTTP 200: ' + response?.status());
  await page.locator('.landing-copy h1').waitFor({ state: 'visible' });
  await page.waitForFunction(() => document.documentElement.lang === 'ar' && document.documentElement.dir === 'rtl');
  await page.locator('.public-language-toggle').click();
  await page.waitForFunction(() => document.documentElement.lang === 'en' && document.documentElement.dir === 'ltr' && document.body.dir === 'ltr');
  const metrics = await page.evaluate(() => ({
    viewport: innerWidth,
    documentWidth: document.documentElement.scrollWidth,
    bodyWidth: document.body.scrollWidth,
    lang: document.documentElement.lang,
    dir: document.documentElement.dir,
    bodyDir: document.body.dir,
    heading: document.querySelector('.landing-copy h1')?.textContent?.trim()
  }));
  if (metrics.viewport !== 1440 || metrics.documentWidth > 1440 || metrics.bodyWidth > 1440 ||
      metrics.lang !== 'en' || metrics.dir !== 'ltr' || metrics.bodyDir !== 'ltr' ||
      !metrics.heading?.includes('Your Quran journey')) {
    throw new Error('Live desktop English homepage assertion failed: ' + JSON.stringify(metrics));
  }
  if (errors.length) throw new Error('Live desktop homepage runtime errors: ' + JSON.stringify(errors));
  await page.screenshot({ path: path.join(out, 'live-home-en-desktop-1440.png'), fullPage: true });
  fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify({
    status: 'passed',
    origin,
    httpStatus: response.status(),
    metrics,
    runtimeErrors: errors,
    scope: 'public homepage only; authenticated role routes are verified separately with owner-managed demo credentials'
  }, null, 2));
  console.log('LIVE DESKTOP ENGLISH HOMEPAGE PASS', { origin, httpStatus: response.status(), metrics });
} finally {
  await page.close();
  await browser.close();
}
