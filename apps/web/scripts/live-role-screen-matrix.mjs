import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const origin = process.env.LIVE_VISUAL_BASE_URL || 'https://wirdacademy.pages.dev';
const out = path.resolve('artifacts/live-role-screen-matrix');
fs.mkdirSync(out, { recursive: true });
const roles = [
  { key: 'student', route: '/student', quick: 'button[aria-label*="دخول سريع كـ الطالب"],button[aria-label*="Quick sign in as Student"]' },
  { key: 'teacher', route: '/teacher', quick: 'button[aria-label*="دخول سريع كـ المعلم"],button[aria-label*="Quick sign in as Teacher"]' },
  { key: 'admin', route: '/admin', quick: 'button[aria-label*="دخول سريع كـ الأدمن"],button[aria-label*="Quick sign in as Admin"]' }
];
const viewports = [{ name: 'mobile-390', width: 390, height: 844 }, { name: 'desktop-1440', width: 1440, height: 1000 }];
const browser = await chromium.launch({ headless: true });
const evidence = [];
const runtimeErrors = [];

async function waitReady(page) {
  await page.locator('.app-topbar .top-actions').waitFor({ state: 'visible', timeout: 15000 });
  await page.waitForFunction(() => {
    const loader = document.querySelector('.academy-loader');
    return !loader || getComputedStyle(loader).visibility === 'hidden' || getComputedStyle(loader).opacity === '0';
  }, null, { timeout: 15000 });
}

async function login(page, role) {
  await page.goto(origin + '/login', { waitUntil: 'domcontentloaded' });
  await page.locator('.login-card').waitFor({ state: 'visible', timeout: 15000 });
  const quick = page.locator(role.quick).first();
  if (!(await quick.isVisible().catch(() => false))) {
    throw new Error('BLOCKED-OWNER: production quick-access button is unavailable for ' + role.key + '; authenticated credentials are not supplied to this audit.');
  }
  await quick.click();
  await page.waitForURL(url => url.pathname === role.route || url.pathname.startsWith(role.route + '/'), { timeout: 12000 });
  const identity = await page.evaluate(() => {
    try { return JSON.parse(sessionStorage.getItem('ward-user') || 'null'); } catch { return null; }
  });
  if (identity?.role !== role.key || !identity?.id) throw new Error('Role quick access did not establish the expected ' + role.key + ' session.');
  await waitReady(page);
  return { mode: 'demo_visual_only', role: identity.role };
}

async function discoverRoutes(page, role) {
  await page.locator('.top-avatar-button').click();
  const drawer = page.locator('#academy-drawer.sidebar.open');
  await drawer.waitFor({ state: 'visible', timeout: 7000 });
  const links = await drawer.locator('.side-nav a').evaluateAll(nodes => nodes
    .filter(node => {
      const r = node.getBoundingClientRect();
      const s = getComputedStyle(node);
      return r.width > 0 && r.height > 0 && s.display !== 'none' && s.visibility === 'visible';
    })
    .map(node => ({ href: node.href, label: (node.innerText || node.getAttribute('aria-label') || '').trim() }))
    .filter(item => item.href));
  await page.locator('button.sidebar-scrim').click();
  await page.waitForFunction(() => !document.querySelector('#academy-drawer.sidebar.open'));
  const candidates = [{ href: origin + role.route, label: 'الرئيسية / Overview' }, ...links];
  const seen = new Set();
  return candidates.filter(item => {
    const url = new URL(item.href, origin);
    if (url.origin !== new URL(origin).origin) return false;
    if (!(url.pathname === role.route || url.pathname.startsWith(role.route + '/'))) return false;
    const key = url.pathname + url.search + url.hash;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).map(item => ({ href: item.href, label: item.label || new URL(item.href).pathname }));
}

for (const viewport of viewports) {
  const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  page.on('pageerror', error => runtimeErrors.push({ viewport: viewport.name, message: error.message }));
  for (const role of roles) {
    const auth = await login(page, role);
    const routes = await discoverRoutes(page, role);
    if (!routes.length) throw new Error('No visible same-role navigation routes were discovered for ' + role.key + ' at ' + viewport.name);
    for (const route of routes) {
      await page.goto(route.href, { waitUntil: 'domcontentloaded' });
      await waitReady(page);
      const metrics = await page.evaluate(() => {
        const root = document.documentElement;
        const main = document.querySelector('.app-main, main, .dashboard-content');
        const rect = main?.getBoundingClientRect();
        const nav = document.querySelector('.mobile-bottom-nav');
        const navRect = nav?.getBoundingClientRect();
        const visibleText = (main?.innerText || document.body.innerText || '').trim();
        const alerts = [...document.querySelectorAll('[role="alert"], .error-message, .login-error')]
          .filter(node => node.getBoundingClientRect().width > 0)
          .map(node => (node.innerText || '').trim()).filter(Boolean);
        return {
          viewport: innerWidth,
          viewportHeight: innerHeight,
          documentWidth: root.scrollWidth,
          bodyWidth: document.body.scrollWidth,
          main: rect ? { left: rect.left, right: rect.right, width: rect.width, height: rect.height } : null,
          visibleTextLength: visibleText.length,
          bottomNav: nav ? { visible: getComputedStyle(nav).display !== 'none' && getComputedStyle(nav).visibility !== 'hidden', top: navRect?.top, bottom: navRect?.bottom } : null,
          openSheets: document.querySelectorAll('details.form-disclosure[open], .profile-edit-bottom-sheet:visible').length,
          alerts
        };
      });
      const screenshot = role.key + '-' + viewport.name + '-' + routes.indexOf(route).toString().padStart(2, '0') + '.png';
      await page.screenshot({ path: path.join(out, screenshot), fullPage: true });
      const item = { role: role.key, route: route.href, label: route.label, viewport: viewport.name, authentication: auth.mode, screenshot, ...metrics };
      evidence.push(item);
      fs.writeFileSync(path.join(out, screenshot.replace('.png', '.json')), JSON.stringify(item, null, 2) + '\n');
      console.log('LIVE ROLE SCREEN MATRIX ' + JSON.stringify(item));
      if (metrics.viewport !== viewport.width || metrics.documentWidth > viewport.width || metrics.bodyWidth > viewport.width ||
          !metrics.main || metrics.main.left < -1 || metrics.main.right > viewport.width + 1 ||
          metrics.visibleTextLength < 20 || metrics.alerts.some(text => /supabase|postgres|stack trace|exception|internal server error/i.test(text))) {
        throw new Error(role.key + ' ' + route.href + ' layout/content/error contract failed at ' + viewport.name + ': ' + JSON.stringify(metrics));
      }
      if (viewport.width === 390 && (!metrics.bottomNav?.visible || metrics.bottomNav.bottom > viewport.height + 1)) {
        throw new Error(role.key + ' persistent bottom navigation is missing or outside viewport at 390px on ' + route.href);
      }
    }
    await page.locator('.top-avatar-button').click();
    await page.locator('#academy-drawer .drawer-logout').click();
    await page.waitForURL('**/login', { timeout: 12000 });
    console.log('PASS ' + role.key + ' ' + viewport.name + ': ' + routes.length + ' visible role destinations captured.');
  }
  await context.close();
}
await browser.close();
if (runtimeErrors.length) throw new Error('Runtime errors during live role route matrix: ' + JSON.stringify(runtimeErrors));
const summary = {
  status: 'passed',
  origin,
  authentication: 'production demo-mode visual role tour only; no authenticated production data or permissions proof claimed',
  viewports,
  roles: roles.map(role => role.key),
  routeCount: evidence.length,
  evidence,
  runtimeErrors,
  constraints: {
    adminPricing: 'presentation verified only; do not claim persisted admin edits from demo mode',
    mushafTwoAccountSync: 'unproven; LIVE_DEMO_MUSHAF_SESSION_ID is not asserted by this matrix',
    bottomSheets: 'dedicated Bottom Sheet geometry is covered by bottom-sheet-visual.mjs and admin live sheet CI checks'
  }
};
fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
console.log('PASS live role screen matrix: ' + evidence.length + ' route/viewport captures.');
