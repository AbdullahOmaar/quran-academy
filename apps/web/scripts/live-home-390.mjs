import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const origin = process.env.LIVE_VISUAL_BASE_URL || 'https://wirdacademy.pages.dev';
const out = path.resolve('artifacts/live-390');
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', error => errors.push(error.message));

try {
  const response = await page.goto(origin, { waitUntil: 'networkidle', timeout: 45000 });
  if (!response || response.status() !== 200) throw new Error('Live homepage did not return HTTP 200: ' + response?.status());
  await page.locator('.landing-copy h1').waitFor({ state: 'visible' });
  await page.waitForFunction(() => document.documentElement.lang === 'ar' && document.documentElement.dir === 'rtl');
  const scriptBundles = await page.evaluate(() => [...document.querySelectorAll('script[src]')].map(script => new URL(script.src, location.href).pathname.split('/').pop()).filter(Boolean));
  if (!scriptBundles.length || scriptBundles.includes('index-ixRdXVeg.js')) {
    throw new Error('Live deployment must expose a fresh JavaScript entry bundle, not the stale index-ixRdXVeg.js: ' + JSON.stringify(scriptBundles));
  }
  const arabic = await page.evaluate(() => ({
    lang: document.documentElement.lang,
    dir: document.documentElement.dir,
    width: innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    heading: document.querySelector('.landing-copy h1')?.textContent?.trim()
  }));
  if (arabic.width !== 390 || arabic.scrollWidth > 390 || !arabic.heading?.includes('رحلتك مع القرآن')) {
    throw new Error('Live Arabic 390px home assertion failed: ' + JSON.stringify(arabic));
  }
  await page.screenshot({ path: path.join(out, 'live-home-ar-390.png'), fullPage: true });
  await page.locator('.public-language-toggle').click();
  await page.waitForFunction(() => document.documentElement.lang === 'en' && document.documentElement.dir === 'ltr' && document.body.dir === 'ltr');
  const english = await page.evaluate(() => ({
    lang: document.documentElement.lang,
    dir: document.documentElement.dir,
    bodyDir: document.body.dir,
    width: innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    heading: document.querySelector('.landing-copy h1')?.textContent?.trim()
  }));
  if (english.width !== 390 || english.scrollWidth > 390 || !english.heading?.includes('Your Quran journey')) {
    throw new Error('Live English 390px home assertion failed: ' + JSON.stringify(english));
  }
  await page.screenshot({ path: path.join(out, 'live-home-en-390.png'), fullPage: true });
  await page.locator('.public-language-toggle').click();
  await page.waitForFunction(() => document.documentElement.lang === 'ar' && document.documentElement.dir === 'rtl');

  const loginResponse = await page.goto(origin + '/login', { waitUntil: 'networkidle', timeout: 45000 });
  if (!loginResponse || loginResponse.status() !== 200) throw new Error('Live /login did not return HTTP 200: ' + loginResponse?.status());
  await page.locator('.login-card').waitFor({ state: 'visible' });
  const login = await page.evaluate(() => ({
    lang: document.documentElement.lang, dir: document.documentElement.dir,
    width: innerWidth, documentWidth: document.documentElement.scrollWidth,
    bodyWidth: document.body.scrollWidth,
    heading: document.querySelector('.login-card h2')?.textContent?.trim()
  }));
  if (login.width !== 390 || login.documentWidth > 390 || login.bodyWidth > 390) {
    throw new Error('Live /login 390px geometry failed: ' + JSON.stringify(login));
  }
  await page.screenshot({ path: path.join(out, 'live-login-390.png'), fullPage: true });

  const quickButtons = page.locator('.demo-access button');
  const quickCount = await quickButtons.count();
  let quickAccess = { status: quickCount === 0 ? 'not_exposed_in_production' : 'visible', count: quickCount, roles: [] };
  if (quickCount !== 0 && quickCount !== 3) throw new Error('Expected either zero or all three quick demo buttons; found ' + quickCount);
  if (quickCount === 3) {
    const roles = [
      { key: 'student', label: 'الطالب', route: '/student' },
      { key: 'teacher', label: 'المعلم', route: '/teacher' },
      { key: 'admin', label: 'الأدمن', route: '/admin' }
    ];
    for (const role of roles) {
      await page.evaluate(() => sessionStorage.clear());
      await page.goto(origin + '/login', { waitUntil: 'domcontentloaded' });
      const button = page.locator('.demo-access button').filter({ hasText: role.label }).first();
      await button.waitFor({ state: 'visible' });
      await button.click();
      await page.waitForURL(url => url.pathname === role.route || url.pathname.startsWith(role.route + '/'), { timeout: 12000 });
      await page.locator('.app-topbar .top-actions').waitFor({ state: 'visible' });
      const routeMetrics = await page.evaluate(() => ({
        width: innerWidth, documentWidth: document.documentElement.scrollWidth,
        bodyWidth: document.body.scrollWidth, route: location.pathname
      }));
      if (routeMetrics.width !== 390 || routeMetrics.documentWidth > 390 || routeMetrics.bodyWidth > 390) {
        throw new Error('Quick demo ' + role.key + ' route overflowed at 390px: ' + JSON.stringify(routeMetrics));
      }
      await page.screenshot({ path: path.join(out, 'quick-access-' + role.key + '-390.png'), fullPage: true });
      quickAccess.roles.push({ ...role, routeMetrics });
    }
    quickAccess.status = 'all_three_visible_and_navigable';
  }
  let liveBottomSheet = { status: 'skipped_live_sheet_flag_not_enabled' };
  if (process.env.LIVE_VERIFY_ADMIN_SHEET === 'true') {
    // Derive the exact bundle from the same production build used by the preceding parity step.
    const expectedBundle = process.env.LIVE_EXPECTED_BUNDLE || (() => {
      const builtIndex = fs.readFileSync(path.resolve('dist/index.html'), 'utf8');
      const builtScript = builtIndex.match(/<script\b[^>]*\bsrc=(["'])(.*?)\1/i);
      if (!builtScript) throw new Error('Exact production build has no JavaScript entry bundle for live sheet verification.');
      return new URL(builtScript[2], origin).pathname;
    })();
    if (!expectedBundle.startsWith('/')) throw new Error('LIVE_EXPECTED_BUNDLE must be a root-relative production asset path: ' + expectedBundle);
    let observedBundles = [];
    let deployed = false;
    for (let attempt = 0; attempt < 90; attempt++) {
      const liveIndex = await page.request.get(origin + '/?__wird_post_deploy=' + Date.now() + '-' + attempt, { timeout: 20000 });
      if (liveIndex.ok()) {
        const html = await liveIndex.text();
        observedBundles = [...html.matchAll(/<script\b[^>]*\bsrc=(["'])(.*?)\1/gi)].map(match => new URL(match[2], origin).pathname);
        if (observedBundles.includes(expectedBundle)) { deployed = true; break; }
      }
      await new Promise(resolve => setTimeout(resolve, 10000));
    }
    if (!deployed) throw new Error('Cloudflare Pages did not publish the exact main bundle within 15 minutes: ' + JSON.stringify({ expectedBundle, observedBundles }));
    await page.setViewportSize({ width: 390, height: 844 });
    // This is a deployed-UI geometry fixture only, not an authenticated production session.
    // Pages is explicitly built with VITE_ACADEMY_DEMO_MODE=true; use the existing seeded admin identity.
    await page.evaluate(() => {
      sessionStorage.setItem('ward-user', JSON.stringify({
        id: 'a1', name: 'مدير الأكاديمية', username: 'admin',
        role: 'admin', email: 'admin@ward.demo', title: 'إدارة وِرد أكاديمي'
      }));
    });
    await page.goto(origin + '/admin?tab=notifications', { waitUntil: 'networkidle', timeout: 45000 });
    await page.locator('.app-topbar .top-actions').waitFor({ state: 'visible' });
    const sendSummary = page.locator('details.form-disclosure > summary').filter({ hasText: 'إرسال إشعار' }).first();
    await sendSummary.waitFor({ state: 'visible' });
    await sendSummary.click();
    const sheet = page.locator('details.form-disclosure[open][data-os223-presentation="sheet"]').first();
    await sheet.waitFor({ state: 'visible' });
    // Force a temporary overflow fixture so the live test proves movement inside the form, not only overflow-y:auto styling.
    await sheet.evaluate(node => {
      const form = node.querySelector(':scope > form');
      if (!form) throw new Error('Bottom Sheet form is missing its internal scroll container.');
      const probe = document.createElement('div');
      probe.dataset.liveSheetScrollProbe = 'true';
      probe.setAttribute('aria-hidden', 'true');
      probe.style.cssText = 'display:block;height:360px;min-height:360px;flex:none;pointer-events:none;';
      form.append(probe);
    });
    await page.waitForFunction(() => {
      const form = document.querySelector('details.form-disclosure[open][data-os223-presentation="sheet"] > form');
      return Boolean(form && form.scrollHeight > form.clientHeight);
    });
    const scrollEvidence = await sheet.evaluate(node => {
      const form = node.querySelector(':scope > form');
      const nav = document.querySelector('.mobile-bottom-nav');
      const navRect = nav.getBoundingClientRect();
      const maxScrollTop = form.scrollHeight - form.clientHeight;
      const describe = element => {
        const style = getComputedStyle(element);
        const rect = element.getBoundingClientRect();
        return {
          tag: element.tagName.toLowerCase(), id: element.id,
          className: typeof element.className === 'string' ? element.className : '',
          position: style.position, zIndex: style.zIndex, pointerEvents: style.pointerEvents,
          transform: style.transform, opacity: style.opacity, visibility: style.visibility,
          rect: { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom }
        };
      };
      form.scrollTop = form.scrollHeight;
      const scrollTop = form.scrollTop;
      const point = { x: navRect.left + navRect.width / 2, y: navRect.top + navRect.height / 2 };
      const navPoint = document.elementFromPoint(point.x, point.y);
      const hitStack = document.elementsFromPoint(point.x, point.y).slice(0, 8).map(describe);
      const navStyle = getComputedStyle(nav);
      const navReceivesHitAfterScroll = Boolean(navPoint && (navPoint === nav || nav.contains(navPoint)));
      const evidence = {
        scrollHeight: form.scrollHeight, clientHeight: form.clientHeight, maxScrollTop, scrollTop,
        navReceivesHitAfterScroll, navPoint: navPoint ? describe(navPoint) : null, hitStack,
        nav: { className: nav.className, ariaHidden: nav.getAttribute('aria-hidden'), position: navStyle.position,
          zIndex: navStyle.zIndex, pointerEvents: navStyle.pointerEvents, transform: navStyle.transform,
          opacity: navStyle.opacity, visibility: navStyle.visibility, rect: describe(nav).rect },
        sheet: describe(node), form: describe(form),
        backdrop: { position: getComputedStyle(document.body, '::before').position,
          zIndex: getComputedStyle(document.body, '::before').zIndex,
          pointerEvents: getComputedStyle(document.body, '::before').pointerEvents,
          inset: getComputedStyle(document.body, '::before').inset }
      };
      form.scrollTop = 0;
      return evidence;
    });
    // Wait for the route containing block to be neutralized and the sheet-rise motion to settle.
    await page.waitForFunction(() => {
      const sheet = document.querySelector('details.form-disclosure[open][data-os223-presentation="sheet"]');
      const form = sheet?.querySelector(':scope > form');
      const nav = document.querySelector('.mobile-bottom-nav');
      const route = document.querySelector('.route-transition');
      if (!form || !nav || !route) return false;
      return getComputedStyle(route).transform === 'none' &&
        Math.abs(form.getBoundingClientRect().bottom - nav.getBoundingClientRect().top) <= 2;
    }, {}, { timeout: 6000 });
    const geometry = await sheet.evaluate(node => {
      const rect = node.getBoundingClientRect();
      const form = node.querySelector(':scope > form');
      const formRect = form.getBoundingClientRect();
      const nav = document.querySelector('.mobile-bottom-nav');
      const navRect = nav.getBoundingClientRect();
      const navPoint = document.elementFromPoint(navRect.left + navRect.width / 2, navRect.top + navRect.height / 2);
      const style = getComputedStyle(form);
      const navStyle = getComputedStyle(nav);
      const describe = element => {
        const s = getComputedStyle(element), r = element.getBoundingClientRect();
        return { tag: element.tagName.toLowerCase(), id: element.id,
          className: typeof element.className === 'string' ? element.className : '',
          position: s.position, zIndex: s.zIndex, pointerEvents: s.pointerEvents,
          transform: s.transform, opacity: s.opacity, visibility: s.visibility,
          rect: { left: r.left, right: r.right, top: r.top, bottom: r.bottom } };
      };
      const point = { x: navRect.left + navRect.width / 2, y: navRect.top + navRect.height / 2 };
      const hitStack = document.elementsFromPoint(point.x, point.y).slice(0, 8).map(describe);
      const route = document.querySelector('.route-transition');
      const backdrop = getComputedStyle(document.body, '::before');
      return {
        viewport: innerWidth,
        overlay: { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom, width: rect.width },
        form: { left: formRect.left, right: formRect.right, bottom: formRect.bottom, overflowY: style.overflowY, overscroll: style.overscrollBehavior, scrollHeight: form.scrollHeight, clientHeight: form.clientHeight },
        bottomNav: { top: navRect.top, bottom: navRect.bottom, visible: navStyle.display !== 'none' && navStyle.visibility !== 'hidden',
          className: nav.className, ariaHidden: nav.getAttribute('aria-hidden'), position: navStyle.position,
          zIndex: navStyle.zIndex, pointerEvents: navStyle.pointerEvents, transform: navStyle.transform,
          opacity: navStyle.opacity, visibility: navStyle.visibility },
        bottomNavReceivesHit: Boolean(navPoint && (navPoint === nav || nav.contains(navPoint))),
        hitStack, navPoint: navPoint ? describe(navPoint) : null,
        routeTransform: route ? getComputedStyle(route).transform : null,
        backdrop: { position: backdrop.position, zIndex: backdrop.zIndex, pointerEvents: backdrop.pointerEvents, inset: backdrop.inset }
      };
    });
    geometry.scrollEvidence = scrollEvidence;
    await page.screenshot({ path: path.join(out, 'live-admin-notifications-sheet-debug-390.png'), fullPage: false });
    console.log('LIVE ADMIN SHEET HIT-TEST DIAGNOSTIC', JSON.stringify(geometry));
    if (geometry.viewport !== 390 || Math.abs(geometry.overlay.left) > 1 || Math.abs(geometry.overlay.right - 390) > 1 || Math.abs(geometry.form.bottom - geometry.bottomNav.top) > 2 || geometry.form.overflowY !== 'auto' || geometry.form.overscroll !== 'contain' || !geometry.bottomNav.visible || !geometry.bottomNavReceivesHit || scrollEvidence.maxScrollTop <= 0 || scrollEvidence.scrollTop <= 0 || !scrollEvidence.navReceivesHitAfterScroll) {
      throw new Error('Live admin Bottom Sheet violates the owner 390px contract: ' + JSON.stringify(geometry));
    }
    liveBottomSheet = { status: 'passed_demo_fixture_visual_only_not_authenticated_production', expectedBundle, expectedBundleSource: process.env.LIVE_EXPECTED_BUNDLE ? 'captured-production-build' : 'dist-index-fallback', observedBundles, geometry };
    await page.keyboard.press('Escape');

    // Notifications must be a compact popover anchored below the bell, never a Bottom Sheet.
    const bell = page.locator('.notification-wrap .top-icon').first();
    await bell.waitFor({ state: 'visible' });
    await bell.click();
    const popover = page.locator('.notification-popover').first();
    await popover.waitFor({ state: 'visible' });
    const notificationPopover = await page.evaluate(() => {
      const panel = document.querySelector('.notification-popover');
      const bell = document.querySelector('.notification-wrap .top-icon');
      const nav = document.querySelector('.mobile-bottom-nav');
      const rect = panel.getBoundingClientRect();
      const bellRect = bell.getBoundingClientRect();
      const navRect = nav.getBoundingClientRect();
      const panelStyle = getComputedStyle(panel);
      const navPoint = document.elementFromPoint(navRect.left + navRect.width / 2, navRect.top + navRect.height / 2);
      return {
        panel: { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, width: rect.width, height: rect.height },
        bell: { left: bellRect.left, top: bellRect.top, right: bellRect.right, bottom: bellRect.bottom },
        nav: { top: navRect.top, bottom: navRect.bottom, visible: getComputedStyle(nav).display !== 'none' && getComputedStyle(nav).visibility !== 'hidden' },
        position: panelStyle.position, borderRadius: panelStyle.borderRadius,
        navReceivesHit: Boolean(navPoint && (navPoint === nav || nav.contains(navPoint)))
      };
    });
    if (notificationPopover.panel.width > 320 || notificationPopover.panel.height > innerHeight * .70 ||
        notificationPopover.panel.top < notificationPopover.bell.bottom ||
        notificationPopover.panel.bottom >= notificationPopover.nav.top ||
        notificationPopover.position !== 'absolute' || !notificationPopover.nav.visible ||
        !notificationPopover.navReceivesHit) {
      throw new Error('Live notification popover does not match compact bell-anchored 390px contract: ' + JSON.stringify(notificationPopover));
    }
    await page.screenshot({ path: path.join(out, 'live-notification-popover-390.png'), fullPage: false });
    await bell.click();
    liveBottomSheet.notificationPopover = { status: 'passed_demo_fixture_visual_only_not_authenticated_production', geometry: notificationPopover };
  }
  if (errors.length) throw new Error('Live page runtime errors: ' + JSON.stringify(errors));
  fs.writeFileSync(path.join(out, 'live-home-390.json'), JSON.stringify({ origin, status: response.status(), scriptBundles, arabic, english, login, quickAccess, liveBottomSheet, errors }, null, 2));
  console.log('LIVE 390 PROOF PASS', { origin, status: response.status(), scriptBundles, arabic, english, login, quickAccess, liveBottomSheet });
} finally {
  await page.close();
  await browser.close();
}
