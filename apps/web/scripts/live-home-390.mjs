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

const expectedLiveCommit = process.env.LIVE_EXPECTED_COMMIT || process.env.GITHUB_SHA || '';
async function waitForExactDeployment() {
  const strictDeploymentRequired = process.env.LIVE_VERIFY_PUBLIC_ASSESSMENT_SHEET === 'true' || process.env.GITHUB_REF === 'refs/heads/main';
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
      const versionUrl = new URL('/version.json', origin);
      versionUrl.searchParams.set('__wird_version_readiness', expectedLiveCommit + '-' + Date.now());
      const [response, versionResponse] = await Promise.all([
        fetch(liveUrl, {
          cache: 'no-store',
          headers: { 'cache-control': 'no-cache, no-store, max-age=0', pragma: 'no-cache' }
        }),
        fetch(versionUrl, {
          cache: 'no-store',
          headers: { 'cache-control': 'no-cache, no-store, max-age=0', pragma: 'no-cache' }
        })
      ]);
      const html = response.ok ? await response.text() : '';
      const version = versionResponse.ok ? await versionResponse.json() : null;
      const commit = html.match(/<meta\b[^>]*\bname=["']wird-build-commit["'][^>]*\bcontent=["']([0-9a-f]{40})["']/i)?.[1] || '';
      const bundle = html.match(/<script\b[^>]*\bsrc=(["'])(.*?)\1/i)?.[2] || '';
      let assetStatus = null;
      if (response.ok && versionResponse.ok && commit === expectedLiveCommit && version?.sha === expectedLiveCommit && bundle) {
        const assetUrl = new URL(bundle, origin);
        const asset = await fetch(assetUrl, { method: 'HEAD', cache: 'no-store', headers: { 'cache-control': 'no-cache, no-store, max-age=0' } });
        assetStatus = asset.status;
        if (asset.ok) return { expectedCommit: expectedLiveCommit, observedCommit: commit, versionStatus: versionResponse.status, versionSha: version.sha, bundle: assetUrl.pathname, assetStatus };
      }
      lastObservation = { htmlStatus: response.status, versionStatus: versionResponse.status, versionSha: version?.sha || null, observedCommit: commit || null, bundle: bundle || null, assetStatus };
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
  if (process.env.LIVE_VERIFY_PUBLIC_ASSESSMENT_SHEET === 'true') {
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
  if (process.env.LIVE_VERIFY_PUBLIC_ASSESSMENT_SHEET === 'true') {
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
  // React may hydrate after the network becomes idle; wait for the app root before querying its login form.
  await page.locator('#root > *').first().waitFor({ state: 'visible', timeout: 20000 });
  await page.locator('.login-card').waitFor({ state: 'visible', timeout: 20000 });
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
  if (quickCount !== 0 && quickCount !== 3) throw new Error('Expected either zero or all three quick demo buttons; found ' + quickCount);
  const quickAccess = {
    status: quickCount === 0 ? 'not_exposed_in_production' : 'visible_not_interacted',
    count: quickCount,
    roles: [],
    interaction: 'none'
  };
  const liveBottomSheet = {
    status: 'blocked_owner_no_production_admin_session',
    note: 'Admin Bottom Sheet remains covered by candidate-preview checks. No production demo identity, login, or session injection is used.'
  };
  if (errors.length) throw new Error('Live page runtime errors: ' + JSON.stringify(errors));
  fs.writeFileSync(path.join(out, 'live-home-390.json'), JSON.stringify({ origin, status: response.status(), deployment, scriptBundles, arabic, english, homeSections, placementSheet, login, quickAccess, liveBottomSheet, errors }, null, 2));
  console.log('LIVE 390 PROOF PASS', { origin, status: response.status(), deployment, scriptBundles, arabic, english, homeSections, login, quickAccess, liveBottomSheet });
} finally {
  await page.close();
  await browser.close();
}
