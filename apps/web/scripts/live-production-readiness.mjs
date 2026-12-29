import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { clickSpaAndWaitForURL } from './live-spa-navigation.mjs';

const origin = (process.env.LIVE_VISUAL_BASE_URL || 'https://wirdacademy.pages.dev').replace(/\/$/, '');
const expectedSha = process.env.CF_PAGES_COMMIT_SHA || process.env.GITHUB_SHA || '';
const approvedHeroPhrase = 'رحلتك مع القرآن تبدأ بوِرد';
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
const consoleErrors = [];
const strictConsoleErrors = process.env.VERIFY_LIVE_CONSOLE_ERRORS === 'true';
const screenshots = [];
const quickAccess = [];
const publicChecks = [];
const productionMutations = [];
const readOnlyPublicPlansRpcCalls = [];
try {
  for (const viewport of [{ width: 390, height: 844, label: '390' }, { width: 1440, height: 1000, label: '1440' }]) {
    const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.on('request', request => {
      const url = new URL(request.url());
      const readOnlyPlansRpc = url.hostname === 'xcgyepborwglivrmyyto.supabase.co' &&
        url.pathname === '/rest/v1/rpc/public_academy_plans' && request.method() === 'POST';
      if (readOnlyPlansRpc) {
        readOnlyPublicPlansRpcCalls.push({ method: request.method(), path: url.pathname });
      } else if (url.hostname === 'xcgyepborwglivrmyyto.supabase.co' &&
          !['GET', 'HEAD', 'OPTIONS'].includes(request.method())) {
        productionMutations.push({ method: request.method(), path: url.pathname });
      }
    });
    page.on('pageerror', error => errors.push({ viewport: viewport.label, message: error.message }));
    page.on('console', message => {
      if (message.type() === 'error') {
        consoleErrors.push({ viewport: viewport.label, message: message.text() });
      }
    });
    for (const route of ['/', '/login']) {
      const response = await page.goto(origin + route, { waitUntil: 'domcontentloaded' });
      if (!response?.ok()) throw new Error(route + ' returned HTTP ' + response?.status());
      await page.locator('#root > *').first().waitFor({ state: 'visible', timeout: 20000 });
      let heroText = null;
      if (route === '/login') {
        await page.locator('.login-card').waitFor({ state: 'visible', timeout: 15000 });
      }
      else {
        await page.waitForFunction(() => (document.querySelector('main')?.innerText || document.body.innerText).trim().length > 40);
        heroText = (await page.getByRole('heading', { level: 1 }).first().innerText()).replace(/\s+/g, ' ').trim();
        if (!heroText.includes(approvedHeroPhrase)) {
          throw new Error('Public Home hero did not match the approved Arabic phrase: ' + JSON.stringify({ heroText, approvedHeroPhrase }));
        }
        await page.locator('.public-plans-section').waitFor({ state: 'visible', timeout: 15000 });
        await page.waitForFunction(() => {
          const section = document.querySelector('.public-plans-section');
          if (!section) return false;
          const text = section.innerText || '';
          return !text.includes('جار تحميل الباقات') && !text.includes('جارٍ تحميل الباقات') && !text.includes('Loading plans');
        }, null, { timeout: 60000 });
      }
      const publicText = await page.locator('body').innerText();
      const rawErrorMatch = publicText.match(/\b(?:PGRST\d{3}|PostgrestError|AuthApiError|SQLSTATE|TypeError:|ReferenceError:|SyntaxError:|Failed to fetch|ECONN(?:REFUSED|RESET)|Internal Server Error)\b/i);
      if (rawErrorMatch) throw new Error(route + ' exposed a raw backend/runtime error at ' + viewport.label + 'px: ' + rawErrorMatch[0]);
      const mascotCount = route === '/' ? await page.locator('[data-wird-mascot]').count() : null;
      if (route === '/' && mascotCount !== 0) throw new Error('Public homepage must not render the internal Wird mascot: ' + mascotCount);
      publicChecks.push({ route, viewport: viewport.width, rawBackendError: false, publicMascotCount: mascotCount, heroText });

      const planEvidence = route === '/' ? await page.locator('.public-plans-section').evaluate(section => {
        const cards = Array.from(section.querySelectorAll('.public-plan-card'));
        return {
          state: cards.length ? 'live_admin_managed_prices' :
            (section.innerText.includes('Plans are being updated') || section.innerText.includes('الباقات قيد التحديث') ? 'temporarily_unavailable' : 'no_active_plans'),
          count: cards.length,
          plans: cards.map(card => ({
            name: card.querySelector('h3')?.textContent?.trim() || '',
            description: card.querySelector('p')?.textContent?.trim() || '',
            price: card.querySelector('strong')?.textContent?.trim() || '',
            details: card.querySelector('small')?.textContent?.trim() || '',
            featured: card.classList.contains('featured'),
            features: Array.from(card.querySelectorAll('ul li')).map(item => item.textContent?.trim() || '')
          }))
        };
      }) : null;
      if (planEvidence?.count && planEvidence.plans.some(plan => !plan.name || !plan.price || !plan.details || !plan.description || !plan.features.length)) {
        throw new Error('Public plan card is missing its live admin-managed price, class description or features: ' + JSON.stringify(planEvidence));
      }      if (route === '/' && process.env.VERIFY_LIVE_PUBLIC_PLAN_PRICES === 'true') {
        const toDigits = value => String(value || '').replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));
        const amount = value => Number((toDigits(value).match(/\d+(?:[.,]\d+)?/) || [])[0]?.replace(',', '.') || NaN);
        const sessions = value => Number((toDigits(value).match(/\d+/) || [])[0] || NaN);
        const observed = planEvidence.plans.map(plan => ({ sessions: sessions(plan.details), price: amount(plan.price), featured: plan.featured })).sort((a, b) => a.sessions - b.sessions);
        const expected = [{ sessions: 8, price: 40, featured: false }, { sessions: 12, price: 55, featured: true }, { sessions: 16, price: 70, featured: false }];
        if (planEvidence.count !== 3 || JSON.stringify(observed) !== JSON.stringify(expected)) {
          throw new Error('Public plans must reflect the current admin-managed 8/12/16-session prices 40/55/70 with only the 12-session plan featured: ' + JSON.stringify({ planEvidence, observed, expected }));
        }
        if (planEvidence.plans.some(plan => !plan.description.includes('فردية') || !plan.description.includes('45 دقيقة') || !plan.features.some(feature => feature.includes('45 دقيقة')))) {
          throw new Error('Every public plan must identify an individual 45-minute class: ' + JSON.stringify(planEvidence));
        }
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
      if (route === '/login') {
                const verifyQuickAccessVisibility = process.env.VERIFY_LIVE_QUICK_ACCESS_VISIBILITY === 'true';
      const observeQuickAccessVisibility = process.env.OBSERVE_LIVE_QUICK_ACCESS_VISIBILITY === 'true';
        let quickLabels = [];
        if (verifyQuickAccessVisibility || observeQuickAccessVisibility) {
          if (verifyQuickAccessVisibility) {
            await page.waitForFunction(() => {
              const labels = Array.from(document.querySelectorAll('button')).map(button => (button.innerText || '').replace(/\s+/g, ' ').trim());
              const roles = labels.filter(label => /الأدمن|المعلم|الطالب|admin|teacher|student/i.test(label));
              return roles.length === 3 &&
                roles.filter(label => /الأدمن|admin/i.test(label)).length === 1 &&
                roles.filter(label => /المعلم|teacher/i.test(label)).length === 1 &&
                roles.filter(label => /الطالب|student/i.test(label)).length === 1;
            }, null, { timeout: 15000 });
          }
          quickLabels = await page.getByRole('button').evaluateAll(buttons => buttons
            .map(button => (button.innerText || '').replace(/\s+/g, ' ').trim())
            .filter(label => /الأدمن|المعلم|الطالب|admin|teacher|student/i.test(label)));
        }
        const observedButtons = quickLabels.length;
        if (verifyQuickAccessVisibility && observedButtons !== 3) {
          throw new Error('Candidate /login quick-access visibility must show exactly admin, teacher and student buttons without activating any: ' + JSON.stringify({ observedButtons, quickLabels }));
        }
        if (verifyQuickAccessVisibility) {
          const authStorage = await page.evaluate(() => ({
            local: Object.keys(localStorage).filter(key => /supabase|auth-token|^sb-|ward-user/i.test(key)),
            session: Object.keys(sessionStorage).filter(key => /supabase|auth-token|^sb-|ward-user/i.test(key))
          }));
          if (authStorage.local.length || authStorage.session.length) {
            throw new Error('Public /login inspection unexpectedly found an authenticated browser session: ' + JSON.stringify(authStorage));
          }
        }
        quickAccess.push({
          viewport: viewport.width,
          visible: observedButtons === 3,
          roleButtons: observedButtons,
          roleLabels: quickLabels,
          mode: verifyQuickAccessVisibility ? 'visibility-only-no-auth-no-clicks' : observeQuickAccessVisibility ? 'visibility-observed-no-auth-no-clicks' : 'observed-baseline'
        });
      }
    }
    await context.close();
  }
  if (errors.length) throw new Error('Production home/login runtime errors: ' + JSON.stringify(errors));
  if (strictConsoleErrors && consoleErrors.length) {
    throw new Error('Strict production home/login console-error audit failed: ' + JSON.stringify(consoleErrors));
  }
  if (productionMutations.length) throw new Error('Public home/login unexpectedly issued mutating Supabase requests; no sign-in or production writes are permitted: ' + JSON.stringify(productionMutations));
  const summary = {
    status: 'passed',
    origin,
    expectedSha,
    deployedSha: deployed.deployedSha,
    bundle: deployed.actualBundle,
    bundleHttpStatus: deployed.assetStatus,
    screenshots,
    quickAccess,
    publicChecks,
    authentication: 'none',
    productionWrites: productionMutations.filter(item => ['POST', 'PUT', 'PATCH'].includes(item.method)).length,
    productionDeletes: productionMutations.filter(item => item.method === 'DELETE').length,
    supabaseMutations: productionMutations,
    readOnlyPublicPlansRpcCalls,
    strictConsoleErrors,
    consoleErrors,
    runtimeErrors: errors
  };
  fs.writeFileSync(path.join(output, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
  console.log('LIVE PRODUCTION EXACT-COMMIT READINESS PASS ' + JSON.stringify(summary));
} finally {
  await browser.close();
}
