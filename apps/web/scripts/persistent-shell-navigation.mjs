import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const origin = process.env.VISUAL_BASE_URL || 'http://127.0.0.1:4173';
const out = path.resolve('artifacts/persistent-shell');
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ headless: true });
const failures = [];

async function login(page, role) {
  const email = role === 'student'
    ? 'youssef@ward.demo'
    : role === 'teacher'
      ? 'ahmed@ward.demo'
      : 'admin@ward.demo';

  await page.goto(origin + '/login', { waitUntil: 'domcontentloaded' });
  const emailInput = page.locator('input[type="email"]');
  if (!(await emailInput.isVisible())) {
    const disclosure = page.locator('details.form-disclosure').first();
    if (await disclosure.count()) await disclosure.locator('summary').click();
  }
  await emailInput.waitFor({ state: 'visible' });
  await emailInput.fill(email);
  await page.locator('input[type="password"]').fill('ward123');
  await page.locator('button[type="submit"]').click();
  await page.waitForURL(url => url.pathname === '/' + role || url.pathname === '/' + role + '/');
  await page.waitForSelector('.app-topbar');
  await page.waitForSelector('.mobile-bottom-nav');
}

async function verifyRole(role) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1
  });
  page.setDefaultTimeout(8000);
  page.setDefaultNavigationTimeout(12000);
  const runtimeErrors = [];
  let stage = 'login';
  page.on('pageerror', error => runtimeErrors.push(error.message));

  try {
    await login(page, role);
    stage = 'capture initial shell';
    await page.evaluate(() => {
      window.__wirdShellNodes = {
        topbar: document.querySelector('.app-topbar'),
        bottomNav: document.querySelector('.mobile-bottom-nav')
      };
      // Give the browser enough scroll range to exercise the direction behavior
      // even when a role's current demo page is short.
      document.body.style.minHeight = '1800px';
      window.scrollTo(0, 0);
    });

    const initial = await page.evaluate(() => ({
      topbarPosition: getComputedStyle(document.querySelector('.app-topbar')).position,
      bottomNavPosition: getComputedStyle(document.querySelector('.mobile-bottom-nav')).position,
      width: document.documentElement.scrollWidth,
      viewport: innerWidth
    }));
    if (initial.topbarPosition !== 'sticky') failures.push(role + ': app bar must stay sticky outside page content');
    if (initial.bottomNavPosition !== 'fixed') failures.push(role + ': bottom bar must be fixed to the viewport');
    if (initial.width > initial.viewport) failures.push(role + ': shell has horizontal overflow at 390px');

    await page.evaluate(() => { window.scrollTo(0, 320); window.dispatchEvent(new Event('scroll')); });
    await page.waitForFunction(() => window.scrollY >= 300);
    await page.waitForFunction(() => !document.querySelector('.mobile-bottom-nav')?.classList.contains('is-hidden'));
    const stickyTop = await page.locator('.app-topbar').evaluate(el => el.getBoundingClientRect().top);
    if (Math.abs(stickyTop) > 2) failures.push(role + ': sticky app bar moved away from the viewport top: ' + stickyTop);

    await page.evaluate(() => { window.scrollTo(0, 150); window.dispatchEvent(new Event('scroll')); });
    await page.waitForFunction(() => document.querySelector('.mobile-bottom-nav')?.classList.contains('is-hidden'));
    await page.evaluate(() => { window.scrollTo(0, 320); window.dispatchEvent(new Event('scroll')); });
    await page.waitForFunction(() => !document.querySelector('.mobile-bottom-nav')?.classList.contains('is-hidden'));

    stage = 'navigate without remounting shell';
    // Reset to the top so browser focus/anchor restoration cannot immediately
    // re-hide the bar while this assertion is checking route persistence.
    await page.evaluate(() => { window.scrollTo(0, 0); window.dispatchEvent(new Event('scroll')); });
    await page.waitForFunction(() => !document.querySelector('.mobile-bottom-nav')?.classList.contains('is-hidden'));
    if (role === 'student') {
      await page.locator('.mobile-bottom-nav a[href="/student?tab=classes"]').click();
      await page.waitForURL(url => url.pathname === '/student' && url.searchParams.get('tab') === 'classes');
    } else {
      await page.locator('.top-avatar-button').click();
      await page.locator('#academy-drawer a[href="/' + role + '/learning"]').click();
      await page.waitForURL(url => url.pathname === '/' + role + '/learning');
    }

    stage = 'wait for shell restoration after route change';
    await page.waitForFunction(() => !document.querySelector('.mobile-bottom-nav')?.classList.contains('is-hidden'));
    stage = 'assert shell identity';
    const identity = await page.evaluate(() => ({
      topbarPreserved: window.__wirdShellNodes.topbar === document.querySelector('.app-topbar'),
      bottomNavPreserved: window.__wirdShellNodes.bottomNav === document.querySelector('.mobile-bottom-nav'),
      topbarCount: document.querySelectorAll('.app-topbar').length,
      bottomNavCount: document.querySelectorAll('.mobile-bottom-nav').length,
      bottomNavVisible: !document.querySelector('.mobile-bottom-nav')?.classList.contains('is-hidden')
    }));
    if (!identity.topbarPreserved || !identity.bottomNavPreserved ||
        identity.topbarCount !== 1 || identity.bottomNavCount !== 1) {
      failures.push(role + ': app shell remounted during nested navigation: ' + JSON.stringify(identity));
    }
    if (!identity.bottomNavVisible) failures.push(role + ': bottom navigation did not restore after route navigation');

    await page.screenshot({ path: path.join(out, role + '-persistent-shell-390.png'), fullPage: true });
    if (runtimeErrors.length) failures.push(role + ': runtime errors: ' + runtimeErrors.join(' | '));
    console.log('PASS persistent shell', role, { initial, stickyTop, identity });
  } catch (error) {
    failures.push(role + ' [' + stage + ']: ' + error.message);
    await page.screenshot({ path: path.join(out, role + '-failure-390.png'), fullPage: true }).catch(() => {});
  } finally {
    await page.close();
  }
}

try {
  for (const role of ['student', 'teacher', 'admin']) await verifyRole(role);
} finally {
  await browser.close();
}

if (failures.length) {
  console.error('PERSISTENT SHELL FAILURES', failures);
  process.exitCode = 1;
} else {
  console.log('PASS: app shell persists across student, teacher, and admin routes; sticky topbar and directional mobile bottom nav work at 390px.');
}
