import { waitForSupabaseAuthSuccess } from './live-auth-retry.mjs';
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { clickSpaAndWaitForURL } from './live-spa-navigation.mjs';

const origin = (process.env.VISUAL_BASE_URL || process.env.LIVE_VISUAL_BASE_URL || 'https://wirdacademy.pages.dev').replace(/\/$/, '');
const output = path.resolve(process.env.LIVE_ROLE_SCREEN_OUTPUT_DIR || 'artifacts/live-role-screen-matrix');
fs.mkdirSync(output, { recursive: true });
const visualDemoOnly = process.env.VISUAL_DEMO_ONLY === 'true';
const roles = ['student', 'teacher', 'admin'].map(key => ({
  key,
  route: '/' + key,
  email: process.env['LIVE_DEMO_' + key.toUpperCase() + '_EMAIL']?.trim(),
  password: process.env['LIVE_DEMO_' + key.toUpperCase() + '_PASSWORD']
}));
const missing = roles.flatMap(role => [!role.email && 'LIVE_DEMO_' + role.key.toUpperCase() + '_EMAIL', !role.password && 'LIVE_DEMO_' + role.key.toUpperCase() + '_PASSWORD'].filter(Boolean));
const authBlocked = missing.length > 0;
const viewports = [{ name: 'mobile-390', width: 390, height: 844 }, { name: 'desktop-1440', width: 1440, height: 1000 }];
const browser = await chromium.launch({headless:true});
const evidence = [];
const runtimeErrors = [];

async function login(page, role) {
  await page.goto(origin + '/login', { waitUntil: 'domcontentloaded' });
  await page.locator('.login-card').waitFor({ state: 'visible', timeout: 20000 });
  if (!visualDemoOnly && role.email && role.password) {
    await page.locator('.login-card input[type="email"]').fill(role.email);
    await page.locator('.login-card input[type="password"]').fill(role.password);
    const authRequests = [], authResponses = [], failedAuthRequests = [];
    page.on('request', request => { if (request.url().includes('/auth/v1/token') && request.method() === 'POST') authRequests.push(request.url().split('?')[0]); });
    page.on('response', response => { if (response.url().includes('/auth/v1/token')) authResponses.push({ status: response.status(), url: response.url().split('?')[0] }); });
    page.on('requestfailed', request => { if (request.url().includes('/auth/v1/token')) failedAuthRequests.push(request.failure()?.errorText || 'request failed'); });
    const response = await waitForSupabaseAuthSuccess(page,()=>page.locator('.login-card').evaluate(form=>form.requestSubmit()),{role:role.key,timeoutMs:30000,maxAttempts:5});
    if (!response) throw new Error(role.key + ' Supabase Auth response timed out: ' + JSON.stringify({ authRequests, authResponses, failedAuthRequests }));
    if (response.status() !== 200) throw new Error(role.key + ' Supabase Auth returned HTTP ' + response.status() + '; credentials were not logged.');
    const auth = await response.json();
    if (!auth?.user?.id || String(auth.user.email || '').toLowerCase() !== role.email.toLowerCase()) throw new Error(role.key + ' Supabase Auth identity mismatch.');
    await page.waitForURL(url => url.pathname === role.route || url.pathname.startsWith(role.route + '/'), { timeout: 60000 });
    return { userId: auth.user.id, mode: 'authenticated_supabase' };
  }
  const label = role.key === 'student' ? 'الطالب' : role.key === 'teacher' ? 'المعلم' : 'الأدمن';
  await page.locator('.demo-access button').filter({ hasText: label }).first().click();
  await page.waitForURL(url => url.pathname === role.route || url.pathname.startsWith(role.route + '/'), { timeout: 60000 });
  console.log('BLOCKED-OWNER: ' + role.key + ' is a demo-only UI journey; authenticated role proof remains unavailable.');
  return { userId: null, mode: 'demo_ui_only_BLOCKED_OWNER' };
}
async function ready(page) {
  await page.locator('.app-shell').waitFor({ state: 'visible', timeout: 20000 });
  await page.locator('.app-topbar').waitFor({ state: 'visible', timeout: 20000 });
  await page.locator('.top-avatar-button').waitFor({ state: 'visible', timeout: 10000 });
  await page.waitForFunction(() => {const link=document.getElementById('internal-nusuk-theme');return Boolean(link&&link.media==='all'&&link.sheet);}, null, { timeout: 15000 });
  const waitForReady = () => page.waitForFunction(() => {
    const loader = document.querySelector('.academy-loader');
    const state = document.querySelector('.workspace-state');
    if (state?.classList.contains('is-error')) throw new Error('Authenticated workspace failed to load: ' + (state.innerText || '').slice(0, 300));
    const loaderSettled = !loader || getComputedStyle(loader).display === 'none' || getComputedStyle(loader).visibility === 'hidden' || getComputedStyle(loader).opacity === '0';
    const workspaceSettled = !state || getComputedStyle(state).display === 'none' || getComputedStyle(state).visibility === 'hidden' || getComputedStyle(state).opacity === '0';
    return loaderSettled && workspaceSettled;
  }, null, { timeout: 60000 });
  try { await waitForReady(); } catch (error) {
    if (!/Timeout/.test(String(error?.message || error))) throw error;
    await page.waitForTimeout(1000);
    await page.evaluate(() => window.dispatchEvent(new Event('ward-workspace-refresh')));
    await waitForReady();
  }
}
async function navigateWithinAuthenticatedApp(page, target) {
  const url = new URL(target, origin);
  const path = url.pathname + url.search + url.hash;
  await page.evaluate(nextPath => {
    window.history.pushState({}, '', nextPath);
    window.dispatchEvent(new PopStateEvent('popstate', { state: null }));
  }, path);
  await page.waitForFunction(nextPath =>
    window.location.pathname + window.location.search + window.location.hash === nextPath,
    path, { timeout: 5000 }
  );
}
async function waitForDrawerSettled(page, role, viewport) {
  await page.waitForFunction(() => {
    const drawer = document.querySelector('#academy-drawer.sidebar.open');
    if (!drawer) return false;
    const rect = drawer.getBoundingClientRect();
    const transform = new DOMMatrix(getComputedStyle(drawer).transform);
    const activeTransitions = drawer.getAnimations().filter(animation => animation.playState !== 'finished');
    return Math.abs(transform.m41) < 0.5 && Math.abs(transform.m42) < 0.5 &&
      rect.left >= -1 && rect.right <= window.innerWidth + 1 && activeTransitions.length === 0;
  }, null, { timeout: 10000 }).catch(error => {
    throw new Error(role.key + ' drawer did not finish its 240ms transform before interaction at ' + viewport.name + ': ' + error.message);
  });
}
async function captureOpenDrawer(page, role, viewport) {
  const originRoute = page.url();
  const initialDrawer = page.locator('#academy-drawer');
  if (await initialDrawer.evaluate(element => element.classList.contains('open'))) {
    throw new Error(role.key + ' drawer must be closed on entry.');
  }
  const matrix = [];
  for (const language of ['ar', 'en']) {
    await page.locator('.top-translate-toggle').click();
    await page.getByRole('button', { name: language === 'ar' ? 'العربية' : 'English', exact: true }).click();
    await page.waitForFunction(expected => document.documentElement.lang === expected && document.documentElement.dir === (expected === 'ar' ? 'rtl' : 'ltr'), language);
    for (const theme of ['light', 'dark']) {
      if (await initialDrawer.evaluate(element => element.classList.contains('open'))) {
        await page.keyboard.press('Escape');
        await page.waitForFunction(() => !document.querySelector('#academy-drawer.sidebar.open'));
      }
      await page.locator('.top-avatar-button').click();
      const drawer = page.locator('#academy-drawer.sidebar.open');
      await drawer.waitFor({ state: 'visible', timeout: 10000 });
      await waitForDrawerSettled(page, role, viewport);
      await page.waitForTimeout(300);
      // WIRD-11: inspect the live avatar/photo affordance and open/cancel the native
      // chooser without selecting a file. No storage upload or profile mutation is allowed.
      if (language === 'ar' && theme === 'light') {
        const photoButton = drawer.locator('.drawer-avatar-button');
        const photoInput = drawer.locator('.drawer-photo-input');
        await photoButton.waitFor({ state: 'visible' });
        const accept = await photoInput.getAttribute('accept');
        const expectedAccept = 'image/jpeg,image/png,image/webp,image/avif';
        if (accept !== expectedAccept) throw new Error(role.key + ' drawer photo picker accept contract changed: ' + String(accept) + '; expected ' + expectedAccept);
        const mutations = [];
        const onRequest = request => {
          if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method().toUpperCase())) {
            mutations.push({ method: request.method(), url: new URL(request.url()).pathname });
          }
        };
        page.on('request', onRequest);
        try {
          const chooserPromise = page.waitForEvent('filechooser', { timeout: 5000 });
          await photoButton.click();
          const chooser = await chooserPromise;
          await chooser.setFiles([]);
          await page.waitForTimeout(150);
        } finally {
          page.off('request', onRequest);
        }
        const picker = await photoInput.evaluate(element => ({
          selectedFiles: element.files?.length || 0,
          value: element.value || '',
          accept: element.accept,
          hidden: element.hidden
        }));
        if (picker.selectedFiles !== 0 || picker.value !== '' || mutations.length) {
          throw new Error(role.key + ' avatar picker cancel was not read-only: ' + JSON.stringify({ picker, mutations }));
        }
        const avatarScreenshot = 'drawer-avatar-picker-cancel-' + role.key + '-' + viewport.name + '.png';
        await page.screenshot({ path: path.join(output, avatarScreenshot), fullPage: false });
        const avatarEvidence = {
          role: role.key, action: 'open-native-avatar-picker-and-cancel-empty',
          viewport: viewport.name, width: viewport.width, height: viewport.height,
          productionOrigin: origin, authenticatedMode: 'read-only-account-journey',
          drawerOpenedFromAvatar: true, pickerOpened: true, selection: 'cancelled-empty',
          selectedFiles: 0, uploadRequests: mutations, screenshot: avatarScreenshot,
          uploadAttempted: false, productionWrites: 0, productionDeletes: 0
        };
        evidence.push(avatarEvidence);
        fs.writeFileSync(path.join(output, avatarScreenshot.replace('.png', '.json')), JSON.stringify(avatarEvidence, null, 2) + '\n');
        console.log('LIVE AVATAR PICKER CANCEL ' + JSON.stringify(avatarEvidence));
      }
      const themeControl = drawer.locator('.theme-mode-control');
      const accountThemeKey = await page.evaluate(() => Object.keys(localStorage).find(key => key.startsWith('ward-account-v2:') && key.endsWith(':theme')) || null);
      if (!accountThemeKey) throw new Error(role.key + ' account-scoped theme preference key was not initialized.');
      const reminderControl = drawer.locator('.drawer-tools > button').nth(1);
      await themeControl.waitFor({ state: 'attached' });
      await reminderControl.waitFor({ state: 'attached' });
      const currentTheme = await themeControl.getAttribute('aria-checked');
      if (currentTheme !== (theme === 'dark' ? 'true' : 'false')) await themeControl.click();
      await page.waitForFunction(expected => document.documentElement.dataset.theme === expected && localStorage.getItem(Object.keys(localStorage).find(key => key.startsWith('ward-account-v2:') && key.endsWith(':theme')) || '') === expected, theme);
      const selectedTheme = await themeControl.getAttribute('aria-checked');
      if (selectedTheme !== (theme === 'dark' ? 'true' : 'false')) throw new Error(role.key + ' theme control did not apply ' + theme + '.');

      // Exercise a reversible local preference change, then restore the selected baseline.
      await themeControl.click();
      await page.waitForFunction(expected => document.documentElement.dataset.theme === expected && localStorage.getItem(Object.keys(localStorage).find(key => key.startsWith('ward-account-v2:') && key.endsWith(':theme')) || '') === expected, theme === 'dark' ? 'light' : 'dark');
      await themeControl.click();
      await page.waitForFunction(expected => document.documentElement.dataset.theme === expected && localStorage.getItem(Object.keys(localStorage).find(key => key.startsWith('ward-account-v2:') && key.endsWith(':theme')) || '') === expected, theme);
      if (await themeControl.getAttribute('aria-checked') !== (theme === 'dark' ? 'true' : 'false')) throw new Error(role.key + ' reversible theme preview did not restore its baseline.');

      // Reminder activation is deliberately not exercised: it may request permission or schedule a reminder.
      await drawer.evaluate(element => { element.scrollTop = element.scrollHeight; });
      await page.waitForTimeout(180);
      const controls = await page.evaluate(() => {
        const drawer = document.querySelector('#academy-drawer');
        const visible = element => {
          if (!element) return false;
          const rect = element.getBoundingClientRect(), style = getComputedStyle(element);
          return rect.width > 0 && rect.height > 0 && style.display !== 'none' && style.visibility !== 'hidden';
        };
        const theme = drawer?.querySelector('.theme-mode-control');
        const reminder = drawer?.querySelector('.drawer-tools > button:nth-of-type(2)');
        const nav = document.querySelector('.mobile-bottom-nav');
        return {
          themeVisible: visible(theme),
          reminderVisible: visible(reminder),
          reminderLabel: reminder?.innerText?.trim() || '',
          reminderState: reminder?.querySelector('.drawer-setting-state')?.innerText?.trim() || '',
          drawerScrollHeight: drawer?.scrollHeight || 0,
          drawerClientHeight: drawer?.clientHeight || 0,
          drawerScrollTop: drawer?.scrollTop || 0,
          drawerFitsViewport: Boolean(drawer && drawer.getBoundingClientRect().left >= -1 && drawer.getBoundingClientRect().right <= window.innerWidth + 1),
          bottomNavigationVisible: Boolean(nav && getComputedStyle(nav).display !== 'none' && getComputedStyle(nav).visibility !== 'hidden' && nav.getBoundingClientRect().height > 0)
        };
      });
      if (!controls.themeVisible || !controls.reminderVisible || !controls.drawerFitsViewport) {
        throw new Error(role.key + ' settings controls are missing or clipped in ' + viewport.name + ': ' + JSON.stringify(controls));
      }
      if (!controls.reminderLabel) throw new Error(role.key + ' reminder preference has no accessible visible label.');
      const screenshot = 'drawer-settings-' + role.key + '-' + language + '-' + theme + '-' + viewport.name + '.png';
      await page.screenshot({ path: path.join(output, screenshot), fullPage: false });
      if (language === 'ar' && theme === 'light') {
        const legacyScreenshot = 'drawer-' + role.key + '-' + viewport.name + '.png';
        await page.screenshot({ path: path.join(output, legacyScreenshot), fullPage: false });
      }
      const item = {
        role: role.key, action: 'drawer-settings-reversible-local-preview', language, direction: language === 'ar' ? 'rtl' : 'ltr',
        theme, viewport: viewport.name, width: viewport.width, height: viewport.height, screenshot,
        productionOrigin: origin, authenticatedMode: 'read-only-account-journey',
        drawerOpenedFromAvatar: true, drawerClosedOnEntry: true, themePreviewRestored: true,
        themeStorageAfterRestore: theme, reminderActivation: 'not-exercised-no-permission-or-scheduling',
        ...controls
      };
      matrix.push(item);
      evidence.push(item);
      fs.writeFileSync(path.join(output, screenshot.replace('.png', '.json')), JSON.stringify(item, null, 2) + '\n');
      console.log('LIVE DRAWER SETTINGS ' + JSON.stringify(item));
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('#academy-drawer.sidebar.open'), null, { timeout: 5000 });
      // Keep the explicit close-control contract as a second, independent close path.
      await page.locator('.top-avatar-button').click();
      await page.locator('#academy-drawer.sidebar.open').waitFor({ state: 'visible', timeout: 5000 });
      await waitForDrawerSettled(page, role, viewport);
      await page.locator('#academy-drawer .close-side').click({ force: true });
      await page.waitForFunction(() => {
        const drawer = document.querySelector('#academy-drawer');
        const trigger = document.querySelector('.top-avatar-button');
        return !document.querySelector('#academy-drawer.sidebar.open') &&
          drawer?.getAttribute('aria-hidden') === 'true' &&
          trigger?.getAttribute('aria-expanded') === 'false';
      }, null, { timeout: 8000 }).catch(async error => {
        const actual = await page.evaluate(() => ({
          openClass: document.querySelector('#academy-drawer')?.classList.contains('open') ?? false,
          ariaHidden: document.querySelector('#academy-drawer')?.getAttribute('aria-hidden'),
          ariaExpanded: document.querySelector('.top-avatar-button')?.getAttribute('aria-expanded')
        }));
        throw new Error(role.key + ' explicit drawer close did not settle: ' + JSON.stringify(actual) + '; ' + error.message);
      });
      if (page.url() !== originRoute) throw new Error(role.key + ' closing the drawer changed the current route.');
    }
  }
  if (matrix.length !== 4) throw new Error(role.key + ' expected four locale/theme states per viewport; got ' + matrix.length + '.');
  const matrixFile = 'drawer-settings-' + role.key + '-' + viewport.name + '-summary.json';
  fs.writeFileSync(path.join(output, matrixFile), JSON.stringify({ role: role.key, viewport, states: matrix, count: matrix.length }, null, 2) + '\n');
  console.log('PASS drawer settings matrix ' + role.key + ' ' + viewport.name + ': 4 locale/theme states; reminders not activated.');
}

async function routesFor(page, role, viewport) {
  await page.locator('.top-avatar-button').click();
  const drawer = page.locator('#academy-drawer.sidebar.open');
  await drawer.waitFor({ state: 'visible', timeout: 10000 });
  await waitForDrawerSettled(page, role, { name: 'route-enumeration-' + viewport.name });
  await page.waitForFunction(() => document.querySelector('#academy-drawer.sidebar.open')?.getAttribute('aria-hidden') === 'false' &&
    document.querySelector('#academy-drawer.sidebar.open')?.getBoundingClientRect().width >= 240, null, { timeout: 10000 });
  const hrefs = await drawer.locator('.side-nav a').evaluateAll(nodes => nodes.filter(node => {
    const rect = node.getBoundingClientRect(), style = getComputedStyle(node);
    return rect.width > 0 && rect.height > 0 && style.display !== 'none' && style.visibility === 'visible';
  }).map(node => ({ href: node.href, label: (node.innerText || node.getAttribute('aria-label') || '').trim() })));
  const closeButton = drawer.locator('.close-side');
  await closeButton.waitFor({ state: 'visible', timeout: 5000 });
  await page.locator('#academy-drawer .close-side').click({ force: true });
  try {
    await page.waitForFunction(() => !document.querySelector('#academy-drawer.sidebar.open'), null, { timeout: 10000 });
    await page.waitForFunction(() => document.querySelector('#academy-drawer')?.getAttribute('aria-hidden') === 'true', null, { timeout: 5000 });
  } catch (error) {
    const state = await page.evaluate(() => {
      const panel = document.querySelector('#academy-drawer');
      const close = panel?.querySelector('.close-side');
      const rect = panel?.getBoundingClientRect();
      return {
        className: panel?.className || null,
        ariaHidden: panel?.getAttribute('aria-hidden') || null,
        closeVisible: Boolean(close && getComputedStyle(close).visibility === 'visible' && getComputedStyle(close).display !== 'none'),
        closeDisabled: close instanceof HTMLButtonElement ? close.disabled : null,
        rect: rect ? { left: rect.left, right: rect.right, width: rect.width } : null
      };
    });
    throw new Error('Role navigation drawer did not close after its close control was activated: ' + JSON.stringify(state) + '; ' + error.message);
  }
  const seen = new Set();
  return [{ href: origin + role.route, label: 'Role home' }, ...hrefs].filter(item => {
    const url = new URL(item.href, origin);
    const key = url.pathname + url.search + url.hash;
    if (url.origin !== new URL(origin).origin || !(url.pathname === role.route || url.pathname.startsWith(role.route + '/')) || seen.has(key)) return false;
    seen.add(key); return true;
  });
}
try {
  for (const viewport of viewports) {
    for (const role of roles) {
      const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, deviceScaleFactor: 1 });
      const page = await context.newPage();
      page.setDefaultTimeout(15000);
      page.on('pageerror', error => runtimeErrors.push({ role: role.key, viewport: viewport.name, message: error.message }));
      const auth = await login(page, role);
      await ready(page);
      await captureOpenDrawer(page, role, viewport);
      const routes = await routesFor(page, role, viewport);
      if (!routes.length) throw new Error(role.key + ' has no visible same-role destinations.');
      for (let index = 0; index < routes.length; index++) {
        const route = routes[index];
        await navigateWithinAuthenticatedApp(page, route.href);
        await ready(page);
        if (role.key === 'admin' && viewport.width === 390 && new URL(route.href, origin).searchParams.get('tab') === 'chats') {
          const geometry = await page.evaluate(() => {
            const list = document.querySelector('.admin-chat-list');
            const rows = [...(list?.querySelectorAll('.admin-chat-row') || [])];
            const preview = document.querySelector('.admin-chat-preview');
            const previewMessages = [...(preview?.querySelectorAll('.admin-preview-messages .bubble') || [])];
            const previewEmpty = preview?.querySelector('.admin-preview-messages .empty');
            const note = document.querySelector('.admin-chat-note');
            const empties = [...document.querySelectorAll('.dashboard-content .empty')];
            const empty = empties[0];
            const nav = document.querySelector('.mobile-bottom-nav');
            const title = empty?.querySelector('b'), description = empty?.querySelector('span');
            const rect = empty?.getBoundingClientRect(), navRect = nav?.getBoundingClientRect();
            const visible = node => Boolean(node && getComputedStyle(node).display !== 'none' && getComputedStyle(node).visibility !== 'hidden' && node.getBoundingClientRect().width > 0 && node.getBoundingClientRect().height > 0);
            return {
              chatRows: rows.length,
              emptyCount: empties.length,
              empty: rect ? { top: rect.top, bottom: rect.bottom, height: rect.height } : null,
              nav: navRect ? { top: navRect.top, bottom: navRect.bottom } : null,
              titleVisible: visible(title),
              descriptionVisible: visible(description),
              previewPresent: Boolean(preview),
              previewMessageCount: previewMessages.length,
              previewEmptyVisible: visible(previewEmpty),
              notePresent: Boolean(note)
            };
          });
          if (!geometry.nav?.top) throw new Error('Admin chat route must retain the fixed mobile bottom navigation: ' + JSON.stringify(geometry));
          if (geometry.chatRows > 0 && (geometry.previewEmptyVisible || (geometry.previewPresent && geometry.previewMessageCount === 0))) {
            throw new Error('Admin chat must not render a fixed-height empty preview when the selected student has no messages: ' + JSON.stringify(geometry));
          }
          if (geometry.chatRows === 0 && (geometry.emptyCount !== 1 || !geometry.empty || !geometry.titleVisible || !geometry.descriptionVisible ||
              geometry.previewPresent || geometry.notePresent || geometry.empty.bottom > geometry.nav.top)) {
            throw new Error('Admin chat without students must render one designed empty state above the fixed bottom navigation: ' + JSON.stringify(geometry));
          }
          if (geometry.previewPresent && geometry.previewMessageCount > 0 && !geometry.notePresent) {
            throw new Error('Admin chat moderation context must accompany a populated preview: ' + JSON.stringify(geometry));
          }
          console.log('PASS admin chat empty-preview suppression ' + JSON.stringify(geometry));
        }
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(100);
        const metrics = await page.evaluate(() => {
          const root = document.documentElement;
          const main = document.querySelector('.app-main, main, .dashboard-content');
          const rect = main?.getBoundingClientRect();
          const nav = document.querySelector('.mobile-bottom-nav');
          const navRect = nav?.getBoundingClientRect();
          const alerts = [...document.querySelectorAll('[role="alert"], .error-message, .login-error')].filter(node => node.getBoundingClientRect().width > 0).map(node => (node.innerText || '').trim()).filter(Boolean);
          return {
            viewport: innerWidth, viewportHeight: innerHeight, documentWidth: root.scrollWidth, bodyWidth: document.body.scrollWidth,
            main: rect ? { left: rect.left, right: rect.right, width: rect.width, height: rect.height } : null,
            visibleTextLength: (main?.innerText || document.body.innerText || '').trim().length,
            bottomNav: nav ? { visible: getComputedStyle(nav).display !== 'none' && getComputedStyle(nav).visibility !== 'hidden', top: navRect?.top, bottom: navRect?.bottom } : null,
            alerts
          };
        });
        const screenshot = role.key + '-' + viewport.name + '-' + String(index).padStart(2, '0') + '.png';
        const viewportScreenshot = viewport.width === 390 ? role.key + '-' + viewport.name + '-' + String(index).padStart(2, '0') + '-viewport.png' : null;
        await page.screenshot({ path: path.join(output, screenshot), fullPage: true });
        if (viewportScreenshot) await page.screenshot({ path: path.join(output, viewportScreenshot), fullPage: false });
        const item = { role: role.key, userId: auth.userId, authentication: auth.mode, route: route.href, label: route.label, viewport: viewport.name, screenshot, viewportScreenshot, ...metrics };
        evidence.push(item);
        fs.writeFileSync(path.join(output, screenshot.replace('.png', '.json')), JSON.stringify(item, null, 2) + '\n');
        console.log('LIVE ROLE SCREEN MATRIX ' + JSON.stringify(item));
        if (metrics.viewport !== viewport.width || metrics.documentWidth > viewport.width || metrics.bodyWidth > viewport.width ||
            !metrics.main || metrics.main.left < -1 || metrics.main.right > viewport.width + 1 || metrics.visibleTextLength < 20 ||
            metrics.alerts.some(text => /supabase|postgres|stack trace|exception|internal server error/i.test(text)) ||
            (viewport.width >= 1001 && (Math.abs(metrics.main?.left ?? Infinity) > 1 || Math.abs((metrics.main?.right ?? -Infinity) - viewport.width) > 1))) {
          throw new Error(role.key + ' ' + route.href + ' failed responsive/content/error checks at ' + viewport.name + ': ' + JSON.stringify(metrics));
        }
        if (viewport.width === 390 && (!metrics.bottomNav?.visible || metrics.bottomNav.bottom > viewport.height + 1)) {
          throw new Error(role.key + ' persistent bottom navigation is missing/outside viewport at 390px.');
        }
      }
      if (role.key === 'student' || role.key === 'teacher') {
        const chatRoute = '/' + role.key + '?tab=chat';
        await navigateWithinAuthenticatedApp(page, chatRoute);
        await ready(page);
        await page.locator('.chat-workspace .chat-panel').waitFor({ state: 'visible', timeout: 12000 });
        await page.locator('.chat-workspace .chat-compose').waitFor({ state: 'visible', timeout: 12000 });
        const chatGeometry = await page.evaluate(() => {
          const composer = document.querySelector('.chat-workspace .chat-compose');
          const messages = document.querySelector('.chat-workspace .chat-messages');
          const panel = document.querySelector('.chat-workspace .chat-panel');
          const nav = document.querySelector('.mobile-bottom-nav');
          const route = document.querySelector('.route-transition');
          const composerRect = composer?.getBoundingClientRect();
          const panelRect = panel?.getBoundingClientRect();
          const navRect = nav?.getBoundingClientRect();
          const navVisible = Boolean(nav && getComputedStyle(nav).display !== 'none' && getComputedStyle(nav).visibility !== 'hidden');
          return {
            position: composer ? getComputedStyle(composer).position : null,
            routeTransform: route ? getComputedStyle(route).transform : null,
            composerBottom: composer ? getComputedStyle(composer).bottom : null,
            navHeight: navRect ? innerHeight - navRect.top : null,
            viewportHeight: innerHeight,
            viewport: innerWidth,
            composer: composerRect ? { left: composerRect.left, right: composerRect.right, top: composerRect.top, bottom: composerRect.bottom, width: composerRect.width } : null,
            panelBottom: panelRect?.bottom ?? null,
            panelComposerClearance: composerRect && panelRect ? composerRect.top - panelRect.bottom : null,
            navVisible,
            navTop: navVisible ? navRect?.top ?? null : null,
            bottomClearance: composerRect ? (navVisible ? (navRect?.top ?? innerHeight) - composerRect.bottom : innerHeight - composerRect.bottom) : null,
            messagesOverflowY: messages ? getComputedStyle(messages).overflowY : null
          };
        });
        const expectedClearance = chatGeometry.bottomClearance;
        if (chatGeometry.position !== 'fixed' || chatGeometry.routeTransform !== 'none' || chatGeometry.viewport !== viewport.width ||
            !chatGeometry.composer || chatGeometry.composer.left < -1 || chatGeometry.composer.right > viewport.width + 1 ||
            chatGeometry.messagesOverflowY !== 'auto' || expectedClearance < -1 || expectedClearance > 2 ||
            (viewport.width === 390 && (chatGeometry.panelComposerClearance < -1 || chatGeometry.panelComposerClearance > 48))) {
          throw new Error(role.key + ' Muse-style fixed chat composer geometry failed at ' + viewport.name + ': ' + JSON.stringify(chatGeometry));
        }
        const screenshot = role.key + '-chat-fixed-composer-' + viewport.name + '.png';
        await page.screenshot({ path: path.join(output, screenshot), fullPage: true });
        const item = { role: role.key, userId: auth.userId, authentication: auth.mode, route: chatRoute, action: 'fixed-chat-composer', viewport: viewport.name, screenshot, ...chatGeometry };
        evidence.push(item);
        fs.writeFileSync(path.join(output, screenshot.replace('.png', '.json')), JSON.stringify(item, null, 2) + String.fromCharCode(10));
        console.log('LIVE CHAT COMPOSER ' + JSON.stringify(item));
      }
      if (role.key === 'teacher') {
        await navigateWithinAuthenticatedApp(page, '/teacher?tab=students');
        await ready(page);
        const card = page.locator('.student-profile-card').first();
        await card.waitFor({ state: 'visible' });
        const expectedName = (await card.locator('.student-profile-main b').textContent())?.trim() || '';
        const profileEntry = card.locator('button.student-profile-card-hit');
        await profileEntry.waitFor({ state: 'visible', timeout: 10000 });
        await profileEntry.click({ force: true, position: { x: 18, y: 18 } });
        await page.locator('.fb-profile').waitFor({ state: 'visible' });
        const profileName = (await page.locator('.fb-profile .fb-name-line h2').first().textContent())?.trim() || '';
        if (!expectedName || profileName !== expectedName) throw new Error('Teacher student card did not open the selected real profile: ' + JSON.stringify({ expectedName, profileName }));
        if (await page.locator('.student-profile-view').count()) throw new Error('Obsolete intermediate student profile page is still present.');
        if (await page.locator('.fb-profile .fb-profile-actions:visible').count()) throw new Error('A teacher viewing a student profile must not receive the member edit actions.');
        for (const [tabIndex, tabName] of [[1, 'academic'], [2, 'attendance'], [4, 'social']]) {
          await page.locator('.fb-profile .fb-tabs button').nth(tabIndex).click();
          if (tabName === 'academic') await page.locator('.fb-profile-record-section').first().waitFor({ state: 'visible' });
          if (tabName === 'attendance') await page.locator('.fb-profile-records').waitFor({ state: 'visible' });
          if (tabName === 'social') {
            await page.locator('.fb-social-section').first().waitFor({ state: 'visible' });
            if (await page.locator('.fb-social-section').count() < 3) throw new Error('Student profile must expose posts, introduction video and playlist sections.');
          }
          const screenshot = 'teacher-member-profile-' + tabName + '-' + viewport.name + '.png';
          await page.screenshot({ path: path.join(output, screenshot), fullPage: true });
          const item = { role: 'teacher', action: 'student-card-to-real-profile', profileName, tab: tabName, viewport: viewport.name, screenshot, intermediatePageRemoved: true, readOnly: true };
          evidence.push(item);
          fs.writeFileSync(path.join(output, screenshot.replace('.png', '.json')), JSON.stringify(item, null, 2) + '\n');
          console.log('LIVE MEMBER PROFILE ' + JSON.stringify(item));
        }
        await page.locator('.teacher-member-profile-back').click();
        if (await page.locator('.fb-profile').count()) throw new Error('Teacher profile back action did not return to the student list.');
        if (!(await card.getByRole('button', { name: /إضافة تقييم|Add assessment/ }).isVisible())) throw new Error('Independent Add assessment action disappeared from the student card.');
      }
      if (role.key === 'admin') {
        await navigateWithinAuthenticatedApp(page, '/admin?tab=people');
        await ready(page);
        const card = page.locator('.person-profile-card').first();
        await card.waitFor({ state: 'visible' });
        const expectedName = (await card.locator('.person-profile-main b').textContent())?.trim() || '';
        const profileEntry = card.locator('button.person-profile-card-hit');
        await profileEntry.waitFor({ state: 'visible' });
        if (!(await profileEntry.getAttribute('aria-label'))?.includes(expectedName)) {
          throw new Error('Admin member card full-surface action must identify the selected member: ' + JSON.stringify({ expectedName, label: await profileEntry.getAttribute('aria-label') }));
        }
        await profileEntry.click({force:true,position:{x:18,y:18}});
        await page.locator('.fb-profile').waitFor({ state: 'visible' });
        const profileName = (await page.locator('.fb-profile .fb-name-line h2').first().textContent())?.trim() || '';
        if (!expectedName || profileName !== expectedName) throw new Error('Admin member card did not open the selected real profile: ' + JSON.stringify({ expectedName, profileName }));
        if (await page.locator('.student-profile-view').count()) throw new Error('Obsolete intermediate student profile page is still present.');
        if (await page.locator('.fb-profile .fb-profile-actions:visible').count()) throw new Error('Admin member profile must be read-only.');
        for (const [tabIndex, tabName] of [[1, 'academic'], [2, 'attendance'], [4, 'social']]) {
          await page.locator('.fb-profile .fb-tabs button').nth(tabIndex).click();
          if (tabName === 'academic') await page.locator('.fb-profile-record-section').first().waitFor({ state: 'visible' });
          if (tabName === 'attendance') await page.locator('.fb-profile-records').waitFor({ state: 'visible' });
          if (tabName === 'social') {
            await page.locator('.fb-social-section').first().waitFor({ state: 'visible' });
            if (await page.locator('.fb-social-section').count() < 3) throw new Error('Member profile must expose posts, introduction video and playlist sections.');
          }
          const screenshot = 'admin-member-profile-' + tabName + '-' + viewport.name + '.png';
          await page.screenshot({ path: path.join(output, screenshot), fullPage: true });
          const item = { role: 'admin', action: 'member-card-to-real-profile', profileName, tab: tabName, viewport: viewport.name, screenshot, intermediatePageRemoved: true, readOnly: true };
          evidence.push(item);
          fs.writeFileSync(path.join(output, screenshot.replace('.png', '.json')), JSON.stringify(item, null, 2) + '\n');
          console.log('LIVE MEMBER PROFILE ' + JSON.stringify(item));
        }
        await page.locator('.admin-member-profile-back').click();
        await page.locator('.admin-member-profile').waitFor({ state: 'detached', timeout: 10000 });
        if (await page.locator('.fb-profile').count()) throw new Error('Admin profile back action did not return to the members list.');
        // Returning from the real profile remounts the account list. Reacquire the card
        // and wait for the native details disclosure to expose its email before asserting.
        const restoredCard = page.locator('.person-profile-card').first();
        await restoredCard.waitFor({ state: 'visible', timeout: 10000 });
        const accountActions = restoredCard.locator('.person-profile-actions-disclosure');
        await accountActions.locator(':scope > summary').click();
        await accountActions.waitFor({ state: 'visible', timeout: 5000 });
        await page.waitForFunction(() => {
          const details = document.querySelector('.person-profile-card .person-profile-actions-disclosure');
          return Boolean(details?.open && details.querySelector('.person-username-editor') && details.querySelector('.person-actions'));
        }, null, { timeout: 5000 });
        await restoredCard.locator('.person-username-editor').waitFor({ state: 'visible', timeout: 5000 });
        const independentActions = restoredCard.locator('.person-actions button');
        if (await independentActions.count() < 2) throw new Error('Admin account actions must retain separate enable/disable and copy-email controls.');
        await independentActions.first().waitFor({ state: 'visible', timeout: 5000 });
        if (!(await accountActions.evaluate(element => element.open))) throw new Error('Admin account actions disclosure did not remain open after returning from the profile.');
        // The scoped academy directory intentionally omits email addresses; an empty
        // .person-email node is not a visibility contract. Verify the controls that are
        // actually available without widening the directory RPC or exposing PII.
      }
      await page.locator('.top-avatar-button').click();
      await clickSpaAndWaitForURL(page, page.locator('#academy-drawer .drawer-logout'), '/login', { timeout: 15000 });
      await context.close();
      console.log('PASS authenticated ' + role.key + ' at ' + viewport.name + ': ' + routes.length + ' destinations.');
    }
  }
  if (runtimeErrors.length) throw new Error('Browser runtime errors: ' + JSON.stringify(runtimeErrors));
  const summaryEvidence = evidence.map(item => ({ ...item, authentication: item.authentication || (authBlocked ? 'demo_ui_only_BLOCKED_OWNER' : 'authenticated_supabase') }));
  const summary = { status: 'passed', authentication: authBlocked ? 'BLOCKED-OWNER' : 'authenticated_supabase', missingOwnerSecrets: missing, origin, viewports, roles: roles.map(role => role.key), routeCount: summaryEvidence.length, evidence: summaryEvidence, runtimeErrors, constraints: { adminPricing: 'demo-mode presentation only unless live admin-managed persistence is separately proven', mushafTwoAccountSync: 'BLOCKED-OWNER; not part of this matrix', bottomSheets: 'covered by dedicated bottom-sheet visual and contract tests' } };
  fs.writeFileSync(path.join(output, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
  console.log((authBlocked ? 'UI PASS / AUTH BLOCKED-OWNER: ' : 'PASS authenticated live role matrix: ') + evidence.length + ' route/viewport captures.');
} catch (error) {
  fs.writeFileSync(path.join(output, 'summary.json'), JSON.stringify({ status: 'failed_or_blocked', origin, evidence, runtimeErrors, error: String(error?.stack || error) }, null, 2) + '\n');
  throw error;
} finally {
  await browser.close();
}
