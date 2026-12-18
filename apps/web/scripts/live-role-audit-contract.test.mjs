import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const desktop = readFileSync(new URL('./live-g3-desktop-english.mjs', import.meta.url), 'utf8');
const workflow = readFileSync(new URL('../../../.github/workflows/live-production-role-mushaf.yml', import.meta.url), 'utf8');
const plans = readFileSync(new URL('../src/PlansAdmin.tsx', import.meta.url), 'utf8');
const publicSite = readFileSync(new URL('../src/PublicSiteSections.tsx', import.meta.url), 'utf8');
const bottomSheet = readFileSync(new URL('../src/bottom-sheet-standard.css', import.meta.url), 'utf8');
const navigation = readFileSync(new URL('../src/lib/role-navigation.ts', import.meta.url), 'utf8');

test('desktop role tour validates the actual role-home route, not a translated display label', () => {
  assert.match(desktop, /navContainsRoleHome:\s*navLinks\.some\(link => new URL\(link\.href\)\.pathname === expectedHomeRoute\)/);
  assert.match(desktop, /!metrics\.navContainsRoleHome/);
  assert.doesNotMatch(desktop, /navContainsOverview|nav\.includes\('Overview'\)/);
  assert.match(desktop, /academy-drawer\.sidebar\.open/);
  assert.match(desktop, /\.top-avatar-button/);
});

test('post-deploy Mushaf status requires an explicit persisted PASS summary', () => {
  assert.match(workflow, /apps\/web\/artifacts\/live-mushaf-390\/summary\.json/);
  assert.match(workflow, /apps\/web\/artifacts\/live-production-readiness/);
  assert.match(workflow, /mushafEvidence\?\.status === 'passed'/);
  assert.match(workflow, /mushafEvidence\?\.status === 'blocked_missing_owner_managed_credentials'/);
  assert.match(workflow, /'failed_or_no_evidence'/);
  assert.match(workflow, /adminPricingOutcome/);
  assert.match(workflow, /passed_with_owner_blocker/);
  assert.match(workflow, /requiredPass && optionalEvidenceValid/);
  assert.doesNotMatch(workflow, /process\.env\.MUSHAF_OUTCOME\s*\|\|/);
});

test('production pricing remains sourced from admin-managed records; demo admin never fabricates editable prices', () => {
  assert.match(publicSite, /loadAcademyPlans\(true\)/);
  assert.match(plans, /loadAcademyPlans\(\)/);
  assert.match(plans, /saveAcademyPlan/);
  assert.match(plans, /if\(demo\)return/);
  assert.match(plans, /price:'قيد التحديث'|price:0/);
  assert.match(plans, /تعذر حفظ الباقة حاليًا\. تحقق من البيانات والصلاحيات ثم حاول مجددًا\./);
  assert.doesNotMatch(plans, /e instanceof Error\?e\.message/);
});

test('compact mobile sheets scroll internally and remain above the persistent navigation boundary', () => {
  assert.match(bottomSheet, /overflow-y:auto/);
  assert.match(bottomSheet, /overscroll-behavior:contain/);
  assert.match(bottomSheet, /inset:auto 0 var\(--wird-bottom-nav-height\) 0!important/);
  assert.match(bottomSheet, /body:has\(details\.form-disclosure\[open\]\[data-os223-presentation="sheet"\]\) \.mobile-bottom-nav/);
  assert.match(bottomSheet, /z-index:2147483000!important/);
  assert.match(bottomSheet, /\.notification-popover/);
  assert.match(bottomSheet, /top:calc\(100% \+ 10px\)!important/);
});

test('each role keeps its own canonical home route for the drawer', () => {
  for (const role of ['student', 'teacher', 'admin']) {
    assert.match(navigation, new RegExp(role + ': \\['));
    assert.match(navigation, new RegExp("key: 'overview', path: '/" + role + "'"));
  }
});

test('desktop role tour preserves route screenshot and structured metrics before any failing assertion', () => {
  assert.ok(desktop.includes("const evidenceName = label.replaceAll('/', '-')"));
  assert.ok(desktop.includes("await page.screenshot({ path: path.join(out, screenshot), fullPage: true })"));
  assert.ok(desktop.includes("LIVE DESKTOP ROLE METRICS"));
  assert.ok(desktop.includes("JSON.stringify(routeEvidence, null, 2)"));
});

test('desktop role tour opens the drawer idempotently and closes it through the scrim', () => {
  assert.match(desktop, /const drawerAlreadyOpen = await drawer\\.evaluate/);
  assert.match(desktop, /if \\(!drawerAlreadyOpen\\) await page\\.locator\\('\.top-avatar-button'\\)\\.click\\(\\)/);
  assert.match(desktop, /button\\.sidebar-scrim/);
  assert.doesNotMatch(desktop, /await page\\.locator\\('\.top-avatar-button'\\)\\.click\\(\\);\\s*await page\\.waitForFunction/);
});
