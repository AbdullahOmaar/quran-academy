import { waitForSupabaseAuthSuccess } from './live-auth-retry.mjs';
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const origin = (process.env.LIVE_VISUAL_BASE_URL || process.env.VISUAL_BASE_URL || 'https://wirdacademy.pages.dev').replace(/\/$/, '');
const output = path.resolve('artifacts/live-bottom-nav-end-scroll-390');
const visualDemoOnly = process.env.VISUAL_DEMO_ONLY === 'true';
const readOnlyPostgrestRpcPaths = new Set(['/rest/v1/rpc/academy_visible_people']);
fs.mkdirSync(output, { recursive: true });
const roles = ['student', 'teacher', 'admin'].map(key => ({
  key,
  route: '/' + key,
  email: process.env['LIVE_DEMO_' + key.toUpperCase() + '_EMAIL']?.trim(),
  password: process.env['LIVE_DEMO_' + key.toUpperCase() + '_PASSWORD']
}));
const missing = roles.flatMap(role => [
  !role.email && 'LIVE_DEMO_' + role.key.toUpperCase() + '_EMAIL',
  !role.password && 'LIVE_DEMO_' + role.key.toUpperCase() + '_PASSWORD'
].filter(Boolean));
if (!visualDemoOnly && missing.length) throw new Error('Authenticated end-scroll proof requires existing role credentials: ' + missing.join(', '));

const browser = await chromium.launch({ headless: true });
const results = [];
const failures = [];
try {
  for (const role of roles) {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 1,
      isMobile: true,
      hasTouch: true
    });
    const page = await context.newPage();
    page.setDefaultTimeout(20000);
    const runtimeErrors = [];
    const mutatingDataRequests = [];
    const readOnlyPostgrestRequests = [];
    page.on('pageerror', error => runtimeErrors.push(error.message));
    page.on('request', request => {
      const method = request.method().toUpperCase();
      const path = new URL(request.url()).pathname;
      // PostgREST RPCs use POST even for SQL STABLE SELECT functions. Allow only this exact read-only directory RPC.
      const isReadOnlyPostgrestRpc = method === 'POST' && readOnlyPostgrestRpcPaths.has(path);
      if (isReadOnlyPostgrestRpc) {
        readOnlyPostgrestRequests.push({ method, path });
      } else if (path.startsWith('/rest/v1/') && !['GET', 'HEAD', 'OPTIONS'].includes(method)) {
        mutatingDataRequests.push({ method, path });
      }
    });
    try {
      await page.goto(origin + '/login', { waitUntil: 'domcontentloaded' });
      await page.locator('.login-card').waitFor({ state: 'visible' });
      let loginIdentity;
      if (!visualDemoOnly && role.email && role.password) {
        await page.locator('.login-card input[type="email"]').fill(role.email);
        await page.locator('.login-card input[type="password"]').fill(role.password);
        const response = await waitForSupabaseAuthSuccess(
          page,
          () => page.locator('.login-card').evaluate(form => form.requestSubmit()),
          { role: role.key, timeoutMs: 30000, maxAttempts: 5 }
        );
        if (!response || response.status() !== 200) {
          throw new Error(role.key + ' authentication did not return HTTP 200');
        }
        const auth = await response.json();
        if (!auth?.user?.id || String(auth.user.email || '').toLowerCase() !== role.email.toLowerCase()) {
          throw new Error(role.key + ' authenticated identity mismatch');
        }
        await page.waitForURL(url => url.pathname === role.route || url.pathname.startsWith(role.route + '/'), { timeout: 60000 });
        loginIdentity = { userId: auth.user.id, mode: 'authenticated_supabase' };
      } else {
        const label = role.key === 'student' ? 'الطالب' : role.key === 'teacher' ? 'المعلم' : 'الأدمن';
        await page.locator('.demo-access button').filter({ hasText: label }).first().click();
        await page.waitForURL(url => url.pathname === role.route || url.pathname.startsWith(role.route + '/'), { timeout: 60000 });
        loginIdentity = { userId: null, mode: 'demo_ui_only_BLOCKED_OWNER' };
      }
      await page.locator('.app-shell').waitFor({ state: 'visible' });
      await page.locator('.app-main').waitFor({ state: 'visible' });
      await page.waitForFunction(() => {
        const link = document.getElementById('internal-nusuk-theme');
        const loader = document.querySelector('.academy-loader');
        const state = document.querySelector('.workspace-state');
        const settled = node => !node || getComputedStyle(node).display === 'none' ||
          getComputedStyle(node).visibility === 'hidden' || getComputedStyle(node).opacity === '0';
        return Boolean(link && link.media === 'all' && link.sheet) && settled(loader) && settled(state);
      }, null, { timeout: 60000 });
      await page.evaluate(async () => {
        await document.fonts?.ready;
        await Promise.all([...document.images].map(image => image.complete ? Promise.resolve() :
          new Promise(resolve => { image.addEventListener('load', resolve, { once: true }); image.addEventListener('error', resolve, { once: true }); })));
      });
      await page.waitForTimeout(250);

      const before = await page.evaluate(() => ({
        viewportWidth: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        bodyWidth: document.body.scrollWidth,
        documentHeight: document.documentElement.scrollHeight,
        viewportHeight: window.innerHeight
      }));
      if (before.documentWidth > 390 || before.bodyWidth > 390) {
        throw new Error(role.key + ' horizontal overflow at 390px: ' + JSON.stringify(before));
      }

      await page.evaluate(() => {
        const root = document.scrollingElement || document.documentElement;
        root.scrollTo({ top: root.scrollHeight, behavior: 'instant' });
      });
      await page.waitForTimeout(250);
      const geometry = await page.evaluate(() => {
        const root = document.scrollingElement || document.documentElement;
        const main = document.querySelector('.app-main');
        const nav = document.querySelector('.mobile-bottom-nav');
        const navRect = nav?.getBoundingClientRect();
        const visible = element => {
          const rect = element.getBoundingClientRect();
          const style = getComputedStyle(element);
          return rect.width > 0 && rect.height > 0 && style.display !== 'none' &&
            style.visibility !== 'hidden' && Number(style.opacity || 1) > 0.01 &&
            !['fixed', 'sticky', 'absolute'].includes(style.position) &&
            !element.closest('.mobile-bottom-nav');
        };
        // Measure terminal visible content, not a parent layout box whose bottom includes nav clearance padding.
        const content = main ? [...main.querySelectorAll('*')].filter(element =>
          element.childElementCount === 0 &&
          (element.innerText || element.textContent || '').trim().length > 0 &&
          visible(element)
        ).map(element => {
          const rect = element.getBoundingClientRect();
          return { tag: element.tagName.toLowerCase(), className: typeof element.className === 'string' ? element.className.slice(0, 100) : '', text: (element.innerText || element.textContent || '').trim().slice(0, 80), top: rect.top, bottom: rect.bottom };
        }).filter(item => item.bottom > 0).sort((a, b) => b.bottom - a.bottom)[0] : null;
        const maxScrollY = Math.max(0, root.scrollHeight - window.innerHeight);
        return {
          viewport: { width: window.innerWidth, height: window.innerHeight },
          document: { width: root.scrollWidth, height: root.scrollHeight },
          scrollY: window.scrollY,
          maxScrollY,
          atDocumentEnd: Math.abs(window.scrollY - maxScrollY) <= 2,
          bottomNav: navRect ? { visible: navRect.width > 0 && navRect.height > 0, top: navRect.top, bottom: navRect.bottom, height: navRect.height, position: getComputedStyle(nav).position } : null,
          lastInFlowContent: content,
          clearancePx: navRect && content ? Number((navRect.top - content.bottom).toFixed(2)) : null
        };
      });
      if (!geometry.atDocumentEnd) throw new Error(role.key + ' did not reach document end: ' + JSON.stringify(geometry));
      if (!geometry.bottomNav?.visible || geometry.bottomNav.position !== 'fixed') {
        throw new Error(role.key + ' fixed bottom navigation missing: ' + JSON.stringify(geometry.bottomNav));
      }
      if (!geometry.lastInFlowContent || geometry.clearancePx < 0) {
        throw new Error(role.key + ' final in-flow content is hidden behind bottom navigation: ' + JSON.stringify(geometry));
      }
      if (mutatingDataRequests.length) {
        throw new Error(role.key + ' attempted production data writes during read-only proof: ' + JSON.stringify(mutatingDataRequests));
      }
      if (runtimeErrors.length) throw new Error(role.key + ' runtime errors: ' + JSON.stringify(runtimeErrors));

      const screenshot = role.key + '-390-end-of-scroll.png';
      await page.screenshot({ path: path.join(output, screenshot), fullPage: false });
      const result = {
        role: role.key,
        status: 'passed',
        origin,
        authenticated: loginIdentity.mode === 'authenticated_supabase',
        authentication: loginIdentity.mode,
        userId: loginIdentity.userId,
        viewport: '390x844',
        screenshot,
        geometry,
        mutatingDataRequests,
        readOnlyPostgrestRequests,
        runtimeErrors
      };
      results.push(result);
      fs.writeFileSync(path.join(output, role.key + '-390-end-of-scroll.json'), JSON.stringify(result, null, 2) + '\n');
      console.log('PASS bottom-nav end-scroll ' + JSON.stringify(result));
    } catch (error) {
      failures.push(role.key + ': ' + error.message);
      console.error('FAIL bottom-nav end-scroll ' + role.key + ': ' + error.message);
    } finally {
      await context.close();
    }
  }
  const summary = {
    status: failures.length === 0 && results.length === 3 ? 'passed' : 'failed',
    origin,
    expectedViewport: { width: 390, height: 844 },
    scope: visualDemoOnly ? 'candidate_preview_ui_only' : 'authenticated_read_only',
    authenticatedRoleSessions: visualDemoOnly ? 'BLOCKED-OWNER' : 'authenticated_supabase',
    roles: results,
    readOnlyPostgrestRequests: results.flatMap(result => result.readOnlyPostgrestRequests.map(request => ({ role: result.role, ...request }))),
    failures
  };
  fs.writeFileSync(path.join(output, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
  if (summary.status !== 'passed') throw new Error('Bottom navigation end-scroll proof failed: ' + failures.join(' | '));
  console.log('PASS all three role views retain final content above the fixed bottom navigation at 390px; auth=' + (visualDemoOnly ? 'BLOCKED-OWNER preview fixture' : 'authenticated read-only') + '.');
} finally {
  await browser.close();
}
