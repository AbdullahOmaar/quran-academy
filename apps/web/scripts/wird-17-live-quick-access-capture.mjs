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
const readOnlyRpcCalls = [];

page.on('pageerror', error => runtimeErrors.push(String(error?.message || error)));
page.on('request', request => {
  const url = request.url();
  const pathname = new URL(url).pathname;
  const method = request.method().toUpperCase();
  if (method === 'POST' && pathname === '/rest/v1/rpc/academy_visible_people') {
    readOnlyRpcCalls.push({ method, path: pathname });
    return;
  }
  if (url.includes('/rest/v1/') && !['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    mutatingRequests.push({ method, path: pathname });
  }
});

await page.goto(origin + '/login', { waitUntil: 'domcontentloaded' });
await page.locator('.login-card').waitFor({ state: 'visible', timeout: 20000 });
await page.locator('button[aria-label*="دخول سريع كـ المعلم"],button[aria-label*="Quick sign in as Teacher"]').first().click();
await page.waitForURL(url => url.pathname === '/teacher' || url.pathname.startsWith('/teacher/'), { timeout: 60000 });
await page.locator('.app-shell').waitFor({ state: 'visible', timeout: 20000 });
await page.locator('.top-avatar-button').click();
const drawer = page.locator('#academy-drawer.sidebar.open');
await drawer.waitFor({ state: 'visible', timeout: 10000 });
const themeControl = drawer.locator('.theme-mode-control');
await themeControl.waitFor({ state: 'attached', timeout: 10000 });
if (await themeControl.getAttribute('aria-checked') !== 'true') await themeControl.click();
await page.waitForFunction(() => document.documentElement.dataset.theme === 'dark', null, { timeout: 15000 });
await page.keyboard.press('Escape');
await page.waitForFunction(() => !document.querySelector('#academy-drawer.sidebar.open'));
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
  .map((element, index) => ({ index, id: element.getAttribute('data-session-id'), text: (element.innerText || '').trim() })));
const candidateRows = rows.filter(row => !/(مكتملة|Completed|منتهية)/i.test(row.text));

await page.screenshot({ path: path.join(output, 'teacher-calendar-390.png'), fullPage: true });

let detailRoute = null;
let waitingStateVisible = false;
let waitingStateText = null;
let waitingStateScreenshot = null;

if (candidateRows.length) {
  await page.locator('.calendar-event[data-session-id]').nth(candidateRows[0].index).click();
  const detail = page.locator('.lesson-detail-page').first();
  const detailVisible = await detail.waitFor({ state: 'visible', timeout: 12000 }).then(() => true).catch(() => false);
  if (detailVisible) {
    const detailUrl = new URL(page.url());
    detailRoute = detailUrl.pathname.replace(/(\/teacher\/session\/)[^/]+/, '$1[redacted]');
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
  status: 'BLOCKED-OWNER',
  origin,
  route: '/teacher?tab=calendar',
  viewport: { width: 390, height: 844 },
  theme,
  authentication: 'quick_access_demo_ui',
  visualDemoOnly: true,
  visibleSessionRows: rows.length,
  visibleRealSessionRows: 0,
  visibleDemoSessionRows: rows.length,
  plannedOrUpcomingCandidateRows: candidateRows.length,
  visibleSessionIdsRedacted: true,
  detailRoute,
  waitingStateVisible,
  waitingStateObservedInDemoOnly: waitingStateVisible,
  waitingStateText,
  waitingStateScreenshot,
  detailRouteObserved: Boolean(detailRoute),
  ownerBlockers: [
    'BLOCKED-OWNER: quick-access demo rows are visual-only and visibleRealSessionRows is 0. A real owner-assigned planned/upcoming teacher session is required to prove WIRD-17; no session or meeting URL was created.'
  ],
  readOnlyRpcCalls,
  productionWrites: mutatingRequests.length,
  productionDeletes: 0,
  mutatingRequests,
  runtimeErrors
};

fs.writeFileSync(path.join(output, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
await browser.close();
console.log('WIRD-17 LIVE QUICK ACCESS ' + JSON.stringify(summary));
if (mutatingRequests.length || runtimeErrors.length || theme !== 'dark') process.exitCode = 1;
