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
const screenshots = [];
const quickAccess = [];
const publicChecks = [];
const productionMutations = [];
const readOnlyPublicPlansRpcCalls = [];
try {
  for (const viewport of [{ width: 390, height: 844, label: '390' }, { width: 1440, height: 1000, label: '1440' }]) {
    const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    let trackDemoIsolation = false;
    const demoDataRequests = [];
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
    page.on('request', request => {
      if (!trackDemoIsolation) return;
      const url = new URL(request.url());
      if (url.hostname === 'xcgyepborwglivrmyyto.supabase.co' &&
          (/^\/rest\/v1\//.test(url.pathname) || /^\/storage\/v1\/object\//.test(url.pathname) || /^\/functions\/v1\//.test(url.pathname))) {
        demoDataRequests.push(url.pathname);
      }
    });
    page.on('pageerror', error => errors.push({ viewport: viewport.label, message: error.message }));
    for (const route of ['/', '/login']) {
      const response = await page.goto(origin + route, { waitUntil: 'domcontentloaded' });
      if (!response?.ok()) throw new Error(route + ' returned HTTP ' + response?.status());
      await page.locator('#root > *').first().waitFor({ state: 'visible', timeout: 20000 });
      let heroText = null;
      if (route === '/login') {
        await page.locator('.login-card').waitFor({ state: 'visible', timeout: 15000 });
        const quick = page.locator('.demo-access');
        const quickCount = await quick.count();
        if (process.env.VERIFY_LIVE_QUICK_ACCESS === 'true') {
          await quick.waitFor({ state: 'visible', timeout: 15000 });
          const quickButtons = quick.locator('button');
          if (await quickButtons.count() !== 3) throw new Error('Production /login must show exactly three explicitly enabled quick-access roles (admin, teacher, student).');
        }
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
        const verifyQuickAccess = process.env.VERIFY_LIVE_QUICK_ACCESS === 'true';
        const verifyQuickAccessVisibility = process.env.VERIFY_LIVE_QUICK_ACCESS_VISIBILITY === 'true';
        const quickButtons = page.locator('.demo-access button');
        const observedButtons = await quickButtons.count();
        const quickLabels = (await quickButtons.allTextContents()).map(value => value.trim()).filter(Boolean);
        if (verifyQuickAccessVisibility) {
          await page.locator('.demo-access').waitFor({ state: 'visible', timeout: 15000 });
          const hasAdmin = quickLabels.some(value => /admin|الأدمن/i.test(value));
          const hasTeacher = quickLabels.some(value => /teacher|المعلم/i.test(value));
          const hasStudent = quickLabels.some(value => /student|الطالب/i.test(value));
          if (observedButtons !== 3 || !hasAdmin || !hasTeacher || !hasStudent) {
            throw new Error('Public /login quick-access visibility must show exactly admin, teacher and student buttons without activating any: ' + JSON.stringify({ observedButtons, quickLabels }));
          }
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
          mode: verifyQuickAccess ? 'required-isolated-local-fixtures' : verifyQuickAccessVisibility ? 'visibility-only-no-auth-no-clicks' : 'observed-baseline'
        });
        if (verifyQuickAccess) {
          const roles = [
            { key: 'admin', route: '/admin', label: /دخول سريع كـ الأدمن|Quick sign in as Admin/ },
            { key: 'teacher', route: '/teacher', label: /دخول سريع كـ المعلم|Quick sign in as Teacher/ },
            { key: 'student', route: '/student', label: /دخول سريع كـ الطالب|Quick sign in as Student/ }
          ];
          for (const role of roles) {
            demoDataRequests.length = 0;
            trackDemoIsolation = true;
            await page.getByRole('button', { name: role.label }).click();
            await page.waitForURL(url => url.pathname === role.route, { timeout: 15000 });
            await page.locator('.app-topbar .top-actions').waitFor({ state: 'visible', timeout: 15000 });
            const identity = await page.evaluate(() => {
              try { return JSON.parse(sessionStorage.getItem('ward-user') || 'null'); }
              catch { return null; }
            });
            if (!identity || identity.authUserId || !String(identity.email || '').toLowerCase().endsWith('@ward.demo')) {
              throw new Error('Quick-access ' + role.key + ' must open only an unauthenticated local fixture identity, never a real academy account.');
            }
            await page.waitForTimeout(800);
            trackDemoIsolation = false;
            if (demoDataRequests.length) {
              throw new Error('Quick-access ' + role.key + ' attempted to read real Supabase data: ' + JSON.stringify(demoDataRequests));
            }
            const roleFile = 'quick-access-' + role.key + '-' + viewport.label + '.png';
            await page.screenshot({ path: path.join(output, roleFile), fullPage: true });
            screenshots.push({ route: role.route, viewport: viewport.width, file: roleFile, identity: role.key, dataIsolation: 'no-supabase-data-requests' });
            quickAccess.push({ viewport: viewport.width, role: role.key, status: 'passed', route: role.route, identity: 'local-fixture', dataIsolation: 'passed' });
            await page.locator('.top-avatar-button').click();
            await clickSpaAndWaitForURL(page, page.locator('#academy-drawer .drawer-logout'), '/login', { timeout: 15000 });
            await page.locator('.demo-access').waitFor({ state: 'visible', timeout: 10000 });
          }
        }
      }
    }
    await context.close();
  }
  if (errors.length) throw new Error('Production home/login runtime errors: ' + JSON.stringify(errors));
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
    runtimeErrors: errors
  };
  fs.writeFileSync(path.join(output, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
  console.log('LIVE PRODUCTION EXACT-COMMIT READINESS PASS ' + JSON.stringify(summary));
} finally {
  await browser.close();
}
