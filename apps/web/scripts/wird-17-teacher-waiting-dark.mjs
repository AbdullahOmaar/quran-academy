import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const configuredOrigin = process.env.WIRD_PREVIEW_URL || 'http://127.0.0.1:4173';
const previewUrl = new URL(configuredOrigin);
if (previewUrl.protocol !== 'http:' ||
    !['127.0.0.1', 'localhost'].includes(previewUrl.hostname) ||
    previewUrl.username || previewUrl.password ||
    previewUrl.pathname !== '/' || previewUrl.search || previewUrl.hash) {
  throw new Error('WIRD-17 dark waiting fixture is local-preview-only; expected an HTTP loopback origin.');
}
const origin = previewUrl.origin;
const out = path.resolve('artifacts/wird-17-teacher-waiting-dark');
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true });
const failures = [];
const records = [];
const fixtureId = 'wird17-waiting-dark-fixture';

function rgb(value) {
  const m = value.match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const parts = m[1].split(',').map(v => Number.parseFloat(v.trim()));
  return parts.length >= 3 ? parts.slice(0, 3).map(v => Math.max(0, Math.min(255, v))) : null;
}
function luminance(color) {
  const c = color.map(v => v / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function contrast(fg, bg) {
  const a = luminance(fg), b = luminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
async function prepare(page, width, height) {
  await page.setViewportSize({ width, height });
  await page.goto(origin + '/login', { waitUntil: 'domcontentloaded' });
  const quick = page.locator('.demo-access button').filter({ hasText: 'المعلم' }).first();
  await quick.waitFor({ state: 'visible', timeout: 15000 });
  await quick.click();
  await page.waitForURL('**/teacher', { timeout: 10000 });
  await page.waitForFunction(() => String(localStorage.getItem('ward-demo-dataset-version') || '').startsWith('2026-12-17-renewable-v2:'), null, { timeout: 15000 });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => {
    const loader = document.querySelector('.academy-loader');
    return !loader || getComputedStyle(loader).display === 'none' || getComputedStyle(loader).visibility === 'hidden' || getComputedStyle(loader).opacity === '0';
  }, null, { timeout: 15000 });
  const fixture = {
    id: fixtureId, title: 'حصة حالة انتظار رابط المعلم', student: 'مريم علي', studentId: 's2',
    students: ['مريم علي'], studentIds: ['s2'], teacher: 'الشيخ أحمد عبد الرحمن', teacherId: 't1',
    groupId: 'group-noor', groupName: 'حلقة النور',
    date: new Date(Date.now() + 86400000).toISOString().slice(0, 10), time: '19:00',
    duration: 45, mode: 'online', meetingUrl: '', meetingProvider: 'zoom', status: 'planned'
  };
  await page.evaluate(({ fixture }) => {
    localStorage.setItem('ward-sessions-v1', JSON.stringify([fixture]));
    window.dispatchEvent(new CustomEvent('ward-local-state', { detail: { key: 'ward-sessions-v1', value: [fixture] } }));
  }, { fixture });
  await page.goto(origin + '/teacher/session/' + fixtureId, { waitUntil: 'domcontentloaded' });
  await page.locator('.lesson-detail-hero').waitFor({ state: 'visible', timeout: 15000 });
  await page.locator('.top-avatar-button').click();
  await page.locator('#academy-drawer .theme-mode-control').waitFor({ state: 'visible' });
  if (await page.locator('body').getAttribute('data-theme') !== 'dark') await page.locator('#academy-drawer .theme-mode-control').click();
  await page.waitForFunction(() => document.documentElement.dataset.theme === 'dark' && document.body.dataset.theme === 'dark', null, { timeout: 5000 });
  await page.locator('#academy-drawer .close-side').click();
  await page.waitForFunction(() => !document.querySelector('#academy-drawer')?.classList.contains('open'), null, { timeout: 5000 });
}
async function inspect(page, width, height, locale) {
  if (locale === 'en') {
    await page.locator('.top-translate-toggle').click();
    await page.locator('.language-popover').getByRole('button', { name: 'English', exact: true }).click();
    await page.waitForFunction(() => localStorage.getItem('ward-language-v1') === 'en' && document.documentElement.lang === 'en' && document.documentElement.dir === 'ltr');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.locator('.lesson-detail-hero').waitFor({ state: 'visible', timeout: 15000 });
    await page.waitForFunction(() => document.documentElement.lang === 'en' && document.documentElement.dir === 'ltr' && document.body.dataset.theme === 'dark');
  }
  const state = page.locator('.meeting-state-card .meeting-hidden-state');
  await state.waitFor({ state: 'visible', timeout: 8000 });
  await state.evaluate(element => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForTimeout(120);
  const expected = locale === 'en' ? 'Waiting for the teacher link' : 'بانتظار رابط المعلم';
  const actual = (await state.innerText()).trim();
  if (!actual.includes(expected)) failures.push(locale + ' ' + width + ': expected waiting copy, got ' + actual);
  const facts = await page.evaluate(() => {
    const state = document.querySelector('.meeting-state-card .meeting-hidden-state');
    const label = state?.querySelector('b');
    const card = document.querySelector('.meeting-state-card');
    const nav = document.querySelector('.mobile-bottom-nav');
    const rect = state?.getBoundingClientRect(), navRect = nav?.getBoundingClientRect();
    return {
      viewport: { width: innerWidth, height: innerHeight },
      documentWidth: document.documentElement.scrollWidth,
      direction: document.documentElement.dir, language: document.documentElement.lang,
      theme: document.body.dataset.theme,
      title: document.querySelector('.lesson-detail-hero h1')?.textContent?.trim() || '',
      stateText: state?.innerText?.trim() || '',
      stateBackground: state ? getComputedStyle(state).backgroundColor : '',
      stateForeground: label ? getComputedStyle(label).color : '',
      cardBackground: card ? getComputedStyle(card).backgroundColor : '',
      stateBox: rect ? { x: rect.x, y: rect.y, width: rect.width, height: rect.height, bottom: rect.bottom } : null,
      nav: nav && navRect ? { display: getComputedStyle(nav).display, top: navRect.top, bottom: navRect.bottom } : null,
      joinAnchors: Array.from(document.querySelectorAll('.meeting-state-card a')).map(a => a.href),
      verified: state?.getAttribute('data-server-verified'),
      rawError: /supabase|postgrest|\b500\b|failed to fetch|network error|unexpected error/i.test(document.body.innerText),
      fixturePresent: JSON.parse(localStorage.getItem('ward-sessions-v1') || '[]').some(row => row.id === 'wird17-waiting-dark-fixture')
    };
  });
  if (facts.theme !== 'dark') failures.push(locale + ' ' + width + ': dark theme was not active');
  if (facts.documentWidth > width + 2) failures.push(locale + ' ' + width + ': horizontal overflow ' + facts.documentWidth);
  if (!facts.title) failures.push(locale + ' ' + width + ': lesson title missing');
  if (facts.joinAnchors.length) failures.push(locale + ' ' + width + ': meeting join URL/anchor leaked');
  if (facts.rawError) failures.push(locale + ' ' + width + ': raw error text is visible');
  if (!facts.fixturePresent) failures.push(locale + ' ' + width + ': deterministic local fixture missing');
  if (facts.verified !== 'false') failures.push(locale + ' ' + width + ': fixture must not claim server verification');
  if (width === 390 && (!facts.nav || facts.nav.display === 'none' || facts.stateBox.bottom > facts.nav.top + 1)) failures.push(locale + ' 390: persistent bottom nav missing or overlapped');
  const fg = rgb(facts.stateForeground), bg = rgb(facts.stateBackground);
  const ratio = fg && bg ? contrast(fg, bg) : null;
  const bgLum = bg ? luminance(bg) : null;
  if (ratio === null || ratio < 4.5) failures.push(locale + ' ' + width + ': waiting text contrast below 4.5:1 (' + ratio + ')');
  if (bgLum === null || bgLum > 0.15) failures.push(locale + ' ' + width + ': waiting surface is not a dark-theme surface (luminance ' + bgLum + ')');
  const screenshot = 'teacher-waiting-dark-' + locale + '-' + width + '.png';
  await page.screenshot({ path: path.join(out, screenshot), fullPage: false });
  records.push({ role: 'teacher', locale, theme: 'dark', viewport: { width, height }, route: '/teacher/session/' + fixtureId, source: 'local-preview-fixture', expectedWaitingText: expected, ...facts, contrastRatio: ratio, backgroundLuminance: bgLum, screenshot });
}
for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const runtimeErrors = [], mutations = [];
  page.on('pageerror', error => runtimeErrors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') runtimeErrors.push(message.text()); });
  page.on('request', request => { if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method())) mutations.push({ method: request.method(), url: request.url() }); });
  try {
    await prepare(page, viewport.width, viewport.height);
    await inspect(page, viewport.width, viewport.height, 'ar');
    await inspect(page, viewport.width, viewport.height, 'en');
    if (runtimeErrors.length) failures.push(viewport.width + ': runtime/console errors: ' + runtimeErrors.join(' | '));
    if (mutations.length) failures.push(viewport.width + ': mutation requests observed: ' + JSON.stringify(mutations));
    for (const row of records.filter(row => row.viewport.width === viewport.width)) {
      row.runtimeErrors = runtimeErrors;
      row.mutationRequests = mutations;
    }
  } catch (error) { failures.push(viewport.width + ': ' + error.message); }
  finally { await context.close(); }
}
const summary = {
  status: failures.length ? 'failed' : 'passed', sourceOrigin: origin, sourceClassification: 'local-preview-fixture',
  role: 'teacher', sessionFixtureId: fixtureId, productionWrites: 0, productionDeletes: 0, records, failures
};
await writeFile(path.join(out, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
console.log(JSON.stringify(summary));
await browser.close();
if (failures.length) process.exit(1);
