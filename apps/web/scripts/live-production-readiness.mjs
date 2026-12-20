import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const origin = (process.env.LIVE_VISUAL_BASE_URL || 'https://wirdacademy.pages.dev').replace(/\/$/, '');
const expectedSha = process.env.CF_PAGES_COMMIT_SHA || process.env.GITHUB_SHA || '';
if (!/^[0-9a-f]{40}$/i.test(expectedSha)) throw new Error('Expected an exact 40-character production commit SHA.');
const output = path.resolve('artifacts/live-production-readiness');
fs.mkdirSync(output, { recursive: true });

let deployed = null;
const deadline = Date.now() + 10 * 60 * 1000;
let lastObservation = null;
while (Date.now() < deadline) {
  try {
    const [htmlResponse, versionResponse] = await Promise.all([
      fetch(origin + '/?live-qa=' + Date.now(), { cache: 'no-store' }),
      fetch(origin + '/version.json?live-qa=' + Date.now(), { cache: 'no-store' })
    ]);
    const html = htmlResponse.ok ? await htmlResponse.text() : '';
    const version = versionResponse.ok ? await versionResponse.json() : null;
    const actualEntry = html.match(/<script\b[^>]*\bsrc=(["'])(.*?)\1/i)?.[2];
    const actualBundle = actualEntry ? new URL(actualEntry, origin).pathname : null;
    const assetResponse = actualBundle ? await fetch(new URL(actualBundle, origin), { method: 'HEAD', cache: 'no-store' }) : null;
    lastObservation = {
      htmlStatus: htmlResponse.status,
      versionStatus: versionResponse.status,
      deployedSha: version?.sha || null,
      actualBundle,
      assetStatus: assetResponse?.status || null
    };
    if (htmlResponse.ok && versionResponse.ok && version?.sha === expectedSha &&
        Boolean(actualBundle) && assetResponse?.ok) {
      deployed = lastObservation;
      break;
    }
  } catch (error) {
    lastObservation = { error: String(error?.message || error) };
  }
  await new Promise(resolve => setTimeout(resolve, 12000));
}
if (!deployed) throw new Error('Production deployment did not converge to the exact commit and bundle within 10 minutes: ' + JSON.stringify({ expectedSha, lastObservation }));

const browser = await chromium.launch({ headless: true });
const errors = [];
const screenshots = [];
const quickAccess = [];
try {
  for (const viewport of [{ width: 390, height: 844, label: '390' }, { width: 1440, height: 1000, label: '1440' }]) {
    const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push({ viewport: viewport.label, message: error.message }));
    for (const route of ['/', '/login']) {
      let loginQuickAccessCount = 0;
      const response = await page.goto(origin + route, { waitUntil: 'domcontentloaded' });
      if (!response?.ok()) throw new Error(route + ' returned HTTP ' + response?.status());
      await page.locator('#root > *').first().waitFor({ state: 'visible', timeout: 20000 });
      if (route === '/login') {
        await page.locator('.login-card').waitFor({ state: 'visible', timeout: 15000 });
        loginQuickAccessCount = await page.locator('.demo-access').count();
        if (process.env.LIVE_EXPECT_NO_DEMO_ACCESS === 'true' && loginQuickAccessCount !== 0) {
          throw new Error('Production /login must not expose development quick-access accounts.');
        }
      }
      else {
        await page.waitForFunction(() => (document.querySelector('main')?.innerText || document.body.innerText).trim().length > 40);
        await page.locator('.public-plans-section').waitFor({ state: 'visible', timeout: 15000 });
        await page.waitForFunction(() => {
          const section = document.querySelector('.public-plans-section');
          if (!section) return false;
          const text = section.innerText || '';
          return !text.includes('جار تحميل الباقات') && !text.includes('جارٍ تحميل الباقات') && !text.includes('Loading plans');
        }, null, { timeout: 20000 });
      }
      const planEvidence = route === '/' ? await page.locator('.public-plans-section').evaluate(section => {
        const cards = Array.from(section.querySelectorAll('.public-plan-card'));
        return {
          state: cards.length ? 'live_admin_managed_prices' :
            (section.innerText.includes('Plans are being updated') || section.innerText.includes('الباقات قيد التحديث') ? 'temporarily_unavailable' : 'no_active_plans'),
          count: cards.length,
          plans: cards.map(card => ({
            name: card.querySelector('h3')?.textContent?.trim() || '',
            price: card.querySelector('strong')?.textContent?.trim() || '',
            details: card.querySelector('small')?.textContent?.trim() || ''
          }))
        };
      }) : null;
      if (planEvidence?.count && planEvidence.plans.some(plan => !plan.name || !plan.price || !plan.details)) {
        throw new Error('Public plan card is missing its live admin-managed price or details: ' + JSON.stringify(planEvidence));
      }
      const metrics = await page.evaluate(() => ({
        viewport: innerWidth,
        document: document.documentElement.scrollWidth,
        body: document.body.scrollWidth,
        lang: document.documentElement.lang,
        dir: document.documentElement.dir,
        title: document.title
      }));
      if (metrics.viewport !== viewport.width || metrics.document > viewport.width || metrics.body > viewport.width) {
        throw new Error(route + ' overflow at ' + viewport.label + 'px: ' + JSON.stringify(metrics));
      }
      const file = (route === '/' ? 'home' : 'login') + '-' + viewport.label + '.png';
      await page.screenshot({ path: path.join(output, file), fullPage: true });
      screenshots.push({ route, viewport: viewport.width, file, metrics, planEvidence });
      if (route === '/login') quickAccess.push({
        viewport: viewport.width,
        visible: loginQuickAccessCount > 0,
        roleButtons: loginQuickAccessCount ? await page.locator('.demo-access button').count() : 0
      });
    }
    await context.close();
  }
  if (errors.length) throw new Error('Production home/login runtime errors: ' + JSON.stringify(errors));
  const summary = {
    status: 'passed',
    origin,
    expectedSha,
    deployedSha: deployed.deployedSha,
    bundle: deployed.actualBundle,
    bundleHttpStatus: deployed.assetStatus,
    screenshots,
    quickAccess,
    runtimeErrors: errors
  };
  fs.writeFileSync(path.join(output, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
  console.log('LIVE PRODUCTION EXACT-COMMIT READINESS PASS ' + JSON.stringify(summary));
} finally {
  await browser.close();
}
