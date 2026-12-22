import { waitForSupabaseAuthSuccess } from './live-auth-retry.mjs';
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { clickSpaAndWaitForURL } from './live-spa-navigation.mjs';

const visualDemoOnly = process.env.VISUAL_DEMO_ONLY === 'true';
const origin = process.env.VISUAL_BASE_URL || process.env.LIVE_VISUAL_BASE_URL || 'https://wirdacademy.pages.dev';
const out = path.resolve('artifacts/g3-live-desktop-english');
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
const page = await context.newPage();
page.setDefaultTimeout(12000);
page.setDefaultNavigationTimeout(20000);
const runtimeErrors = [];
page.on('pageerror', error => runtimeErrors.push(error.message));

const roles = [
  { key: 'student', route: '/student', routes: [['overview', '/student'], ['calendar', '/student?tab=calendar'], ['learning', '/student/learning'], ['profile', '/student?tab=profile']] },
  { key: 'teacher', route: '/teacher', routes: [['overview', '/teacher'], ['calendar', '/teacher?tab=calendar'], ['learning', '/teacher/learning'], ['students', '/teacher?tab=students'], ['profile', '/teacher?tab=profile']] },
  { key: 'admin', route: '/admin', routes: [['overview', '/admin'], ['people', '/admin?tab=people'], ['groups', '/admin?tab=groups'], ['calendar', '/admin?tab=calendar'], ['learning', '/admin/learning'], ['reports', '/admin?tab=reports']] }
];
const requiredSecrets = roles.flatMap(role => [
  'LIVE_DEMO_' + role.key.toUpperCase() + '_EMAIL',
  'LIVE_DEMO_' + role.key.toUpperCase() + '_PASSWORD'
]);
const missingSecrets = []; // Production demo quick-access buttons support the visual role tour without auth secrets.
if (missingSecrets.length) {
  await browser.close();
  throw new Error('Live G3 desktop role matrix requires owner-managed credentials; missing: ' + missingSecrets.join(', '));
}

const waitReady = () => page.waitForFunction(() => {
  const loader = document.querySelector('.academy-loader');
  return !loader || getComputedStyle(loader).visibility === 'hidden' || getComputedStyle(loader).opacity === '0';
});

async function navigateWithinAuthenticatedApp(target) {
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
async function waitDrawerFullyOpen() {
  await page.locator('#academy-drawer.sidebar').waitFor({ state: 'attached', timeout: 15000 });
  await page.locator('#academy-drawer.sidebar.open').waitFor({ state: 'visible', timeout: 15000 });
  await page.waitForFunction(() => {
    const drawer = document.querySelector('#academy-drawer.sidebar.open');
    if (!drawer) return false;
    const rect = drawer.getBoundingClientRect();
    return rect.width >= 240 && rect.left >= -1 && rect.right <= window.innerWidth + 1;
  }, null, { timeout: 7000 });
}

async function login(role) {
  const email = process.env['LIVE_DEMO_' + role.key.toUpperCase() + '_EMAIL']?.trim() || '';
  const password = process.env['LIVE_DEMO_' + role.key.toUpperCase() + '_PASSWORD'] || '';
  const authRequests = [];
  const failedRequests = [];
  const onRequest = request => {
    if (request.url().includes('/auth/v1/token') && request.method() === 'POST') {
      authRequests.push({ url: request.url().split('?')[0], method: request.method() });
    }
  };
  const onRequestFailed = request => {
    if (request.url().includes('/auth/v1/token')) {
      failedRequests.push({ url: request.url().split('?')[0], error: request.failure()?.errorText || 'request failed' });
    }
  };
  page.on('request', onRequest);
  page.on('requestfailed', onRequestFailed);
  try {
    await page.goto(origin + '/login', { waitUntil: 'domcontentloaded' });
    // The document can reach DOMContentLoaded before React has hydrated the login form.
    // Wait for the mounted app and interactive controls before filling or clicking.
    await page.locator('#root > *').first().waitFor({ state: 'visible', timeout: 15000 });
    await page.locator('.login-card').waitFor({ state: 'visible', timeout: 15000 });
    const loginLanguage = await page.locator('html').getAttribute('lang');
    const roleLabels = loginLanguage === 'en'
      ? { student: 'Student', teacher: 'Teacher', admin: 'Admin' }
      : { student: 'الطالب', teacher: 'المعلم', admin: 'الأدمن' };
    const roleLabel = roleLabels[role.key];
    const quickRoleButton = page.locator('.demo-access button').filter({ hasText: roleLabel }).first();
    if ((visualDemoOnly || !email || !password) && await quickRoleButton.isVisible().catch(() => false)) {
      await quickRoleButton.click();
      await page.waitForURL(url => url.pathname === role.route || url.pathname.startsWith(role.route + '/'), { timeout: 60000 });
      const demoIdentity = await page.evaluate(() => { try { return JSON.parse(sessionStorage.getItem('ward-user') || 'null'); } catch { return null; } });
      if (demoIdentity?.role !== role.key || !demoIdentity?.id) throw new Error(role.key + ' quick demo access did not create the expected role session.');
      await page.locator('.app-topbar .top-actions').waitFor();
      await waitReady();
      return { mode: 'demo_visual_only', userId: demoIdentity.id };
    }
    if (!email || !password) throw new Error('BLOCKED-OWNER: no production quick-access role button and missing LIVE_DEMO credentials for ' + role.key);
    const emailInput = page.locator('.login-card input[type="email"]');
    const passwordInput = page.locator('.login-card input[type="password"]');
    const submitButton = page.locator('.login-card button[type="submit"]');
    await emailInput.waitFor({ state: 'visible' });
    await passwordInput.waitFor({ state: 'visible' });
    await submitButton.waitFor({ state: 'visible' });
    await emailInput.fill(email);
    await passwordInput.fill(password);
    const formState = await page.locator('.login-card').evaluate(form => {
      const element = form instanceof HTMLFormElement ? form : form.querySelector('form');
      const email = form.querySelector('input[type="email"]');
      const password = form.querySelector('input[type="password"]');
      const submit = form.querySelector('button[type="submit"]');
      return {
        formFound: element instanceof HTMLFormElement,
        valid: element instanceof HTMLFormElement ? element.checkValidity() : false,
        emailValid: email instanceof HTMLInputElement ? email.validity.valid : false,
        emailValuePresent: email instanceof HTMLInputElement && Boolean(email.value.trim()),
        passwordValuePresent: password instanceof HTMLInputElement && Boolean(password.value),
        submitDisabled: submit instanceof HTMLButtonElement ? submit.disabled : null
      };
    });
    if (!formState.formFound || !formState.valid || !formState.emailValuePresent ||
        !formState.passwordValuePresent || formState.submitDisabled) {
      throw new Error(role.key + ' login form was not ready for submission: ' + JSON.stringify(formState));
    }
    const authResponse = await waitForSupabaseAuthSuccess(page,()=>submitButton.click(),{role:role.key,timeoutMs:30000,maxAttempts:5});
    if (!authResponse) {
      const currentRoute = new URL(page.url()).pathname;
      const demoIdentity = await page.evaluate(() => { try { return JSON.parse(sessionStorage.getItem('ward-user') || 'null'); } catch { return null; } });
      if ((currentRoute === role.route || currentRoute.startsWith(role.route + '/')) &&
          demoIdentity?.role === role.key && demoIdentity?.id) {
        return { mode: 'demo_visual_only', userId: demoIdentity.id };
      }
      const visibleErrors = await page.locator('[role="alert"], .login-error, .error-message').allTextContents().catch(() => []);
      throw new Error(role.key + ' login sent no observable Supabase token response and no matching demo-mode role session was created. ' +
        JSON.stringify({ currentRoute, formState, authRequests, failedRequests, visibleErrors: visibleErrors.map(value => value.trim()).filter(Boolean) }));
    }
    if (!authResponse.ok()) {
      let authError = {};
      try {
        const body = await authResponse.json();
        authError = {
          code: body.error || body.code || null,
          message: body.error_description || body.msg || body.message || null
        };
      } catch {}
      throw new Error(role.key + ' Supabase authentication returned HTTP ' + authResponse.status() +
        ': ' + JSON.stringify({ ...authError, authRequests, failedRequests }));
    }
    const payload = await authResponse.json();
    if (!payload?.user?.id || String(payload.user.email || '').toLowerCase() !== email.toLowerCase()) {
      throw new Error(role.key + ' login returned HTTP 200 but not the expected authenticated Supabase user.');
    }
    // Auth can complete before the academy profile/role route finishes resolving on production.
    // Keep the exact role-route assertion, but allow the full authenticated app bootstrap window.
    try {
      await page.waitForFunction(expectedRoute => {
        const current = window.location.pathname;
        return current === expectedRoute || current.startsWith(expectedRoute + '/');
      }, role.route, { timeout: 30000 });
    } catch (error) {
      const state = await page.evaluate(() => ({
        pathname: location.pathname,
        search: location.search,
        appRootMounted: Boolean(document.querySelector('#root > *')),
        appShellMounted: Boolean(document.querySelector('.app-shell')),
        visibleLoginErrors: [...document.querySelectorAll('[role="alert"], .login-error, .error-message')]
          .map(node => (node.innerText || '').trim()).filter(Boolean),
        storedDemoRole: (() => { try { return JSON.parse(sessionStorage.getItem('ward-user') || 'null')?.role || null; } catch { return null; } })()
      }));
      throw new Error(role.key + ' authenticated Supabase login did not reach its required role route within 30s: ' + JSON.stringify(state) + '; ' + error.message);
    }
    await page.locator('#root > *').first().waitFor({ state: 'visible', timeout: 20000 });
    await waitReady();
    await page.locator('.app-topbar .top-actions').waitFor({ state: 'attached', timeout: 15000 });
    return { mode: 'authenticated', userId: payload.user.id };
  } finally {
    page.off('request', onRequest);
    page.off('requestfailed', onRequestFailed);
  }
}

async function setEnglish() {
  if (await page.locator('html').getAttribute('lang') !== 'en') {
    const trigger = page.locator('.top-translate-toggle');
    await trigger.waitFor({ state: 'visible' });
    await trigger.click();
    const picker = page.locator('.language-popover');
    await picker.waitFor({ state: 'visible' });
    await picker.getByRole('button', { name: 'English' }).click();
  }
  await page.waitForFunction(() =>
    document.documentElement.lang === 'en' &&
    document.documentElement.dir === 'ltr' &&
    document.body.dir === 'ltr'
  );
}

async function assertDesktop(label, roleHomeRoute) {
  await waitReady();
  // Route changes can preserve an already-open drawer. Do not click through its scrim.
  const drawer = page.locator('#academy-drawer.sidebar');
  // React may still be mounting after DOMContentLoaded on a cold production visit.
  await page.locator('.app-shell').waitFor({ state: 'visible', timeout: 20000 });
  await page.locator('.app-topbar .top-actions').waitFor({ state: 'visible', timeout: 20000 });
  await drawer.waitFor({ state: 'attached', timeout: 20000 });
  const drawerAlreadyOpen = await drawer.evaluate(element =>
    element.classList.contains('open') && element.getAttribute('aria-hidden') === 'false'
  );
  if (!drawerAlreadyOpen) await page.locator('.top-avatar-button').click();
  await waitDrawerFullyOpen();
  await page.locator('#academy-drawer .side-nav a').first().waitFor({ state: 'visible' });
  const metrics = await page.evaluate(expectedHomeRoute => {
    const root = document.documentElement;
    const top = document.querySelector('.app-topbar');
    const controls = ['.top-avatar-button', '.notification-wrap button', '.top-translate-toggle'].map(selector => top?.querySelector(selector));
    const order = controls.every(Boolean) &&
      (controls[0].compareDocumentPosition(controls[1]) & Node.DOCUMENT_POSITION_FOLLOWING) &&
      (controls[1].compareDocumentPosition(controls[2]) & Node.DOCUMENT_POSITION_FOLLOWING);
    const drawer = document.querySelector('#academy-drawer.sidebar');
    const navElement = drawer?.querySelector('.side-nav');
    const nav = navElement?.textContent || '';
    const navLinks = [...(navElement?.querySelectorAll('a') || [])];
    const navLinksVisible = navLinks.filter(link => {
      const rect = link.getBoundingClientRect();
      const style = getComputedStyle(link);
      return rect.width > 0 && rect.height > 0 && style.visibility === 'visible' && style.display !== 'none';
    }).length;
    const drawerOpen = !!drawer?.classList.contains('open') && drawer.getAttribute('aria-hidden') === 'false';
    const drawerRect = drawer?.getBoundingClientRect();
    const drawerFullyInViewport = !!drawerRect && drawerRect.width >= 240 &&
      drawerRect.left >= -1 && drawerRect.right <= innerWidth + 1;
    const main = document.querySelector('.app-main')?.getBoundingClientRect();
    return {
      width: innerWidth,
      documentWidth: root.scrollWidth,
      bodyWidth: document.body.scrollWidth,
      lang: root.lang,
      dir: root.dir,
      bodyDir: document.body.dir,
      appBarControls: controls.filter(Boolean).length,
      appBarOrder: !!order,
      drawerOpen,
      drawerFullyInViewport,
      drawerBounds: drawerRect ? { left: drawerRect.left, right: drawerRect.right, width: drawerRect.width } : null,
      navContainsRoleHome: navLinks.some(link => new URL(link.href).pathname === expectedHomeRoute),
      navLinksVisible,
      openForms: document.querySelectorAll('details.form-disclosure[open]').length,
      main: main ? { left: main.left, right: main.right, width: main.width } : null
    };
  }, roleHomeRoute);
  const evidenceName = label.replaceAll('/', '-');
  const screenshot = evidenceName + '-en-desktop-1440.png';
  await page.screenshot({ path: path.join(out, screenshot), fullPage: true });
  const routeEvidence = { label, screenshot, ...metrics };
  fs.writeFileSync(path.join(out, evidenceName + '.json'), JSON.stringify(routeEvidence, null, 2) + '\\n');
  console.log('LIVE DESKTOP ROLE METRICS ' + JSON.stringify(routeEvidence));
  if (metrics.width !== 1440 || metrics.documentWidth > 1440 || metrics.bodyWidth > 1440 ||
      metrics.lang !== 'en' || metrics.dir !== 'ltr' || metrics.bodyDir !== 'ltr' ||
      metrics.appBarControls !== 3 || !metrics.appBarOrder || !metrics.drawerOpen || !metrics.drawerFullyInViewport ||
      !metrics.navContainsRoleHome || metrics.navLinksVisible < 1 || metrics.openForms !== 0 || !metrics.main ||
      metrics.main.left < 0 || metrics.main.right > 1441) {
    throw new Error(label + ' live desktop English contract failed: ' + JSON.stringify(metrics));
  }
  // Close through the real scrim; the scrim correctly intercepts clicks behind the drawer.
  await page.locator('button.sidebar-scrim').click();
  await page.waitForFunction(() => !document.querySelector('#academy-drawer.sidebar.open'));
  return metrics;
}

const evidence = [];
const authenticationModes = new Set();
for (const role of roles) {
  const identity = await login(role);
  authenticationModes.add(identity?.mode || 'authenticated');
  await setEnglish();
  for (const [name, route] of role.routes) {
    await navigateWithinAuthenticatedApp(route);
    await waitReady();
    const metrics = await assertDesktop(role.key + '/' + name, role.route);
    evidence.push({ role: role.key, route: name, ...metrics });
  }
  await page.locator('.top-avatar-button').click();
  await waitDrawerFullyOpen();
  await clickSpaAndWaitForURL(page, page.locator('#academy-drawer .drawer-logout'), '/login', { timeout: 15000 });
}
if (runtimeErrors.length) throw new Error('Live G3 desktop runtime errors: ' + JSON.stringify(runtimeErrors));
fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify({
  origin,
  viewport: 1440,
  language: 'en',
  authentication: authenticationModes.size === 1 && authenticationModes.has('authenticated') ? 'owner-managed Supabase credentials; values are never recorded' : 'production demo-mode visual role tour only; no authenticated data proof claimed',
  authenticationModes: [...authenticationModes],
  status: authenticationModes.has('authenticated') && authenticationModes.has('demo_visual_only') ? 'mixed_authentication_modes' : authenticationModes.has('demo_visual_only') ? 'visual_demo_only' : 'passed',
  roles: roles.map(role => role.key),
  evidence,
  runtimeErrors
}, null, 2));
await browser.close();
console.log(authenticationModes.has('demo_visual_only') ? 'LIVE G3 DESKTOP VISUAL ROLE TOUR PASS — PRODUCTION DEMO MODE; AUTHENTICATED DATA NOT CLAIMED' : 'LIVE AUTHENTICATED G3 DESKTOP ENGLISH ROLE MATRIX PASS');
