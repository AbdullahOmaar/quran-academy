import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const origin = (process.env.LIVE_VISUAL_BASE_URL || 'http://127.0.0.1:4173').replace(/\/$/, '');
const output = path.resolve('artifacts/login-production-privacy');
fs.mkdirSync(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const evidence = [];
const errors = [];
try {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 1000 }]) {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
    page.on('pageerror', error => errors.push(error.message));
    const response = await page.goto(origin + '/login', { waitUntil: 'domcontentloaded' });
    if (!response?.ok()) throw new Error('/login returned HTTP ' + response?.status());
    await page.locator('.login-card').waitFor({ state: 'visible', timeout: 15000 });
    const result = await page.evaluate(() => ({
      viewport: innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      bodyWidth: document.body.scrollWidth,
      demoAccessCount: document.querySelectorAll('.demo-access').length,
      quickRoleButtons: document.querySelectorAll('.demo-access button').length,
      heading: document.querySelector('.login-card h2')?.innerText || ''
    }));
    if (result.viewport !== viewport.width || result.documentWidth > viewport.width ||
        result.bodyWidth > viewport.width || result.demoAccessCount !== 0 || result.quickRoleButtons !== 0) {
      throw new Error('Production login privacy failed: ' + JSON.stringify(result));
    }
    const screenshot = 'login-production-privacy-' + viewport.width + '.png';
    await page.screenshot({ path: path.join(output, screenshot), fullPage: true });
    evidence.push({ ...result, status: 'passed', screenshot });
    await page.close();
  }
  if (errors.length) throw new Error('Login runtime errors: ' + JSON.stringify(errors));
  const summary = { status: 'passed', origin, evidence, runtimeErrors: errors };
  fs.writeFileSync(path.join(output, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
  console.log('PRODUCTION LOGIN PRIVACY PASS ' + JSON.stringify(summary));
} finally {
  await browser.close();
}
