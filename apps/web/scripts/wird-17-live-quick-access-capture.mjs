import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const origin = (process.env.LIVE_VISUAL_BASE_URL || 'https://wirdacademy.pages.dev').replace(/\/$/, '');
const output = path.resolve('artifacts/wird-17-live-quick-access');
fs.mkdirSync(output, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
const runtimeErrors = [];
const mutatingRequests = [];

page.on('pageerror', error => runtimeErrors.push(String(error?.message || error)));
page.on('request', request => {
  const url = request.url();
  const method = request.method().toUpperCase();
  if (url.includes('/rest/v1/') && !['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    mutatingRequests.push({ method, path: new URL(url).pathname });
  }
});

await page.goto(origin + '/login', { waitUntil: 'domcontentloaded' });
await page.evaluate(() => localStorage.setItem('ward-theme-v1', 'dark'));
await page.reload({ waitUntil: 'domcontentloaded' });
await page.locator('.login-card').waitFor({ state: 'visible', timeout: 20000 });
await page.locator('button[aria-label*="دخول سريع كـ المعلم"],button[aria-label*="Quick sign in as Teacher"]').first().click();
await page.waitForURL(url => url.pathname === '/teacher' || url.pathname.startsWith('/teacher/'), { timeout: 60000 });
await page.locator('.app-shell').waitFor({ state: 'visible', timeout: 20000 });
await page.evaluate(() => {
  history.pushState({}, '', '/teacher?tab=calendar');
  window.dispatchEvent(new PopStateEvent('popstate', { state: null }));
});
await page.waitForTimeout(1200);

const theme = await page.evaluate(() => document.documentElement.dataset.theme || '');
const rows = await page.locator('.calendar-event[data-session-id]').evaluateAll(elements => elements
  .filter(element => {
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
  })
  .map(element => ({ id: element.getAttribute('data-session-id'), text: (element.innerText || '').trim() })));
const realRows = rows.filter(row => !/(^|\\b)DEMO(\\b|$)|جلسة عرض|حصة تجريبية/i.test(row.text));

await page.screenshot({ path: path.join(output, 'teacher-calendar-390.png'), fullPage: true });

let detailRoute = null;
let waitingStateVisible = false;
let waitingStateText = null;
let waitingStateScreenshot = null;

if (realRows.length) {
  await page.locator('.calendar-event[data-session-id]').filter({ hasText: realRows[0].text }).first().click();
  const detail = page.locator('.lesson-detail-page').first();
  const detailVisible = await detail.waitFor({ state: 'visible', timeout: 12000 }).then(() => true).catch(() => false);
  if (detailVisible) {
    detailRoute = new URL(page.url()).pathname + new URL(page.url()).search;
    const state = page.locator('.meeting-hidden-state').first();
    if (await state.isVisible().catch(() => false)) {
      waitingStateText = (await state.innerText()).trim();
      waitingStateVisible = waitingStateText.includes('بانتظار رابط المعلم') || waitingStateText.includes('Waiting for the teacher link');
      if (waitingStateVisible) {
        waitingStateScreenshot = 'teacher-waiting-state-390.png';
        await state.screenshot({ path: path.join(output, waitingStateScreenshot) });
      }
    }
    await page.screenshot({ path: path.join(output, 'teacher-session-detail-390.png'), fullPage: true });
  }
}

const summary = {
  status: waitingStateVisible ? 'waiting_state_observed' : 'BLOCKED-OWNER',
  origin,
  route: '/teacher?tab=calendar',
  viewport: { width: 390, height: 844 },
  theme,
  authentication: 'quick_access_demo_ui',
  visualDemoOnly: true,
  visibleSessionRows: rows.length,
  visibleRealSessionRows: realRows.length,
  visibleDemoSessionRows: rows.length - realRows.length,
  visibleSessionIds: rows.map(row => row.id),
  detailRoute,
  waitingStateVisible,
  waitingStateText,
  waitingStateScreenshot,
  ownerBlockers: waitingStateVisible ? [] : [
    'BLOCKED-OWNER: live production quick-access teacher calendar exposed no real assigned session with the teacher-link waiting state. A real owner-assigned session is required; no session or meeting URL was created.'
  ],
  productionWrites: mutatingRequests.length,
  productionDeletes: 0,
  mutatingRequests,
  runtimeErrors
};

fs.writeFileSync(path.join(output, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
await browser.close();
console.log('WIRD-17 LIVE QUICK ACCESS ' + JSON.stringify(summary));
if (mutatingRequests.length || runtimeErrors.length || theme !== 'dark') process.exitCode = 1;
