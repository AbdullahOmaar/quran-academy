import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const origin = process.env.WIRD_PREVIEW_URL || 'http://127.0.0.1:4173';
const out = join(process.cwd(), 'artifacts', 'teacher-calendar');
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true });
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.goto(origin + '/login', { waitUntil: 'domcontentloaded' });
  await page.locator('input[type="email"]').fill('ahmed@ward.demo');
  await page.locator('input[type="password"]').fill('ward123');
  await page.locator('button[type="submit"]').click();
  await page.waitForURL(url => url.pathname === '/teacher' || url.pathname === '/teacher/');
  await page.goto(origin + '/teacher?tab=calendar', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.class-row');
  await page.evaluate(() => {
    const key = 'ward-sessions-v1';
    const rows = JSON.parse(localStorage.getItem(key) || '[]');
    rows.push({ id:'fixture-missing-session-metadata', student:'مريم علي', studentId:'s2',
      teacher:'الشيخ أحمد عبد الرحمن', teacherId:'t1', date:new Date().toISOString().slice(0,10),
      time:'10:00', status:'planned', mode:'in_person' });
    localStorage.setItem(key, JSON.stringify(rows));
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  const arRow = page.locator('.class-row').filter({ hasText: 'حصة بدون عنوان' });
  await arRow.waitFor();
  const arText = await arRow.innerText();
  if (!arText.includes('المدة غير محددة') || /undefined|null/.test(arText)) throw new Error('Arabic fallback failed: '+arText);
  await page.screenshot({ path: join(out,'teacher-calendar-ar-390.png'), fullPage: true });

  // Keep the malformed-session fixture in the same live page while switching locale.
  // Reloading here rehydrates the seeded demo store and can discard this test-only row.
  await page.locator('.top-translate-toggle').click();
  await page.waitForFunction(() => document.documentElement.lang === 'en' && document.documentElement.dir === 'ltr');
  const enRow = page.locator('.class-row').filter({ hasText: 'Untitled class' });
  await enRow.waitFor({ state: 'visible' });
  const enText = await enRow.innerText();
  if (!enText.includes('Duration not set') || /undefined|null/.test(enText)) throw new Error('English fallback failed: '+enText);
  await page.screenshot({ path: join(out,'teacher-calendar-en-390.png'), fullPage: true });

  await page.locator('.top-avatar-button').click();
  await page.locator('#academy-drawer .theme-mode-control').click();
  await page.locator('body[data-theme="dark"]').waitFor();
  await page.locator('#academy-drawer .close-side').click();
  await page.locator('#academy-drawer').waitFor({ state: 'hidden' });
  const darkText = await page.locator('.class-row').filter({ hasText: 'Untitled class' }).innerText();
  if (!darkText.includes('Duration not set') || /undefined|null/.test(darkText)) throw new Error('Dark fallback failed: '+darkText);
  await page.screenshot({ path: join(out,'teacher-calendar-en-dark-390.png'), fullPage: true });
  console.log('PASS: malformed teacher session metadata has localized 390px AR/EN/dark evidence.');
} finally { await browser.close(); }
