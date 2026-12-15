import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const required = [
  'LIVE_DEMO_STUDENT_EMAIL',
  'LIVE_DEMO_STUDENT_PASSWORD',
  'LIVE_DEMO_TEACHER_EMAIL',
  'LIVE_DEMO_TEACHER_PASSWORD',
  'LIVE_DEMO_ADMIN_EMAIL',
  'LIVE_DEMO_ADMIN_PASSWORD'
];
const missing = required.filter(name => !process.env[name]?.trim());
const out = path.resolve('artifacts/live-filled-demo-390');
fs.mkdirSync(out, { recursive: true });

const available = missing.length === 0;
const origin = process.env.LIVE_VISUAL_BASE_URL || 'https://wirdacademy.pages.dev';
let loginScreenshot = null;
let loginMetrics = null;
if (!available) {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
    const response = await page.goto(origin + '/login', { waitUntil: 'domcontentloaded' });
    if (!response?.ok()) throw new Error('Live login page returned HTTP ' + (response?.status() ?? 'no response'));
    loginMetrics = await page.evaluate(() => ({
      lang: document.documentElement.lang,
      dir: document.documentElement.dir,
      viewport: innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      bodyWidth: document.body.scrollWidth,
      title: document.title
    }));
    if (loginMetrics.viewport !== 390 || loginMetrics.documentWidth > 390 || loginMetrics.bodyWidth > 390)
      throw new Error('Live login page overflow at 390px: ' + JSON.stringify(loginMetrics));
    loginScreenshot = 'live-login-missing-owner-secrets-390.png';
    await page.screenshot({ path: path.join(out, loginScreenshot), fullPage: true });
  } finally {
    await browser.close();
  }
}
const evidence = {
  status: available ? 'ready' : 'blocked_owner_secrets',
  authenticatedVerification: available ? 'will_run' : 'not_run',
  origin,
  viewport: 390,
  missingOwnerManagedSecrets: missing,
  loginPage: loginMetrics,
  screenshots: loginScreenshot ? [loginScreenshot] : []
};
fs.writeFileSync(path.join(out, 'preflight.json'), JSON.stringify(evidence, null, 2) + '\n');
if (process.env.GITHUB_OUTPUT) {
  fs.appendFileSync(process.env.GITHUB_OUTPUT, 'available=' + String(available) + '\n');
}
if (available) {
  console.log('LIVE DEMO PREFLIGHT PASS — all required owner-managed secret names are present.');
} else {
  console.log('LIVE DEMO AUTHENTICATED CHECK BLOCKED — missing owner-managed secret names: ' + missing.join(', '));
}
