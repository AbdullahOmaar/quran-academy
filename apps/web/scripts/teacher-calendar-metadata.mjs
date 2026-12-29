import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const origin = process.env.WIRD_PREVIEW_URL || 'http://127.0.0.1:4173';
const out = join(process.cwd(), 'artifacts', 'teacher-calendar');
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true });

const fixture = {
  id: 'fixture-missing-session-metadata',
  student: 'مريم علي',
  studentId: 's2',
  teacher: 'الشيخ أحمد عبد الرحمن',
  teacherId: 't1',
  date: new Date().toISOString().slice(0, 10),
  time: '10:00',
  status: 'planned',
  mode: 'in_person'
};

async function openTeacherCalendar(language) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1
  });
  const page = await context.newPage();

  await page.goto(origin + '/login', { waitUntil: 'domcontentloaded' });
  if (language === 'en') {
    await page.evaluate(() => localStorage.setItem('ward-language-v1', 'en'));
    await page.reload({ waitUntil: 'domcontentloaded' });
  }

  await page.locator('input[type="email"]').fill('ahmed@ward.demo');
  await page.locator('input[type="password"]').fill('ward123');
  await page.locator('button[type="submit"]').click();
  await page.waitForURL(url => url.pathname === '/teacher' || url.pathname === '/teacher/');
  await page.goto(origin + '/teacher?tab=calendar', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.class-row');

  // Each locale gets its own isolated context and its own fixture. This avoids
  // relying on a language toggle to rerender page content or on a second reload
  // to preserve test-only localStorage data.
  await page.evaluate((row) => {
    const key = 'ward-sessions-v1';
    const rows = JSON.parse(localStorage.getItem(key) || '[]');
    const next = rows.filter(item => item.id !== row.id);
    next.push(row);
    localStorage.setItem(key, JSON.stringify(next));
  }, fixture);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.querySelectorAll('.class-row').length > 0);
  await page.locator('.class-row').filter({ hasText: 'مريم علي' }).waitFor({ state: 'visible' });

  return { context, page };
}

async function assertFallback(page, language) {
  const rows = await page.locator('.class-row').allInnerTexts();
  const student = language === 'ar' ? 'مريم علي' : 'Mariam Ali';
  const title = language === 'ar' ? 'حصة بدون عنوان' : 'Untitled class';
  const duration = language === 'ar' ? 'المدة غير محددة' : 'Duration not set';
  const row = rows.find(text => text.includes(student) && text.includes(title));
  if (!row || !row.includes(duration) || /undefined|null/.test(row)) {
    const actual = await page.evaluate(() => ({
      lang: document.documentElement.lang,
      direction: document.documentElement.dir,
      storedLanguage: localStorage.getItem('ward-language-v1'),
      sessions: JSON.parse(localStorage.getItem('ward-sessions-v1') || '[]')
        .filter(item => item.id === 'fixture-missing-session-metadata'),
      rows: Array.from(document.querySelectorAll('.class-row')).map(node => node.innerText)
    }));
    throw new Error(`Missing localized fallback (${language}): ${JSON.stringify(actual)}`);
  }
  return row;
}

try {
  const arabic = await openTeacherCalendar('ar');
  try {
    const arText = await assertFallback(arabic.page, 'ar');
    await arabic.page.screenshot({ path: join(out, 'teacher-calendar-ar-390.png'), fullPage: true });
    console.log('PASS Arabic 390px fallback:', arText);

    // Switching language must rerender the teacher page content, not only the shell.
    await arabic.page.locator('.top-translate-toggle').click();
    await arabic.page.getByRole('group', { name: 'اختيار اللغة' }).getByRole('button', { name: 'English', exact: true }).click();
    await arabic.page.waitForFunction(() => document.documentElement.lang === 'en' && document.documentElement.dir === 'ltr');
    await arabic.page.locator('.class-row').filter({ hasText: 'Untitled class' }).waitFor({ state: 'visible' });
    const enText = await assertFallback(arabic.page, 'en');
    const seededDemoTitles = [
      { ar: 'تسميع ومراجعة الورد اليومي', en: 'Daily wird recitation & review' },
      { ar: 'حفظ سورة آل عمران', en: 'Aal-Imran memorization' }
    ];
    const englishCalendarRows = await arabic.page.locator('.class-row').allInnerTexts();
    const missingSeededTranslations = seededDemoTitles.filter(({ ar, en }) =>
      !englishCalendarRows.some(row => row.includes(en) && !row.includes(ar))
    );
    if (missingSeededTranslations.length) {
      throw new Error('Seeded demo session titles did not render in English: ' + JSON.stringify({
        missing: missingSeededTranslations,
        language: await arabic.page.locator('html').getAttribute('lang'),
        rows: englishCalendarRows
      }));
    }
    console.log('PASS English seeded demo session titles:', seededDemoTitles.map(item => item.en).join(' | '));
    await arabic.page.screenshot({ path: join(out, 'teacher-calendar-en-390.png'), fullPage: true });

    await arabic.page.locator('.top-avatar-button').click();
    await arabic.page.locator('#academy-drawer .theme-mode-control').click();
    await arabic.page.locator('body[data-theme="dark"]').waitFor();
    await arabic.page.locator('#academy-drawer .close-side').click();
    await arabic.page.locator('#academy-drawer').waitFor({ state: 'hidden' });

    const darkText = await assertFallback(arabic.page, 'en');
    if (darkText !== enText) throw new Error('English fallback changed in dark mode: ' + darkText);
    await arabic.page.screenshot({ path: join(out, 'teacher-calendar-en-dark-390.png'), fullPage: true });
    console.log('PASS English/dark 390px fallback:', darkText);
  } finally {
    await arabic.context.close();
  }

  console.log('PASS: malformed teacher session metadata has 390px AR/EN/dark and live locale-switch evidence.');
} finally {
  await browser.close();
}
