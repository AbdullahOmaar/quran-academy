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

    stage = 'verify canonical navigation surfaces';
    const expectedPrimary = {
      student: ['/student', '/student?tab=classes', '/student/learning', '/student?tab=chat'],
      teacher: ['/teacher', '/teacher?tab=calendar', '/teacher?tab=students', '/teacher?tab=chat'],
      admin: ['/admin', '/admin?tab=people', '/admin?tab=sessions', '/admin?tab=plans']
    }[role];
    const expectedAll = {
      student: ['/student', '/student?tab=calendar', '/student?tab=classes', '/student?tab=journal', '/student?tab=evaluations', '/student?tab=payments', '/student?tab=certificates', '/student?tab=chat', '/student/learning'],
      teacher: ['/teacher', '/teacher?tab=calendar', '/teacher?tab=students', '/teacher?tab=student-evaluations', '/teacher?tab=postponements', '/teacher?tab=reviews', '/teacher?tab=chat', '/teacher/learning'],
      admin: ['/admin', '/admin?tab=plans', '/admin?tab=placement', '/admin?tab=home-metrics', '/admin?tab=people', '/admin?tab=groups', '/admin?tab=calendar', '/admin?tab=sessions', '/admin?tab=postponements', '/admin?tab=records', '/admin?tab=notifications', '/admin?tab=reports', '/admin?tab=payments', '/admin?tab=certificates', '/admin?tab=chats', '/admin/learning']
    }[role];
    const navigation = await page.evaluate(() => ({
      primary: Array.from(document.querySelectorAll('.mobile-bottom-nav a')).map(el => el.getAttribute('href')),
      drawer: Array.from(document.querySelectorAll('#academy-drawer .side-nav > a')).map(el => el.getAttribute('href'))
    }));
    const expectedDrawer = expectedAll.filter(path => !expectedPrimary.includes(path));
    if (JSON.stringify(navigation.primary) !== JSON.stringify(expectedPrimary))
      failures.push(role + ': primary destinations/order drifted: ' + JSON.stringify(navigation.primary));
    if (JSON.stringify(navigation.drawer) !== JSON.stringify(expectedDrawer))
      failures.push(role + ': drawer destinations/order drifted: ' + JSON.stringify(navigation.drawer));
    if (new Set(navigation.primary).size !== navigation.primary.length || new Set(navigation.drawer).size !== navigation.drawer.length)
      failures.push(role + ': duplicate navigation destination detected');
    if (navigation.primary.some(path => navigation.drawer.includes(path)))
      failures.push(role + ': a primary destination is duplicated in the drawer');

    const avatarButton = page.locator('.top-avatar-button');
    const waitForDrawerState = async (expectedOpen, transition) => {
      await page.waitForFunction(({ open }) => {
        const drawer = document.querySelector('#academy-drawer');
        const trigger = document.querySelector('.top-avatar-button');
        return Boolean(drawer?.classList.contains('open')) === open &&
          drawer?.getAttribute('aria-hidden') === String(!open) &&
          trigger?.getAttribute('aria-expanded') === String(open);
      }, { open: expectedOpen }, { timeout: 8000 }).catch(async error => {
        const actual = await page.evaluate(() => ({
          openClass: document.querySelector('#academy-drawer')?.classList.contains('open') ?? false,
          ariaHidden: document.querySelector('#academy-drawer')?.getAttribute('aria-hidden'),
          ariaExpanded: document.querySelector('.top-avatar-button')?.getAttribute('aria-expanded')
        }));
        throw new Error(transition + ' did not settle: ' + JSON.stringify(actual) + '; ' + error.message);
      });
    };

    stage = 'open drawer with avatar';
    await avatarButton.click();
    await waitForDrawerState(true, role + ': avatar open');

    stage = 'close drawer with close button';
    await page.locator('#academy-drawer .close-side').click();
    await waitForDrawerState(false, role + ': close button');

    stage = 'reopen drawer before scrim test';
    await avatarButton.click();
    await waitForDrawerState(true, role + ': avatar reopen');

    stage = 'close drawer with real scrim pointer';
    const scrimPoint = await page.locator('.sidebar-scrim').evaluate(scrim => {
      const drawer = document.querySelector('#academy-drawer');
      const candidates = [];
      const y = Math.floor(innerHeight / 2);
      // Find a viewport coordinate whose actual hit target is the scrim.
      // The drawer intentionally layers above the full-screen scrim.
      for (let x = 2; x < innerWidth - 2; x += 2) {
        const hit = document.elementFromPoint(x, y);
        if (hit === scrim || scrim.contains(hit)) {
          candidates.push({ x, y, hit: hit?.tagName + (hit?.className ? '.' + String(hit.className).replace(/\\s+/g, '.') : '') });
        }
      }
      if (!candidates.length) {
        const rect = drawer.getBoundingClientRect();
        throw new Error('no exposed scrim hit target at viewport midpoint; drawer=' +
          JSON.stringify({ left: rect.left, right: rect.right, width: rect.width }) +
          '; scrim=' + JSON.stringify(scrim.getBoundingClientRect().toJSON()));
      }
      // Prefer the exposed point furthest from the drawer edge.
      const drawerRect = drawer.getBoundingClientRect();
      candidates.sort((a, b) => {
        const da = Math.min(Math.abs(a.x - drawerRect.left), Math.abs(a.x - drawerRect.right));
        const db = Math.min(Math.abs(b.x - drawerRect.left), Math.abs(b.x - drawerRect.right));
        return db - da;
      });
      return candidates[0];
    });
    await page.mouse.click(scrimPoint.x, scrimPoint.y);
    await waitForDrawerState(false, role + ': scrim pointer');

    stage = 'reopen drawer before Escape test';
    await avatarButton.click();
    await waitForDrawerState(true, role + ': avatar reopen for Escape');

    stage = 'close drawer with Escape';
    await page.keyboard.press('Escape');
    await waitForDrawerState(false, role + ': Escape');

    await page.evaluate(() => { window.scrollTo(0, 320); window.dispatchEvent(new Event('scroll')); });
    await page.waitForFunction(() => window.scrollY >= 300);
    await page.waitForFunction(() => !document.querySelector('.mobile-bottom-nav')?.classList.contains('is-hidden'));
    const stickyTop = await page.locator('.app-topbar').evaluate(el => el.getBoundingClientRect().top);
    if (Math.abs(stickyTop) > 2) failures.push(role + ': sticky app bar moved away from the viewport top: ' + stickyTop);

    await page.evaluate(() => { window.scrollTo(0, 150); window.dispatchEvent(new Event('scroll')); });
    await page.waitForFunction(() => !document.querySelector('.mobile-bottom-nav')?.classList.contains('is-hidden'));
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
