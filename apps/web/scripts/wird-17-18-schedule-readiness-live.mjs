import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import { waitForSupabaseAuthSuccess } from './live-auth-retry.mjs';

const productionOrigin = (process.env.LIVE_VISUAL_BASE_URL || 'https://wirdacademy.pages.dev').replace(/\/$/, '');
const visualOrigin = (process.env.VISUAL_BASE_URL || productionOrigin).replace(/\/$/, '');
const expectedCommit = process.env.LIVE_EXPECTED_COMMIT || '';
const expectedBundle = process.env.LIVE_EXPECTED_BUNDLE || '';
const supabaseOrigin = new URL(process.env.VITE_SUPABASE_URL || 'https://xcgyepborwglivrmyyto.supabase.co').origin;
const output = path.resolve('artifacts/wird-17-18-schedule-readiness');
const roles = ['student', 'teacher'];
const viewports = [{ key: '390', width: 390, height: 844 }, { key: '1440', width: 1440, height: 1000 }];
const readOnlyRpcPaths = new Set(['/rest/v1/rpc/academy_visible_people', '/rest/v1/rpc/halaqa_learning_progress']);
const credentials = Object.fromEntries(roles.map(role => [role, {
  email: process.env['LIVE_DEMO_' + role.toUpperCase() + '_EMAIL']?.trim(),
  password: process.env['LIVE_DEMO_' + role.toUpperCase() + '_PASSWORD']
}]));
const missing = roles.flatMap(role => ['email', 'password'].filter(key => !credentials[role][key]).map(key => 'LIVE_DEMO_' + role.toUpperCase() + '_' + key.toUpperCase()));
if (missing.length) throw new Error('Schedule-readiness audit requires existing owner-managed role credentials: ' + missing.join(', '));
if (!/^[0-9a-f]{40}$/i.test(expectedCommit)) throw new Error('LIVE_EXPECTED_COMMIT must be the exact deployed 40-character SHA.');
if (!expectedBundle.startsWith('/assets/')) throw new Error('LIVE_EXPECTED_BUNDLE must be the exact deployed asset path.');
await fs.mkdir(output, { recursive: true });

const runtimeErrors = [];
const blockedMutations = [];
const captures = [];
const rawErrorPattern = /PGRST\d+|PostgREST|permission denied|relation [^\n]{0,80} does not exist|Failed to fetch|NetworkError|TypeError:|SupabaseError/i;

async function verifyDeployment() {
  const versionResponse = await fetch(productionOrigin + '/version.json?__schedule_readiness=' + Date.now(), { cache: 'no-store' });
  if (!versionResponse.ok) throw new Error('Production version.json returned HTTP ' + versionResponse.status);
  const version = await versionResponse.json();
  if (version.sha !== expectedCommit) throw new Error('Production SHA mismatch: ' + version.sha);
  const indexResponse = await fetch(productionOrigin + '/?__schedule_readiness=' + Date.now(), { cache: 'no-store' });
  if (!indexResponse.ok) throw new Error('Production index returned HTTP ' + indexResponse.status);
  const html = await indexResponse.text();
  const bundles = [...html.matchAll(/<script\b[^>]*\bsrc=(['"])(.*?)\1/gi)].map(match => new URL(match[2], productionOrigin).pathname).filter(value => /\.m?js(?:[?#]|$)/i.test(value));
  if (bundles.length !== 1 || bundles[0] !== expectedBundle) throw new Error('Production bundle mismatch: ' + JSON.stringify(bundles));
  const bundleResponse = await fetch(productionOrigin + expectedBundle + '?__schedule_readiness=' + Date.now(), { cache: 'no-store' });
  if (!bundleResponse.ok) throw new Error('Production bundle returned HTTP ' + bundleResponse.status);
  return { deployedSha: version.sha, versionHttpStatus: versionResponse.status, indexHttpStatus: indexResponse.status, bundle: expectedBundle, bundleHttpStatus: bundleResponse.status };
}

async function login(page, role) {
  await page.goto(visualOrigin + '/login', { waitUntil: 'domcontentloaded' });
  await page.locator('.login-card').waitFor({ state: 'visible', timeout: 20000 });
  await page.locator('.login-card input[type="email"]').fill(credentials[role].email);
  await page.locator('.login-card input[type="password"]').fill(credentials[role].password);
  const response = await waitForSupabaseAuthSuccess(page, () => page.locator('.login-card').evaluate(form => form.requestSubmit()), { role, timeoutMs: 30000, maxAttempts: 5 });
  if (!response || response.status() !== 200) throw new Error(role + ' authentication did not return HTTP 200.');
  const auth = await response.json();
  if (!auth?.user?.id || String(auth.user.email || '').toLowerCase() !== credentials[role].email.toLowerCase()) throw new Error(role + ' authenticated identity mismatch.');
  await page.waitForURL(url => url.pathname === '/' + role || url.pathname.startsWith('/' + role + '/'), { timeout: 60000 });
  await page.locator('.app-shell').waitFor({ state: 'visible', timeout: 20000 });
}

async function navigate(page, route) {
  await page.evaluate(next => { history.pushState({}, '', next); window.dispatchEvent(new PopStateEvent('popstate', { state: null })); }, route);
  await page.waitForFunction(expected => location.pathname + location.search === expected, route, { timeout: 15000 });
  await page.locator('.app-shell').waitFor({ state: 'visible', timeout: 20000 });
  await page.waitForTimeout(500);
}

async function capture(page, role, viewport, name, route) {
  await navigate(page, route);
  const screenshot = role + '-' + name + '-' + viewport.key + '.png';
  await page.screenshot({ path: path.join(output, screenshot), fullPage: true });
  const state = await page.evaluate(() => {
    const visible = element => {
      if (!element) return false;
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      return rect.width > 0 && rect.height > 0 && style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity || 1) > 0.01;
    };
    const waiting = [...document.querySelectorAll('[data-schedule-waiting-state]')].filter(visible).map(element => ({
      context: element.getAttribute('data-schedule-waiting-state'),
      role: element.getAttribute('data-schedule-waiting-role'),
      text: (element.innerText || '').replace(/\s+/g, ' ').trim()
    }));
    const text = document.body.innerText || '';
    const nav = document.querySelector('.mobile-bottom-nav');
    const navRect = nav?.getBoundingClientRect();
    return {
      waiting,
      nextClassCards: [...document.querySelectorAll('.compact-focus .compact-focus-line')].filter(visible).length,
      teacherTodayRows: [...document.querySelectorAll('.teacher-today-session')].filter(visible).length,
      calendarRows: [...document.querySelectorAll('.calendar-event[data-session-id]')].filter(visible).length,
      postponementForms: [...document.querySelectorAll('form.admin-form')].filter(visible).length,
      rawBackendLeak: /PGRST\d+|PostgREST|permission denied|relation [^\n]{0,80} does not exist|Failed to fetch|NetworkError|TypeError:|SupabaseError/i.test(text),
      documentWidth: document.documentElement.scrollWidth,
      bodyWidth: document.body.scrollWidth,
      viewportWidth: window.innerWidth,
      bottomNavVisible: Boolean(nav && navRect?.width > 0 && navRect?.height > 0 && navRect.bottom <= window.innerHeight + 1 && getComputedStyle(nav).position === 'fixed'),
      waitingHasLink: [...document.querySelectorAll('[data-schedule-waiting-state] a')].some(visible)
    };
  });
  const result = { role, viewport: viewport.key, width: viewport.width, route, screenshot, ...state };
  captures.push(result);
  await fs.writeFile(path.join(output, screenshot.replace(/\\.png$/, '.json')), JSON.stringify(result, null, 2) + '\\n');
  if (state.rawBackendLeak) throw new Error(role + ' ' + name + ' exposed raw backend text.');
  if (state.documentWidth > viewport.width || state.bodyWidth > viewport.width) throw new Error(role + ' ' + name + ' overflowed ' + viewport.width + 'px.');
  if (state.waitingHasLink) throw new Error(role + ' ' + name + ' exposed a link from a schedule waiting state.');
  if (viewport.width === 390 && !state.bottomNavVisible) throw new Error(role + ' ' + name + ' hid the fixed bottom navigation.');
  return result;
}

const deployment = await verifyDeployment();
const browser = await chromium.launch({ headless: true });
try {
  for (const viewport of viewports) {
    for (const role of roles) {
      const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, deviceScaleFactor: 1 });
      const page = await context.newPage();
      page.on('pageerror', error => runtimeErrors.push(role + ': ' + String(error?.message || error)));
      await page.route('**/*', async route => {
        const request = route.request();
        let url;
        try { url = new URL(request.url()); } catch { return route.continue(); }
        const method = request.method().toUpperCase();
        if (url.origin === supabaseOrigin && url.pathname.startsWith('/rest/v1/') &&
            ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && !readOnlyRpcPaths.has(url.pathname)) {
          blockedMutations.push({ role, method, path: url.pathname });
          return route.abort();
        }
        return route.continue();
      });
      await login(page, role);
      if (role === 'student') {
        const home = await capture(page, role, viewport, 'home', '/student');
        const hasUpcoming = home.nextClassCards > 0;
        if (!hasUpcoming && !home.waiting.some(item => item.context === 'next-class' && item.role === 'student')) throw new Error('Student next-class waiting state is missing at ' + viewport.key + 'px.');
        if (hasUpcoming && home.waiting.some(item => item.context === 'next-class')) throw new Error('Student with an upcoming class received the empty state.');
        const classes = await capture(page, role, viewport, 'classes', '/student?tab=classes');
        if (!hasUpcoming && !classes.waiting.some(item => item.context === 'classes' && item.role === 'student')) throw new Error('Student classes page did not explain the unassigned schedule.');
        if (!hasUpcoming && (!classes.waiting.some(item => item.context === 'postponement' && item.role === 'student') || classes.postponementForms > 0)) throw new Error('Student postponement form appeared without a planned class.');
        const calendar = await capture(page, role, viewport, 'calendar', '/student?tab=calendar');
        if (!hasUpcoming && !calendar.waiting.some(item => item.context === 'calendar' && item.role === 'student')) throw new Error('Student calendar did not explain the missing assignment.');
        if (hasUpcoming && calendar.waiting.some(item => item.context === 'calendar' && item.role === 'student')) throw new Error('Student with an upcoming class received the calendar empty state.');
      } else {
        const home = await capture(page, role, viewport, 'home', '/teacher');
        const hasUpcoming = home.teacherTodayRows > 0 || home.nextClassCards > 0;
        if (!hasUpcoming && !home.waiting.some(item => item.context === 'next-class' && item.role === 'teacher')) throw new Error('Teacher assignment waiting state is missing at ' + viewport.key + 'px.');
        if (hasUpcoming && home.waiting.some(item => item.context === 'next-class')) throw new Error('Teacher with an upcoming class received the empty state.');
        const calendar = await capture(page, role, viewport, 'calendar', '/teacher?tab=calendar');
        if (!hasUpcoming && !calendar.waiting.some(item => item.context === 'calendar' && item.role === 'teacher')) throw new Error('Teacher calendar did not explain the missing assignment.');
      }
      await context.close();
    }
  }
} finally {
  await browser.close();
}
if (blockedMutations.length) throw new Error('Schedule-readiness audit attempted production data mutations: ' + JSON.stringify(blockedMutations));
if (runtimeErrors.length) throw new Error('Schedule-readiness audit emitted runtime errors: ' + JSON.stringify(runtimeErrors));
const summary = {
  status: 'passed',
  scope: 'authenticated_read_only_schedule_readiness',
  deployment,
  visualOrigin,
  captures,
  runtimeErrors,
  blockedMutations,
  productionWrites: 0,
  productionDeletes: 0,
  ownerBlockers: [
    'WIRD-17 still requires an owner-assigned real upcoming teacher session for lesson lifecycle proof.',
    'WIRD-18 still requires the owner-designated postponement session and explicit production-write opt-in for persistence proof.'
  ],
  checkedAt: new Date().toISOString()
};
await fs.writeFile(path.join(output, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
console.log('WIRD-17/18 SCHEDULE READINESS PASS ' + JSON.stringify(summary));
