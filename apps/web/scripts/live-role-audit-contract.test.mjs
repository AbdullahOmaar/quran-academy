import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const desktop = readFileSync(new URL('./live-g3-desktop-english.mjs', import.meta.url), 'utf8');
const liveHome = readFileSync(new URL('./live-home-390.mjs', import.meta.url), 'utf8');
const workflow = readFileSync(new URL('../../../.github/workflows/live-production-role-mushaf.yml', import.meta.url), 'utf8');
const filledDemoWorkflow = readFileSync(new URL('../../../.github/workflows/live-filled-demo-390.yml', import.meta.url), 'utf8');
const buildWorkflow = readFileSync(new URL('../../../.github/workflows/typescript-build.yml', import.meta.url), 'utf8');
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


test('desktop role drawer evidence waits until the complete drawer is inside the viewport', () => {
  assert.match(desktop, /async function waitDrawerFullyOpen\(\)/);
  assert.match(desktop, /rect\.width >= 240 && rect\.left >= -1 && rect\.right <= window\.innerWidth \+ 1/);
  assert.match(desktop, /drawerFullyInViewport/);
  assert.match(desktop, /!metrics\.drawerFullyInViewport/);
  assert.match(desktop, /await waitDrawerFullyOpen\(\)/);
});


test('exact-head CI runs the live desktop drawer geometry contract and uploads its screenshots', () => {
  const step = buildWorkflow
    .split('      - name: Verify full desktop drawer geometry for student, teacher and admin at 1440px')[1]
    ?.split('      - name: Verify malformed teacher calendar metadata at 390px')[0] || '';
  assert.ok(step.includes('node scripts/live-g3-desktop-english.mjs'));
  assert.ok(step.includes('LIVE_VISUAL_BASE_URL: http://127.0.0.1:4173'));
  assert.ok(buildWorkflow.includes('apps/web/artifacts/g3-live-desktop-english/'));
});

test('post-deploy home and Bottom Sheet verification receives the exact deployed commit SHA', () => {
  const homeStep = filledDemoWorkflow
    .split('      - name: Verify deployed public homepage and admin Bottom Sheet at 390px')[1]
    ?.split('      - name: Verify public desktop English homepage')[0] || '';
  assert.ok(homeStep.includes('LIVE_EXPECTED_COMMIT: ${{ github.event.workflow_run.head_sha }}'));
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
  assert.match(bottomSheet, /inset:auto 0 calc\(var\(--wird-bottom-nav-height\) \+ 2px\) 0!important/);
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
  assert.ok(desktop.includes("const drawerAlreadyOpen = await drawer.evaluate"));
  assert.ok(desktop.includes("if (!drawerAlreadyOpen) await page.locator('.top-avatar-button').click()"));
  assert.ok(desktop.includes("button.sidebar-scrim"));
  assert.ok(!desktop.includes("await page.locator('.top-avatar-button').click();\\n  await page.waitForFunction"));
});

test('post-deploy live audit discovers every visible same-role destination at 390px and 1440px', () => {
  const matrix = readFileSync(new URL('./live-role-screen-matrix.mjs', import.meta.url), 'utf8');
  assert.match(matrix, /width: 390, height: 844/);
  assert.match(matrix, /width: 1440, height: 1000/);
  assert.match(matrix, /\.side-nav a/);
  assert.match(matrix, /same-role/);
  assert.match(matrix, /LIVE ROLE SCREEN MATRIX/);
  assert.match(matrix, /documentWidth > viewport\.width/);
  assert.match(matrix, /bottomNav\?\.visible/);
  assert.match(matrix, /runtimeErrors/);
  assert.match(matrix, /demo_visual_only/);
  const liveWorkflow = readFileSync(new URL('../../../.github/workflows/live-production-role-mushaf.yml', import.meta.url), 'utf8');
  assert.ok(liveWorkflow.includes('node scripts/live-role-screen-matrix.mjs'));
  assert.ok(liveWorkflow.includes('apps/web/artifacts/live-role-screen-matrix/'));
});


test('post-deploy 390px homepage waits for the exact Pages commit and entry asset before DOM assertions', () => {
  const waitIndex = liveHome.indexOf('const deployment = await waitForExactDeployment()');
  const navigationIndex = liveHome.indexOf('await page.goto(origin +');
  assert.ok(waitIndex >= 0 && navigationIndex > waitIndex, 'exact deployment readiness must precede browser navigation');
  assert.match(liveHome, /LIVE_EXPECTED_COMMIT/);
  assert.match(liveHome, /LIVE_SHEET_FIXTURE_ONLY === 'true'/);
  assert.ok(liveHome.includes("process.env.GITHUB_REF === 'refs/heads/main'"));
  assert.match(liveHome, /not_required_for_public_homepage_smoke/);
  assert.match(liveHome, /wird-build-commit/);
  assert.ok(liveHome.includes('html.match(/<meta\\b'));
  assert.match(liveHome, /cache: 'no-store'/);
  assert.match(liveHome, /method: 'HEAD'/);
  assert.match(liveHome, /Cloudflare Pages did not serve the exact expected commit/);
  assert.match(liveHome, /#root > \*.*waitFor/);
});
