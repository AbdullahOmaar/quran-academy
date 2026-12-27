import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const origin = process.env.LIVE_VISUAL_BASE_URL || 'https://wirdacademy.pages.dev';
const out = path.resolve('artifacts/live-390');
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
const errors = [];
const redactDiagnostic = value => String(value || '').replace(/Bearer\\s+\\S+/gi, 'Bearer [redacted]').replace(/eyJ[a-zA-Z0-9_-]{24,}/g, '[redacted-token]');
page.on('pageerror', error => errors.push('pageerror: ' + redactDiagnostic(error.message)));
page.on('console', message => {
  if (message.type() === 'error') errors.push('console: ' + redactDiagnostic(message.text()));
});
page.on('requestfailed', request => {
  const url = new URL(request.url());
  if (url.origin === new URL(origin).origin) errors.push('requestfailed: ' + url.pathname + ' ' + redactDiagnostic(request.failure()?.errorText));
});

const expectedLiveCommit = process.env.LIVE_EXPECTED_COMMIT || (process.env.LIVE_SHEET_FIXTURE_ONLY === 'true' ? process.env.GITHUB_SHA || '' : '');
async function waitForExactDeployment() {
  const strictDeploymentRequired = process.env.LIVE_VERIFY_ADMIN_SHEET === 'true' ||
    process.env.LIVE_SHEET_FIXTURE_ONLY === 'true' || process.env.GITHUB_REF === 'refs/heads/main';
  if (!strictDeploymentRequired) return { status: 'not_required_for_public_homepage_smoke' };
  if (!/^[0-9a-f]{40}$/i.test(expectedLiveCommit)) {
    throw new Error('A full LIVE_EXPECTED_COMMIT SHA is required before live homepage verification.');
  }
  const deadline = Date.now() + 10 * 60 * 1000;
  let lastObservation = null;
  while (Date.now() < deadline) {
    try {
      const liveUrl = new URL('/', origin);
      liveUrl.searchParams.set('__wird_home_readiness', expectedLiveCommit + '-' + Date.now());
      const response = await fetch(liveUrl, {
        cache: 'no-store',
        headers: { 'cache-control': 'no-cache, no-store, max-age=0', pragma: 'no-cache' }
      });
      const html = response.ok ? await response.text() : '';
      const commit = html.match(/<meta\b[^>]*\bname=["']wird-build-commit["'][^>]*\bcontent=["']([0-9a-f]{40})["']/i)?.[1] || '';
      const bundle = html.match(/<script\b[^>]*\bsrc=(["'])(.*?)\1/i)?.[2] || '';
      let assetStatus = null;
      if (response.ok && commit === expectedLiveCommit && bundle) {
        const assetUrl = new URL(bundle, origin);
        const asset = await fetch(assetUrl, { method: 'HEAD', cache: 'no-store', headers: { 'cache-control': 'no-cache, no-store, max-age=0' } });
        assetStatus = asset.status;
        if (asset.ok) return { expectedCommit: expectedLiveCommit, observedCommit: commit, bundle: assetUrl.pathname, assetStatus };
      }
      lastObservation = { htmlStatus: response.status, observedCommit: commit || null, bundle: bundle || null, assetStatus };
    } catch (error) {
      lastObservation = { error: String(error?.message || error) };
    }
    await new Promise(resolve => setTimeout(resolve, 10000));
  }
  throw new Error('Cloudflare Pages did not serve the exact expected commit and its JavaScript entry before live homepage inspection: ' + JSON.stringify({ expectedCommit: expectedLiveCommit, lastObservation }));
}

try {
  // The workflow_run trigger can fire before Cloudflare Pages has propagated the
  // deployment. Do not inspect selectors against a previous/empty HTML response.
  const deployment = await waitForExactDeployment();
  const response = await page.goto(origin + '/?__wird_home_visual=' + Date.now(), { waitUntil: 'domcontentloaded', timeout: 45000 });
  if (!response || response.status() !== 200) throw new Error('Live homepage did not return HTTP 200: ' + response?.status());
  await page.locator('#root > *').first().waitFor({ state: 'visible', timeout: 20000 });
  await page.waitForFunction(() => (document.querySelector('main')?.innerText || document.body.innerText).trim().length > 40, null, { timeout: 20000 });
  await page.locator('.landing-copy h1').waitFor({ state: 'visible', timeout: 20000 });
  await page.locator('.public-plans-section').waitFor({ state: 'visible', timeout: 20000 });
  await page.waitForFunction(() => {
    const section = document.querySelector('.public-plans-section');
    const loading = section?.querySelector('.public-plans-empty[role="status"]');
    return Boolean(section) && (!loading || !/جارٍ تحميل الباقات|Loading plans/.test(loading.textContent || ''));
  }, null, { timeout: 60000 });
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
  let homeSections = { status: 'not_asserted_until_post_deploy' };
  if (process.env.LIVE_VERIFY_ADMIN_SHEET === 'true') {
    homeSections = await page.evaluate(() => ({
      width: innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      services: document.querySelectorAll('.public-service-grid > article').length,
      faqItems: document.querySelectorAll('.public-faq-list details').length,
      inquiryCtaVisible: Boolean(document.querySelector('.level-assessment-actions button') && getComputedStyle(document.querySelector('.level-assessment-actions button')).display !== 'none'),
      plansSectionVisible: Boolean(document.querySelector('.public-plans-section')),
      plansLoading: Boolean(document.querySelector('.public-plans-empty[role="status"]')),
      plansState: document.querySelectorAll('.public-plan-card').length ? 'published' : 'empty_or_unavailable',
      planCards: document.querySelectorAll('.public-plan-card').length,
      designedPlanFallback: Boolean(document.querySelector('.public-plans-empty')),
      trustCopyVisible: Boolean(document.querySelector('.landing-assurance')?.textContent?.trim())
    }));
    if (homeSections.plansLoading) throw new Error('Public plans remained in loading state after the bounded load window: ' + JSON.stringify(homeSections));
    if (homeSections.width !== 390 || homeSections.documentWidth > 390 ||
        homeSections.services !== 4 || homeSections.faqItems < 5 ||
        !homeSections.inquiryCtaVisible || !homeSections.plansSectionVisible ||
        !(homeSections.planCards > 0 || homeSections.designedPlanFallback) || !homeSections.trustCopyVisible) {
      throw new Error('Live homepage WIRD-038..042 390px sections failed: ' + JSON.stringify(homeSections));
    }
  }
  let placementSheet = { status: 'not_asserted_until_post_deploy' };
  if (process.env.LIVE_VERIFY_ADMIN_SHEET === 'true') {
    const startAssessment = page.locator('.level-assessment-actions button.primary').first();
    await startAssessment.waitFor({ state: 'visible' });
    await startAssessment.click();
    const assessment = page.locator('.public-assessment-sheet[role="dialog"]');
    await assessment.waitFor({ state: 'visible' });
    const assessmentMetrics = await assessment.evaluate(node => {
      const rect = node.getBoundingClientRect();
      const style = getComputedStyle(node);
      return {
        width: innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        sheetWidth: rect.width,
        sheetHeight: rect.height,
        maxHeight: style.maxHeight,
        overflowY: style.overflowY,
        questions: node.querySelectorAll('.assessment-question').length,
        scrollHeight: node.scrollHeight,
        clientHeight: node.clientHeight,
        overflowY: style.overflowY,
        scrollTop: (() => { node.scrollTop = node.scrollHeight; const value = node.scrollTop; node.scrollTop = 0; return value; })(),
        saveDisabled: Boolean(node.querySelector('button[type="submit"]')?.disabled)
      };
    });
    if (assessmentMetrics.width !== 390 || assessmentMetrics.documentWidth > 390 ||
        assessmentMetrics.sheetWidth > 390 || assessmentMetrics.overflowY !== 'auto' ||
        assessmentMetrics.questions !== 4 || assessmentMetrics.scrollHeight <= assessmentMetrics.clientHeight ||
        assessmentMetrics.scrollTop <= 0 || !assessmentMetrics.saveDisabled) {
      throw new Error('Public placement assessment Bottom Sheet failed its 390px initial-state contract: ' + JSON.stringify(assessmentMetrics));
    }
    await page.keyboard.press('Escape');
    await assessment.waitFor({ state: 'hidden' });
    placementSheet = { status: 'passed_four_questions_result_gated_until_complete', geometry: assessmentMetrics };
  }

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
      errors.length = 0;
      await page.evaluate(() => sessionStorage.clear());
      await page.goto(origin + '/login', { waitUntil: 'domcontentloaded' });
      const button = page.locator('.demo-access button').filter({ hasText: role.label }).first();
      await button.waitFor({ state: 'visible' });
      await button.click();
      try {
        await page.waitForURL(url => url.pathname === role.route || url.pathname.startsWith(role.route + '/'), { timeout: 12000 });
        await page.locator('.app-topbar').waitFor({ state: 'visible', timeout: 30000 });
        await page.locator('.top-avatar-button').waitFor({ state: 'visible', timeout: 10000 });
      } catch (error) {
        const diagnostic = await page.evaluate(() => {
          const visible = node => {
            if (!node) return false;
            const rect = node.getBoundingClientRect(), style = getComputedStyle(node);
            return rect.width > 0 && rect.height > 0 && style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity || 1) > .01;
          };
          const topbar = document.querySelector('.app-topbar');
          const loader = document.querySelector('.academy-loader');
          return {
            href: location.href,
            title: document.title,
            topbarCount: document.querySelectorAll('.app-topbar').length,
            topbarVisible: visible(topbar),
            appShellCount: document.querySelectorAll('.app-shell').length,
            loaderVisible: visible(loader),
            alerts: [...document.querySelectorAll('[role="alert"]')].filter(visible).map(node => (node.innerText || node.textContent || '').slice(0, 300)).slice(0, 8),
            bodyText: (document.body?.innerText || '').slice(0, 1800)
          };
        });
        await page.screenshot({ path: path.join(out, 'quick-access-' + role.key + '-failure-390.png'), fullPage: true }).catch(() => {});
        throw new Error('Quick demo ' + role.key + ' shell did not render: ' + JSON.stringify({
          diagnostic, recentErrors: errors.slice(-20), cause: redactDiagnostic(error.message)
        }));
      }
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
    // Pages and GitHub validation builds may emit different Vite asset hashes.
    // Verify the immutable source SHA embedded in the HTML, then fetch the JS entry
    // referenced by that same HTML. This keeps deployment parity strict without
    // assuming two independent build environments produce identical filenames.
    const fixtureOnly = process.env.LIVE_SHEET_FIXTURE_ONLY === 'true';
    const expectedCommit = process.env.LIVE_EXPECTED_COMMIT || (fixtureOnly ? process.env.GITHUB_SHA : '');
    if (!/^[0-9a-f]{40}$/i.test(expectedCommit || '')) {
      throw new Error('A full source commit SHA is required for strict live deployment verification.');
    }
    let observedBundles = [];
    let observedCommit = '';
    let deployed = false;
    for (let attempt = 0; attempt < (fixtureOnly ? 1 : 90); attempt++) {
      const liveIndex = await page.request.get(origin + '/?__wird_post_deploy=' + Date.now() + '-' + attempt, { timeout: 20000 });
      if (liveIndex.ok()) {
        const html = await liveIndex.text();
        const commitMatch = html.match(/<meta\b[^>]*\bname=["']wird-build-commit["'][^>]*\bcontent=["']([0-9a-f]{40})["']/i);
        observedCommit = commitMatch?.[1] || '';
        observedBundles = [...html.matchAll(/<script\b[^>]*\bsrc=(["'])(.*?)\1/gi)].map(match => new URL(match[2], origin).pathname);
        if (observedCommit === expectedCommit && observedBundles.length) {
          const asset = await page.request.get(origin + observedBundles[0], { timeout: 20000 });
          if (asset.ok()) { deployed = true; break; }
        }
      }
      if (!fixtureOnly) await new Promise(resolve => setTimeout(resolve, 10000));
    }
    if (!deployed) throw new Error('Cloudflare Pages did not serve the exact source commit and its referenced JS entry within the verification window: ' + JSON.stringify({ expectedCommit, observedCommit, observedBundles, fixtureOnly }));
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
    const adminTopActions = page.locator('.app-topbar .top-actions');
    if (!(await adminTopActions.isVisible().catch(() => false))) {
      liveBottomSheet = {
        status: 'blocked_missing_owner_managed_admin_session', expectedCommit, observedCommit, observedBundles,
        note: 'Production auth is enabled and no authenticated admin browser session was supplied. Local demo-fixture Bottom Sheet geometry checks remain required and run separately.'
      };
    } else {
      await adminTopActions.waitFor({ state: 'visible' });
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
      form.scrollTop = form.scrollHeight;
      const scrollTop = form.scrollTop;
      const navPoint = document.elementFromPoint(navRect.left + navRect.width / 2, navRect.top + navRect.height / 2);
      const navPointRect = navPoint?.getBoundingClientRect();
      const navStyle = getComputedStyle(nav);
      const hitStack = document.elementsFromPoint(navRect.left + navRect.width / 2, navRect.top + navRect.height / 2).slice(0, 6).map(element => ({
        tagName: element.tagName,
        id: element.id,
        className: typeof element.className === 'string' ? element.className : String(element.className),
        zIndex: getComputedStyle(element).zIndex,
        pointerEvents: getComputedStyle(element).pointerEvents
      }));
      const navPointStyle = navPoint ? getComputedStyle(navPoint) : null;
      const navPointInfo = navPoint ? {
        tagName: navPoint.tagName,
        id: navPoint.id,
        className: typeof navPoint.className === 'string' ? navPoint.className : String(navPoint.className),
        position: navPointStyle?.position,
        zIndex: navPointStyle?.zIndex,
        rect: navPointRect ? { left: navPointRect.left, top: navPointRect.top, right: navPointRect.right, bottom: navPointRect.bottom } : null
      } : null;
      const navRectAtScroll = nav.getBoundingClientRect();
      const navReceivesHitAfterScroll = Boolean(navPoint && (navPoint === nav || nav.contains(navPoint)));
      form.scrollTop = 0;
      return {
        scrollHeight: form.scrollHeight, clientHeight: form.clientHeight, maxScrollTop, scrollTop,
        navReceivesHitAfterScroll, navPointInfo, hitStack,
        navStyle: { position: navStyle.position, zIndex: navStyle.zIndex, pointerEvents: navStyle.pointerEvents, transform: navStyle.transform },
        navRectAtScroll: { left: navRectAtScroll.left, top: navRectAtScroll.top, right: navRectAtScroll.right, bottom: navRectAtScroll.bottom }
      };
    });
    // Wait for the route containing block to be neutralized and the sheet-rise motion to settle.
    await page.waitForFunction(() => {
      const sheet = document.querySelector('details.form-disclosure[open][data-os223-presentation="sheet"]');
      const form = sheet?.querySelector(':scope > form');
      const nav = document.querySelector('.mobile-bottom-nav');
      const route = document.querySelector('.route-transition');
      if (!sheet || !form || !nav || !route) return false;
      const animationsSettled = sheet.getAnimations({subtree:true}).every(animation => animation.playState !== 'running');
      return animationsSettled && getComputedStyle(route).transform === 'none' &&
        form.getBoundingClientRect().bottom <= nav.getBoundingClientRect().top - 2;
    }, {}, { timeout: 6000 });
    const geometry = await sheet.evaluate(node => {
      const rect = node.getBoundingClientRect();
      const form = node.querySelector(':scope > form');
      const formRect = form.getBoundingClientRect();
      const summaryRect = node.querySelector(':scope > summary').getBoundingClientRect();
      const nav = document.querySelector('.mobile-bottom-nav');
      const navRect = nav.getBoundingClientRect();
      const navPoint = document.elementFromPoint(navRect.left + navRect.width / 2, navRect.top + navRect.height / 2);
      const style = getComputedStyle(form);
      return {
        viewport: innerWidth,
        overlay: { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom, width: rect.width, height: rect.height },
        sheetSurface: { top: summaryRect.top, bottom: formRect.bottom, height: formRect.bottom - summaryRect.top, maxAllowedHeight: innerHeight * 0.8 },
        form: { left: formRect.left, right: formRect.right, bottom: formRect.bottom, overflowY: style.overflowY, overscroll: style.overscrollBehavior, scrollHeight: form.scrollHeight, clientHeight: form.clientHeight },
        bottomNav: { top: navRect.top, bottom: navRect.bottom, visible: getComputedStyle(nav).display !== 'none' && getComputedStyle(nav).visibility !== 'hidden' },
        bottomNavReceivesHit: Boolean(navPoint && (navPoint === nav || nav.contains(navPoint)))
      };
    });
    geometry.scrollEvidence = scrollEvidence;
    if (geometry.viewport !== 390 || Math.abs(geometry.overlay.left) > 1 || Math.abs(geometry.overlay.right - 390) > 1 || geometry.sheetSurface.height > geometry.sheetSurface.maxAllowedHeight + 2 || geometry.bottomNav.top - geometry.form.bottom < 2 || geometry.form.overflowY !== 'auto' || geometry.form.overscroll !== 'contain' || !geometry.bottomNav.visible || !geometry.bottomNavReceivesHit || scrollEvidence.maxScrollTop <= 0 || scrollEvidence.scrollTop <= 0 || !scrollEvidence.navReceivesHitAfterScroll) {
      throw new Error('Live admin Bottom Sheet violates the owner 390px contract: ' + JSON.stringify(geometry));
    }
    await page.screenshot({ path: path.join(out, 'live-admin-notifications-sheet-390.png'), fullPage: false });
    liveBottomSheet = { status: fixtureOnly ? 'passed_local_fixture_source_commit_and_scroll' : 'passed_deployed_source_commit_and_scroll', expectedCommit, observedCommit, observedBundles, geometry };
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
        position: panelStyle.position, overflowY: panelStyle.overflowY, borderRadius: panelStyle.borderRadius,
        expectedWidth: Math.min(290, window.innerWidth - 24),
        expectedLeft: Math.min(Math.max(12, bellRect.left + bellRect.width / 2 - Math.min(290, window.innerWidth - 24) / 2), window.innerWidth - Math.min(290, window.innerWidth - 24) - 12),
        navReceivesHit: Boolean(navPoint && (navPoint === nav || nav.contains(navPoint)))
      };
    });
    const viewportHeight = page.viewportSize()?.height ?? 844;
    if (notificationPopover.position !== 'fixed' ||
        notificationPopover.panel.width > notificationPopover.expectedWidth + .5 ||
        Math.abs(notificationPopover.panel.left - notificationPopover.expectedLeft) > 1 ||
        notificationPopover.panel.height > viewportHeight * .70 ||
        notificationPopover.panel.top < notificationPopover.bell.bottom - 1 ||
        notificationPopover.panel.top > notificationPopover.bell.bottom + 20 ||
        notificationPopover.panel.bottom >= notificationPopover.nav.top ||
        !['auto', 'scroll'].includes(notificationPopover.overflowY) ||
        !notificationPopover.nav.visible || !notificationPopover.navReceivesHit) {
      throw new Error('Live notification popover does not match compact bell-anchored 390px contract: ' + JSON.stringify(notificationPopover));
    }
    await page.screenshot({ path: path.join(out, 'live-notification-popover-390.png'), fullPage: false });
    await bell.click();
    liveBottomSheet.notificationPopover = { status: 'passed_demo_fixture_visual_only_not_authenticated_production', geometry: notificationPopover };
    }
  }
  if (errors.length) throw new Error('Live page runtime errors: ' + JSON.stringify(errors));
  fs.writeFileSync(path.join(out, 'live-home-390.json'), JSON.stringify({ origin, status: response.status(), deployment, scriptBundles, arabic, english, homeSections, placementSheet, login, quickAccess, liveBottomSheet, errors }, null, 2));
  console.log('LIVE 390 PROOF PASS', { origin, status: response.status(), deployment, scriptBundles, arabic, english, homeSections, login, quickAccess, liveBottomSheet });
} finally {
  await page.close();
  await browser.close();
}
