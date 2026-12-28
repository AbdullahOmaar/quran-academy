import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isProductionWriteAllowed, LOCAL_PREVIEW_BRANCH_PREFIXES } from './production-write-allowlist.mjs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const desktop = read('./live-g3-desktop-english.mjs');
const spaNavigation = read('./live-spa-navigation.mjs');
const nusukTheme = read('./live-nusuk-theme-matrix.mjs');
const nusukThemeCss = read('../public/internal-nusuk-theme.css');
const postponement = read('./live-postponement-390.mjs');
const readiness = read('./live-production-readiness.mjs');
const liveHome = read('./live-home-390.mjs');
const learningRoute = read('./live-learning-route-focused-audit.mjs');
const bottomNav = read('./live-bottom-nav-end-scroll-390.mjs');
const workflow = read('../../../.github/workflows/live-production-role-mushaf.yml');
const filledDemoWorkflow = read('../../../.github/workflows/live-filled-demo-390.yml');
const osMushafWorkflow = read('../../../.github/workflows/os213-215-live-mushaf.yml');
const manualDemoWorkflow = read('../../../.github/workflows/live-demo-proof.yml');
const buildWorkflow = read('../../../.github/workflows/typescript-build.yml');
const plans = read('../src/PlansAdmin.tsx');
const app = read('../src/App.tsx');
const publicSite = read('../src/PublicSiteSections.tsx');
const bottomSheet = read('../src/bottom-sheet-standard.css');
const navigation = read('../src/lib/role-navigation.ts');
const matrix = read('./live-role-screen-matrix.mjs');
const bottomSheetMatrix = read('./role-bottom-sheet-matrix.mjs');
const markCss = read('../src/WirdMushafMark.css');
const filledDemo = read('./live-filled-demo-390.mjs');
const liveLesson = read('./live-lesson-assessment-e2e.mjs');
const liveRealClass = read('./live-real-class-390.mjs');
const authRetry = read('./live-auth-retry.mjs');
const learningPage = read('../src/LearningModulesPage.tsx');
const syncClient = read('../src/lib/sync.tsx');
const syncLearning = read('../src/lib/sync-learning.ts');
const bottomNavEndScroll = read('./live-bottom-nav-end-scroll-390.mjs');
const visibleDirectoryMigration = read('../../../supabase/migrations/20261220104500_os211_directory_query_plan.sql');

function includesAll(source, fragments, message) {
  for (const fragment of fragments) assert.ok(source.includes(fragment), message + ': ' + fragment);
}

test('Nusuk app bar controls stay horizontal at every viewport', () => {
  includesAll(nusukThemeCss, ['#root .app-shell .app-topbar .top-actions{display:flex!important;flex-direction:row!important;align-items:center!important;flex-wrap:nowrap!important;}', ':root:not([data-theme="dark"]) #root .app-shell .overview-dashboard-card > span{color:#52645a!important}'], 'Nusuk shell layout and accessible dashboard caption contrast');
});

test('desktop role tour validates role-home route and drawer geometry', () => {
  includesAll(desktop, ['navContainsRoleHome:', 'expectedHomeRoute', 'waitDrawerFullyOpen()', 'drawerFullyInViewport', 'academy-drawer.sidebar.open', '.top-avatar-button'], 'desktop tour contract');
  assert.ok(!desktop.includes('navContainsOverview'));
});
test('desktop drawer CI captures 1440px evidence', () => {
  const step = buildWorkflow.split('      - name: Verify full desktop drawer geometry for student, teacher and admin at 1440px')[1]?.split('      - name: Verify malformed teacher calendar metadata at 390px')[0] || '';
  includesAll(step, ['node scripts/live-g3-desktop-english.mjs', 'LIVE_VISUAL_BASE_URL: http://127.0.0.1:4173'], 'desktop CI step');
  assert.ok(buildWorkflow.includes('apps/web/artifacts/g3-live-desktop-english/'));
});
test('live production checks require exact commit and fail-closed authenticated evidence', () => {
  assert.ok(filledDemoWorkflow.includes('LIVE_EXPECTED_COMMIT: ${{ github.event.workflow_run.head_sha }}'));
  const sharedAccountConcurrency = 'wird-live-production-qa-shared-accounts';
  assert.ok([filledDemoWorkflow, manualDemoWorkflow].every(source => source.includes(`group: ${sharedAccountConcurrency}`)), 'authenticated post-deploy workflows using shared demo identities must serialize globally');
  assert.ok(workflow.includes(`group: ${sharedAccountConcurrency}`),
    'live QA preserves one global lock for ordinary and read-only runs using shared accounts');
  assert.ok(workflow.includes('cancel-in-progress: false') &&
    filledDemoWorkflow.includes('cancel-in-progress: false') && manualDemoWorkflow.includes('cancel-in-progress: false'),
    'live QA and authenticated shared-account workflows never cancel an in-flight journey');
  assert.ok(!osMushafWorkflow.includes('concurrency:'), 'static OS Mushaf build and contract checks must not occupy the shared live-account lock');
  const productionReadinessStart=workflow.indexOf('name: Wait for exact production commit and bundle, capture home and login');
  const productionReadinessEnd=workflow.indexOf('name: Syntax-check WIRD-22 read-only teacher availability probe');
  assert.doesNotMatch(workflow.slice(productionReadinessStart,productionReadinessEnd),/steps\.pr_preview\.outcome/,'production baseline readiness must not depend on a later PR preview');
  includesAll(workflow, ['apps/web/artifacts/live-mushaf-390/summary.json', 'apps/web/artifacts/live-production-readiness', "mushafEvidence?.status === 'passed'", 'failed_or_no_evidence', 'adminPricingOutcome', 'requiredPass'], 'Mushaf evidence contract');
  assert.ok(!workflow.includes('optionalEvidenceValid') && !workflow.includes('deferred_until_deploy'), 'production evidence cannot be optional or deferred');
  assert.ok(workflow.includes('const previewOnlyBatch') && workflow.includes("roleScreenEvidence?.authentication === 'BLOCKED-OWNER'"), 'owner-blocked candidate preview evidence remains explicitly separate from mandatory production evidence');
  assert.ok(!workflow.includes('process.env.MUSHAF_OUTCOME'));
});
test('pricing and Bottom Sheet constraints remain intact', () => {
  includesAll(app, ["if(!adminTimezone)"], 'admin cannot schedule against an unloaded academy timezone');
  includesAll(publicSite, ['loadAcademyPlans(true)'], 'public dynamic pricing');
  includesAll(plans, ['loadAcademyPlans()', 'saveAcademyPlan', 'if(demo)return', 'Plan management coming soon', 'feature-coming-soon', 'تعذر حفظ الباقة حاليًا', 'new Intl.NumberFormat(locale()'], 'admin pricing');
  includesAll(app, ["function isLocalDemoUser(user:User|null|undefined):boolean", "!user.authUserId", "<PlansAdmin people={people} demo={isLocalDemoUser(user)}/>"] , 'only local fixture identities use presentation-only plan mode');
  assert.ok(!app.includes("<PlansAdmin people={people} demo={user.email.endsWith('@ward.demo')}/>") , 'authenticated Supabase demo accounts must retain real admin plan editing');
  includesAll(bottomSheet, ['overflow-y:auto', 'overscroll-behavior:contain', 'calc(var(--wird-bottom-nav-height) + 2px)', 'body:has(details.form-disclosure[open][data-os223-presentation="sheet"]) .mobile-bottom-nav', 'z-index:2147483000!important'], 'Bottom Sheet contract');
});
test('post-deploy matrix uses actual Supabase Auth for all roles and both viewport sizes', () => {
  includesAll(matrix, ['width: 390, height: 844', 'width: 1440, height: 1000', 'LIVE_DEMO_', 'auth/v1/token', 'authenticated_supabase', 'LIVE ROLE SCREEN MATRIX', 'documentWidth > viewport.width', 'bottomNav', 'runtimeErrors'], 'authenticated role matrix');
  includesAll(matrix, ['async function navigateWithinAuthenticatedApp(page, target)', 'await navigateWithinAuthenticatedApp(page, route.href)'], 'role matrix preserves the authenticated SPA session');
  includesAll(bottomSheetMatrix, ["await navigateWithinAuthenticatedApp(page,'/teacher?tab=student-evaluations')"], 'teacher assessment sheet audit preserves the authenticated SPA session');
  assert.ok(!bottomSheetMatrix.includes("await page.goto(origin+'/teacher?tab=student-evaluations'"), 'teacher assessment sheet audit must not hard-reload the authenticated session');
  assert.ok(!matrix.includes("await page.goto(route.href"), 'role matrix must not hard-reload between authenticated routes');
  includesAll(desktop, ['async function navigateWithinAuthenticatedApp(target)', 'await navigateWithinAuthenticatedApp(route)'], 'desktop role tour preserves the authenticated SPA session');
  assert.ok(!desktop.includes("await page.goto(origin + route"), 'desktop role tour must not hard-reload between authenticated routes');

  assert.ok(!matrix.includes('Quick sign in') && !matrix.includes('demo_visual_only') && !matrix.includes("sessionStorage.getItem('ward-user')"));
  assert.ok(workflow.includes('node scripts/live-role-screen-matrix.mjs'));
  const step = workflow.split('      - name: Audit every visible student, teacher and admin route at 390px and 1440px')[1]?.split('      - name: Audit interactive Bottom Sheets')[0] || '';
  includesAll(step, ['LIVE_DEMO_STUDENT_EMAIL', 'LIVE_DEMO_STUDENT_PASSWORD', 'LIVE_DEMO_TEACHER_EMAIL', 'LIVE_DEMO_TEACHER_PASSWORD', 'LIVE_DEMO_ADMIN_EMAIL', 'LIVE_DEMO_ADMIN_PASSWORD'], 'GitHub Actions role secrets');
});
test('Mushaf cover, leaves and spine move independently with reduced-motion support', () => {
  includesAll(markCss, ['.wird-mushaf-cover{animation:wird-float', '.wird-mushaf-page--left{transform-origin:57px 50px;animation:wird-left', '.wird-mushaf-page--right{transform-origin:63px 50px;animation:wird-right', '.wird-mushaf-spine{transform-origin:60px 50px;animation:wird-spine', '.wird-mushaf-ornament{animation:wird-ornament', '.wird-mushaf-base{stroke:#c6a56b!important;animation:wird-base', '.wird-mushaf-bookmark{transform-box:fill-box;transform-origin:top;animation:wird-bookmark', 'prefers-reduced-motion:reduce'], 'part-based Mushaf motion');
  const markRule = markCss.split('.wird-mushaf-mark{')[1]?.split('}')[0] || '';
  assert.ok(!markRule.includes('animation:'), 'the complete mark must not be animated as one image');
  assert.ok(liveHome.includes('LIVE_EXPECTED_COMMIT'));
});

test('private learning reads wait for restored Supabase auth and live proof matches the JWT subject', () => {
  includesAll(syncClient, ['export async function waitForAcademyAuthSession', 'supabase.auth.getSession()', 'supabase.auth.onAuthStateChange'], 'auth restoration guard');
  includesAll(learningPage, ['await waitForAcademyAuthSession()', 'Promise.allSettled([loadLearningContests()'], 'learning route waits before parallel reads');
  includesAll(syncLearning, ['waitForAcademyAuthSession', 'await waitForAcademyAuthSession();'], 'standalone homework loader guard');
  includesAll(syncLearning, ['await waitForAcademyAuthSession()', 'client.auth.getUser()', 'Your authenticated account could not be restored before loading homework'], 'homework read verifies the restored authenticated Supabase user before PostgREST');
  includesAll(filledDemo, ['function requestAuthSubject(request)', "Buffer.from(payload,'base64url')", 'requestAuthSubject(item.request())===authUserId', 'homework_assignments_with_state', 'no authenticated homework_assignments_with_state request'], 'live homework proof binds request and response diagnostics to the authenticated account');
});

test('post-deploy role, Bottom Sheet and lesson checks run independently and all required outcomes gate success', () => {
  includesAll(matrix, ["const state = document.querySelector('.workspace-state')", 'Authenticated workspace failed to load:', 'workspaceSettled', "getComputedStyle(state).display === 'none'", "getComputedStyle(state).visibility === 'hidden'"], 'role matrix accepts a hidden settled workspace state while still rejecting explicit errors');
  includesAll(nusukTheme, ["state=document.querySelector('.workspace-state')", "throw new Error('Workspace failed:", 'workspaceSettled', "getComputedStyle(state).display==='none'", "getComputedStyle(state).visibility==='hidden'"], 'Nusuk matrix accepts a hidden settled workspace state while still rejecting explicit errors');
  for (const source of [matrix, nusukTheme]) {
    assert.ok(!source.includes('&& !state') && !source.includes('&&!state'), 'a hidden workspace-state node must not be mistaken for an active loader');
  }
  includesAll(matrix, ['const restoredCard = page.locator(\'.person-profile-card\').first()', "await accountActions.waitFor({ state: 'visible', timeout: 5000 })", "details?.open && details.querySelector('.person-username-editor') && details.querySelector('.person-actions')", 'accountActions.evaluate(element => element.open)'], 'admin profile return rehydrates available account actions without requiring private email data');
  includesAll(bottomSheetMatrix, ["authenticationModes[role.key]='authenticated_supabase'", "authenticationModes[role.key]='BLOCKED-OWNER'", "response.url().includes('/auth/v1/token')", "await logout(page)"], 'live Bottom Sheet matrix separates authenticated proof from UI-only fallback');
  assert.ok(bottomSheetMatrix.includes('.demo-access button') && bottomSheetMatrix.includes('UI-only Bottom Sheet checks continue'), 'missing owner credentials must be explicit while allowing UI geometry coverage');
  includesAll(workflow, ["id: wait_live", "if: always() && steps.wait_live.outcome == 'success'", 'LIVE_LESSON_ASSESSMENT_OUTCOME', 'LIVE_REAL_CLASS_OUTCOME', "outcomes.real_class === 'success'", "outcomes.live_lesson_assessment === 'success'", "outcomes.mushaf_sync === 'success'", "outcomes.role_screen_matrix === 'success'", "outcomes.bottom_sheets === 'success'", "outcomes.authenticated_role_sessions === 'success'"], 'strict independent live outcomes gate');
  assert.ok(workflow.indexOf('Schedule or reuse one authenticated class') < workflow.indexOf('Verify live class idempotent reuse only after the first lifecycle passes') && workflow.indexOf('Verify live class idempotent reuse only after the first lifecycle passes') < workflow.indexOf('Verify authenticated live lesson and already-applied assessment') && workflow.indexOf('Verify authenticated live lesson and already-applied assessment') < workflow.indexOf('Prove same Quran word sync'), 'read-only lesson assessment and Mushaf checks must consume the same authenticated class');
  assert.ok(workflow.includes('name: Verify live class idempotent reuse only after the first lifecycle passes'));
  includesAll(workflow, ['id: live_class_retry', "if: always() && steps.wait_live.outcome == 'success'", "first.status !== 'passed'", 'refusing to retry or replace its failure', "const second = JSON.parse(fs.readFileSync(dir + 'summary.json', 'utf8'))", "repeatPassed: second.status === 'passed'", "second.adminReusedStartableSession === true", "second.teacher?.attendance?.reusedExistingAppliedReceipt === true", "second.teacher?.assessment?.reusedExistingAppliedReceipt === true", "second.homeworkAssignment?.reusedExistingAssignment === true", 'id: live_session_id', "idempotency?.status !== 'passed'", "evidence?.status !== 'passed'", "fs.appendFileSync(process.env.GITHUB_OUTPUT, `session_id=${sessionId}\\n`)", "ui_ux_only=true", "if: always() && steps.wait_live.outcome == 'success' && steps.batch_mode.outputs.ui_ux_only != 'true' && steps.batch_mode.outputs.workflow_only_batch != 'true' && steps.live_real_class.outcome == 'success'", "if: always() && steps.wait_live.outcome == 'success' && steps.batch_mode.outputs.ui_ux_only != 'true' && steps.batch_mode.outputs.workflow_only_batch != 'true' && steps.live_session_id.outcome == 'success'", "[ \"$LOCAL_PREVIEW_ALLOWED\" = \"true\" ]"], 'downstream live lesson and Mushaf proofs require a successful first class, then prove idempotent reuse without replacing a failed baseline');
  assert.ok(!workflow.includes('const baseline = first.status ===') && !workflow.includes('First live-class retry attempt recorded') && !workflow.includes('Second live-class retry attempt recorded'), 'failed class proof must not be retried into a pass');
  includesAll(authRetry, ['Observe exactly one password grant', 'password grant was not retried', 'const status = response.status()', 'if (status === 200) return response'], 'Supabase Auth proof is fail-fast');
  includesAll(authRetry, ['export async function waitForAcademyBootComplete', "page.locator('.academy-loader').waitFor({ state: 'attached'", "await waitForAcademyBootComplete(page);", "loader.getAttribute('aria-hidden') === 'true'", "!loader.classList.contains('visible')"], 'Supabase password grant waits for App session restoration before submission');
  assert.ok(!authRetry.includes('maxAttempts') && !authRetry.includes('retryDelayMs') && !authRetry.includes('continue;'), 'Auth password grants must never be retried');
  includesAll(liveLesson, ['const requestedSessionId=process.env.LIVE_DEMO_MUSHAF_SESSION_ID?.trim()', "if(!requestedSessionId)fail(", 'row?.id===requestedSessionId'], 'live lesson evidence is pinned to the newly scheduled class ID');
  includesAll(liveLesson, ["const state=document.querySelector('.workspace-state')", "state?.classList.contains('is-error')", "getComputedStyle(state).display==='none'", "getComputedStyle(state).visibility==='hidden'"], 'live lesson readiness accepts a hidden settled workspace state but still rejects explicit errors');
  includesAll(liveRealClass, ['سورة الفاتحة', "startsWith('متابعة حفظ سورة ')", "includes(' — وِرد أكاديمي — ')", 'async function waitForAppliedAction', "kind==='attendance.mark'", "kind==='recitation.submit'", 'attendanceOperationId', 'recitationOperationId', 'serverReadback:true', 'reusableSession', 'reuseProbe', 'reuseProbe.serverRows', 'reuseProbe.matchingDemoRows', "pages.admin.on('request',request=>", 'Attach both role listeners before login:', "pages.teacher.on('request',request=>", "if(!(await sheet.evaluate(element=>element.open)))await sheet.locator(':scope > summary').click()", "request.url().includes('/rest/v1/')", "request.url().includes('/rest/v1/offline_operations')", "endpoint.searchParams.set('starts_at','lte.'", 'capturedScheduleOperationId=reusableSession.client_operation_id', 'nextAvailableSlot', 'delayMs>15*60*1000', 'refusing to create another future booking', 'adminAcademyTimezoneResponse', "response.url().includes('/rest/v1/academies?')", "await pages.admin.waitForFunction(()=>{", "state?.classList.contains('is-error')", 'workspaceSettled', "getComputedStyle(state).display==='none'", "getComputedStyle(state).visibility==='hidden'", 'reusedExistingAppliedReceipt:true', "row.marked_by===teacherUserId", 'existingAttendance.client_operation_id', "await attendanceSheet.locator(':scope > summary').press('Enter')", 'attendance sheet is portaled above the page while open', 'Attach both role listeners before login:', "pages.teacher.on('request',request=>", "pages.admin.on('request',request=>", "const adminIdentity=await login('admin');", "const teacherIdentity=await login('teacher');", "const studentIdentity=await login('student');", "await waitForRoleSession(pages.teacher,'teacher',created);", 'maxDurationMinutes=45', 'minDurationMinutes=15', 'candidate+durationMinutes*60000>interval.start'], 'live class requires separate applied worker receipts, normalized attendance/assessment rows, reuse of an already-applied startable demo class, and a conflict-free fallback slot');
  const sheetsStep = workflow.split('      - name: Audit interactive Bottom Sheets')[1]?.split('      - name: Prove same Quran word sync')[0] || '';
  includesAll(sheetsStep, ['LIVE_DEMO_STUDENT_EMAIL', 'LIVE_DEMO_TEACHER_EMAIL', 'LIVE_DEMO_ADMIN_EMAIL'], 'Bottom Sheet workflow role credentials');
});




test('production demo lifecycle writes require explicit owner opt-in and reject duplicate session history', () => {
  for (const [operation, write] of [
    ["session.schedule", 'await submit.click()'],
    ["attendance.mark", "await attendanceSheet.locator('.quick-save-btn').click()"],
    ["recitation.submit", "await quickRecitation.getByRole('button',{name:/حفظ نتيجة التسميع|Save recitation result/}).click()"],
    ["homework.assign", "await homeworkForm.getByRole('button',{name:/إسناد الواجب|Assign homework/}).click()"]
  ]) {
    const gate = "requireProductionWriteApproval('" + operation + "')";
    assert.ok(liveRealClass.includes(gate), operation + ' must require owner approval');
    assert.ok(liveRealClass.indexOf(gate) < liveRealClass.indexOf(write), operation + ' approval must be checked before the write');
  }
  assert.ok(liveRealClass.includes('if(historyMatches.length>1)'), 'duplicate historical demo sessions must fail closed without cleanup');
  assert.ok(liveRealClass.includes('if(!reuseProbe.contextCaptured)'), 'failure to read session history must block any new schedule');
  assert.ok(liveRealClass.includes('if(!reusableSession&&reuseProbe.historicalDemoRows>0)'), 'a non-startable historical demo session must block any new session even after owner opt-in');
  assert.doesNotMatch(liveRealClass, /method:\s*['"](?:PATCH|DELETE)['"]/,
    'the existing session row must never be patched or deleted by this proof');
  const writeApprovalLines = workflow.split('\n').filter(line => line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
  assert.equal(writeApprovalLines.length, 1, 'the positive allowlist is declared once and evaluated centrally');
  assert.ok(workflow.includes('PRODUCTION_WRITE_OPT_IN: ${{ steps.batch_mode.outputs.production_write_opt_in }}') && workflow.includes('isProductionWriteAllowed'), 'downstream steps receive only the evaluated boolean, not the approval secret');
  const batchStart = workflow.indexOf('id: batch_mode');
  const batchEnd = workflow.indexOf('      - name:', batchStart);
  const batchMode = workflow.slice(batchStart, batchEnd);
  const batchWriteApproval = batchMode.split('\n').find(line => line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
  assert.ok(batchWriteApproval?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES') && batchMode.includes('isProductionWriteAllowed'), 'batch-mode detector uses the shared positive allowlist evaluator');
  assert.ok(batchMode.indexOf('ui_ux_only=true') < batchMode.indexOf('if [ "$production_write_opt_in" = "true" ]'),
    'live QA must default to read-only before considering owner opt-in');
  assert.ok(batchMode.includes('ui_ux_only=false'), 'only explicit owner opt-in may enable live production writes');
  assert.ok(workflow.includes('needs: preview-eligibility') && workflow.includes('if: github.event_name == \'pull_request\' && github.event.pull_request.base.ref == \'main\''), 'the safety-only PR is routed through the shared same-repository prefix preflight');
  assert.ok(workflow.includes('.head.ref == "fix/wird-production-demo-session-write-guard-2026-12-23"'), 'post-deploy proof must preserve read-only classification after merge');
});

test('live postponement proof is owner-gated and idempotent across workflow retries', () => {
  assert.ok(postponement.includes("process.env.PRODUCTION_WRITE_OPT_IN?.trim() === 'true'"));
  assert.ok(postponement.includes("...(!productionWritesAllowed ? ['PRODUCTION_WRITE_OPT_IN'] : [])"));
  assert.ok(postponement.indexOf('if (missing.length)') < postponement.indexOf('await chromium.launch({'),
    'missing owner approval must block before a browser or production RPC is opened');
  assert.ok(postponement.includes("marker = 'LIVE-CI-POSTPONEMENT-v1'"));
  assert.ok(postponement.includes("const date = '2099-01-01'"), 'request payload must remain stable across reruns');
  assert.ok(postponement.includes('body.p_client_request_key = stableRequestKey'));
  assert.ok(postponement.includes("persisted.status === 'rejected'"), 'an already rejected request must be read and reused, never re-created or re-decided');
  assert.doesNotMatch(filledDemoWorkflow, /(?:^|\n)\s+LIVE_DEMO_[A-Z0-9_]+\s*:/,
    'post-deploy public verification must not receive LIVE_DEMO credential or session environment variables');
  assert.doesNotMatch(filledDemoWorkflow, /LIVE_DEMO_ALLOW_PRODUCTION_WRITES|live-filled-demo-390\.mjs|live-mushaf-390\.mjs|live-postponement-390\.mjs/,
    'post-deploy public verification must not activate production mutation/demo scripts');
  assert.ok(filledDemoWorkflow.includes("VERIFY_LIVE_QUICK_ACCESS: 'false'"),
    'post-deploy evidence must never activate a demo/quick-access session');
  assert.ok(filledDemoWorkflow.includes("VERIFY_LIVE_QUICK_ACCESS_VISIBILITY: 'true'"),
    'post-deploy evidence may inspect role-button visibility without activation');
  assert.ok(filledDemoWorkflow.includes("realProductionAuthentication: 'none'"),
    'real authenticated production evidence must remain unauthenticated');
  assert.ok(filledDemoWorkflow.includes("authenticatedRoleMatrix: 'BLOCKED-OWNER'"),
    'real authenticated role evidence must remain owner-blocked, not simulated');
  assert.ok(filledDemoWorkflow.includes("roleRouteScreenshots: 'BLOCKED-OWNER'"),
    'role route screenshots cannot be claimed without approved non-production identities');
});

test('workspace refresh uses the local Auth session instead of revalidating /user', () => {
  const snapshotStart = syncClient.indexOf('export async function loadAcademyWorkspaceSnapshot');
  const snapshotEnd = syncClient.indexOf('export type AcademyProfileSocial', snapshotStart);
  const snapshotSource = syncClient.slice(snapshotStart, snapshotEnd);
  assert.ok(snapshotSource.includes('supabase.auth.getSession()'), 'workspace refresh reads the locally stored session');
  assert.ok(!snapshotSource.includes('supabase.auth.getUser()'), 'workspace refresh must not add an Auth network request on every refresh');
  assert.ok(snapshotSource.includes("supabase.rpc('academy_visible_people'"), 'the server-side visibility RPC remains the source of visible people');
});

test('idle sync ticks avoid Auth lookups and full workspace refreshes', () => {
  const flushStart = syncClient.indexOf('export function flushTypedOutbox()');
  const flushEnd = syncClient.indexOf('/** Read the existing worker receipt', flushStart);
  const flushSource = syncClient.slice(flushStart, flushEnd);
  const idleGuard = flushSource.indexOf('if (!pendingBeforeAuth.some(item => item.authUserId === activeAuthUserId)) return idle');
  const authLookup = flushSource.indexOf('supabase.auth.getUser()');
  assert.ok(idleGuard >= 0 && authLookup > idleGuard, 'an empty account-scoped outbox must return before calling Supabase Auth');

  const indicatorStart = syncClient.indexOf('export function SyncIndicator()');
  const indicatorSource = syncClient.slice(indicatorStart);
  assert.ok(indicatorSource.includes("if (typed.state === 'synced') window.dispatchEvent(new Event('ward-workspace-refresh'))"), 'workspace refresh is emitted only after a worker-confirmed application');
  assert.ok(indicatorSource.includes('window.setInterval(() => { void sync() }, 15000)'), 'outbox delivery retains its bounded retry cadence');
});

test('transient Supabase identity reads retry; password-grant sign-in is never retried automatically', () => {
  includesAll(syncClient, [
    'function isTransientSupabaseFailure',
    'async function withTransientSupabaseRetry',
    "['PGRST003', '57014'].includes(code)",
    ".from('profiles')",
    ".from('academy_memberships')",
    ".from(table)",
    'if (!isTransientSupabaseFailure(result.error) || attempt === delays.length) throw result.error'
  ], 'bounded transient identity-read retry contract');
  const signInStart = syncClient.indexOf('export async function signInAcademy');
  const signInEnd = syncClient.indexOf('export type AcademyMemberInvite', signInStart);
  const signInSource = syncClient.slice(signInStart, signInEnd);
  assert.ok(signInSource.includes('supabase.auth.signInWithPassword({ email: email.trim(), password })'));
  assert.ok(!signInSource.includes('withTransientSupabaseRetry'), 'password-grant requests must not be replayed after a canceled response');
  assert.ok(signInSource.includes('isTransientSupabaseFailure(error)') && signInSource.includes('Sign-in unavailable.'));
  assert.ok(!syncClient.includes('supabaseFetchWithTimeout') && !syncClient.includes('AbortSignal.timeout(10000)'));
  assert.ok(syncClient.includes('await withTransientSupabaseRetry(() => supabase.auth.getUser())'), 'read-only session identity validation retains bounded recovery');
  assert.ok(syncClient.includes("if (profileError || !profile?.full_name)"));
  assert.ok(syncClient.includes("if (membershipError || !membership?.id || !membership.is_active)"));
  assert.ok(syncClient.includes("if (personError || !person?.id)"));
  const identityStart = syncClient.indexOf('async function resolveAcademyIdentity');
  const identityEnd = syncClient.indexOf('export function getClient', identityStart);
  const identitySource = syncClient.slice(identityStart, identityEnd);
  const profileRead = identitySource.indexOf('const profilePromise = withTransientSupabaseRetry');
  const membershipRead = identitySource.indexOf('const membershipPromise = withTransientSupabaseRetry');
  const parallelJoin = identitySource.indexOf('await Promise.all([profilePromise, membershipPromise])');
  assert.ok(profileRead >= 0 && membershipRead > profileRead && parallelJoin > membershipRead,
    'profile and membership reads must both start before either is awaited');
  assert.ok(identitySource.indexOf("if (profileError || !profile?.full_name)") > parallelJoin
    && identitySource.indexOf("if (membershipError || !membership?.id || !membership.is_active)") > parallelJoin,
    'both profile and active membership must be validated after the parallel reads settle');
  assert.ok(identitySource.indexOf('const { data: person, error: personError }') > identitySource.indexOf('const role ='),
    'role-specific person lookup must still follow validated membership');
});

test('live SPA logout uses real pointer input and explicit same-document route waiting', () => {
  includesAll(spaNavigation, ['target.waitFor({ state: \'visible\', timeout })', 'target.boundingBox()', 'page.waitForFunction(path => window.location.pathname === path, expectedPath', 'page.mouse.click(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)'], 'SPA navigation helper');
  for (const [name, source] of Object.entries({ desktop, filledDemo, matrix, nusukTheme, bottomSheetMatrix, postponement, readiness })) {
    assert.ok(source.includes('clickSpaAndWaitForURL'), name + ' must use the shared SPA logout helper');
    assert.doesNotMatch(source, /drawer-logout['"]\)\.click\(/, name + ' must not auto-wait for a full document load on SPA logout');
  }
  includesAll(bottomSheetMatrix, ["window.scrollTo({top:0,left:0,behavior:'instant'})", "const topbar=document.querySelector('.app-topbar')", "while(ancestor)", "ancestor.scrollTop=0", "['.app-main','.dashboard-content','.route-transition']", "await page.locator('.app-topbar').scrollIntoViewIfNeeded()", "await avatar.scrollIntoViewIfNeeded()", "const viewport=await page.evaluate(()=>({width:window.innerWidth,height:window.innerHeight}))", "bounds.x+bounds.width>viewport.width", "bounds.y+bounds.height>viewport.height", "await avatar.click()"], 'role matrix resets every sticky topbar ancestor scroll root and reads viewport geometry before logout');
  assert.ok(!bottomSheetMatrix.includes("bounds.x+bounds.width>innerWidth") && !bottomSheetMatrix.includes("bounds.y+bounds.height>innerHeight"), 'Node-side logout checks must not reference browser-only viewport globals');
});


test('end-scroll read-only guard permits only the stable academy directory RPC POST', () => {
  const functionStart = visibleDirectoryMigration.indexOf('create function quran_academy.academy_visible_people');
  const functionEnd = visibleDirectoryMigration.indexOf('$$;', functionStart);
  assert.ok(functionStart >= 0 && functionEnd > functionStart, 'the academy-visible-people function definition must be present');
  const functionBody = visibleDirectoryMigration.slice(functionStart, functionEnd);
  assert.match(functionBody, /language sql stable security definer/i, 'the directory RPC must remain a stable SQL function');
  for (const mutation of ['insert into ', 'update ', 'delete from ', 'merge into ']) {
    assert.ok(!functionBody.toLowerCase().includes(mutation), 'the read-only directory RPC must not mutate application data: ' + mutation);
  }
  includesAll(bottomNavEndScroll, [
    "const readOnlyPostgrestRpcPaths = new Set(['/rest/v1/rpc/academy_visible_people'])",
    "method === 'POST' && readOnlyPostgrestRpcPaths.has(path)",
    "readOnlyPostgrestRequests.push({ method, path })",
    "path.startsWith('/rest/v1/') && !['GET', 'HEAD', 'OPTIONS'].includes(method)",
    "mutatingDataRequests.push({ method, path })"
  ], 'only the exact stable directory RPC may use POST without being treated as a mutation');
});


test('WIRD-26 records the same authenticated non-demo lesson across calendar, detail and Mushaf', () => {
  includesAll(filledDemo, [
    "calendarRoute:role.lessonRoute",
    "calendarSessionId:lesson.id",
    "lessonDetailRoute,lessonDetailSessionId:lesson.id",
    "lessonDetailRenderedTitle=renderedTitle",
    "lessonDetailScreenshot=role.key+'-lesson-detail-live-390.png'",
    "result.routeTrace[1].status='passed_title_matches_calendar_row'",
    "mushafSessionId=lesson.id",
    "mushafScreenshot=role.key+'-mushaf-open-live-390.png'",
    "step:'mushaf'",
    "result.calendarSessionId!==result.lessonDetailSessionId||result.lessonDetailSessionId!==result.mushafSessionId",
    "productionWrites:0,productionDeletes:0",
    "mushafPositionWrites:0,wordBroadcasts:0"
  ], 'WIRD-26 same-lesson read-only route trace');
  assert.ok(filledDemo.indexOf("await page.locator('.lesson-detail-hero').waitFor({state:'visible'})")
    < filledDemo.indexOf("await page.screenshot({path:path.join(out,result.lessonDetailScreenshot),fullPage:true})")
    && filledDemo.indexOf("await page.screenshot({path:path.join(out,result.lessonDetailScreenshot),fullPage:true})")
    < filledDemo.indexOf("// Read-only Mushaf open proof"), 'the distinct lesson detail screenshot must be captured before opening Mushaf');
});

test('WIRD-26 post-deploy classification is read-only without activating the PR live-production-qa gate', () => {
  const prTrigger = workflow.slice(workflow.indexOf('  pull_request:'), workflow.indexOf('    runs-on:'));
  assert.ok(prTrigger.includes("github.event.pull_request.base.ref == 'main'") && !prTrigger.includes('evidence/wird-26-calendar-lesson-mushaf-trace-390-2026-12-23'), 'WIRD-26 and every unnamed main PR trigger the generic read-only QA job without a branch allowlist');
  assert.ok(workflow.includes('.head.ref == "evidence/wird-26-calendar-lesson-mushaf-trace-390-2026-12-23"'), 'post-merge verification must classify WIRD-26 as UI/UX-only even when the production-write opt-in secret is enabled');
});


test('admin chat does not render a fixed-height preview for an empty selected thread', () => {
  const chatBranch = app.split("{tab==='chats'&&")[1]?.split("\n </>}</>")[0] || '';
  includesAll(chatBranch, [
    '{chats.length?<><div className="admin-chat-list">',
    '{selectedChatMessages.length>0&&<><div className="panel admin-chat-preview">',
    '<div className="admin-chat-note">',
    '</div></>}</>:<WirdEmpty title={uiText(\'لا توجد محادثات بعد\',\'No conversations yet\')}'
  ], 'admin chat preview and moderation note render only when the selected student thread contains messages');
  includesAll(matrix, [
    "const previewMessages = [...(preview?.querySelectorAll('.admin-preview-messages .bubble') || [])]",
    'previewEmptyVisible: visible(previewEmpty)',
    'geometry.chatRows > 0 && (geometry.previewEmptyVisible || (geometry.previewPresent && geometry.previewMessageCount === 0))',
    'geometry.chatRows === 0',
    'geometry.empty.bottom > geometry.nav.top'
  ], '390px role audit distinguishes no students from students with an empty selected thread and suppresses the empty preview');
});


test('post-deploy public verification keeps local quick-access fixtures isolated from real authentication and production data', () => {
  const lines = workflow.split('\n')
  assert.doesNotMatch(liveHome, /sessionStorage|localStorage|page\.goto\(origin \+ role\.route|quickButtons\.click\(|button\.click\(\)/,
    'public live-home verification must never create a session or navigate through a role login');
  includesAll(liveHome, [
    'LIVE_VERIFY_PUBLIC_ASSESSMENT_SHEET',
    'versionSha: version.sha',
    "status: quickCount === 0 ? 'not_exposed_in_production' : 'visible_not_interacted'",
    "interaction: 'none'",
    'saveDisabled'
  ], 'public live-home proof checks exact version, login and the non-submitting public sheet only');
  includesAll(readiness, [
    "fetch(origin + '/version.json?live-qa=' + Date.now()",
    'version?.sha === expectedSha',
    "for (const route of ['/', '/login'])",
    "page.goto(origin + route",
    "page.screenshot({ path: path.join(output, file), fullPage: true })"
  ], 'post-deploy readiness reads version/home/login at both viewports without authenticating');
  assert.ok(readiness.includes("process.env.VERIFY_LIVE_QUICK_ACCESS === 'true'"),
    'the optional role walkthrough is explicitly gated in the reusable readiness script');
  assert.ok(filledDemoWorkflow.includes("VERIFY_LIVE_QUICK_ACCESS: 'true'"),
    'post-deploy public readiness captures only the explicitly isolated local quick-access fixtures');
  for (const marker of ["endsWith('@ward.demo')", 'identity.authUserId', 'demoDataRequests.length', 'no-supabase-data-requests']) {
    assert.ok(readiness.includes(marker), 'local quick-access proof must enforce ' + marker);
  }
  assert.ok(filledDemoWorkflow.includes('localFixtureSupabaseDataRequests: 0'));
  assert.ok(filledDemoWorkflow.includes('realProductionAuthentication: \'none\''));
  assert.ok(filledDemoWorkflow.includes('node scripts/live-production-readiness.mjs'));
  assert.ok(filledDemoWorkflow.includes('CF_PAGES_COMMIT_SHA: ${{ github.event.workflow_run.head_sha }}'));
  assert.ok(!workflow.includes('workflow_run:'), 'authenticated role/Mushaf QA must not be triggered against production after deploy');
  assert.ok(workflow.includes('pull_request:'), 'the full required live-production-qa candidate-preview gate remains active for pull requests');
  assert.ok(learningRoute.includes("VISUAL_DEMO_ONLY"), 'learning-route audit supports preview-only role fixtures');
  assert.ok(learningRoute.includes("demo_ui_only_BLOCKED_OWNER"), 'preview route audit does not claim authenticated production sessions');
  assert.ok(bottomNav.includes("VISUAL_DEMO_ONLY"), 'bottom-nav audit supports preview-only role fixtures');
  assert.ok(bottomNav.includes("demo_ui_only_BLOCKED_OWNER"), 'bottom-nav proof labels preview fixtures as owner-blocked authentication');
  assert.match(workflow,/CF_PAGES_COMMIT_SHA: \\$\\{\\{ github\\.event_name == 'pull_request' && \\(github\\.event\\.pull_request\\.head\\.sha \\|\\| github\\.sha\\) \\|\\| \\(github\\.event\\.workflow_run\\.head_sha \\|\\| github\\.sha\\) \\}\\}/,
    'preview route audit verifies the candidate SHA, with a fail-closed event SHA fallback');
  assert.ok(workflow.includes("name: Audit student learning routes in candidate preview at 390px and 1440px (no live auth)"));
  assert.ok(workflow.includes("name: Prove 390px bottom-nav end-scroll clearance in candidate preview (no live auth)"));
  assert.ok(workflow.includes("if: github.event_name == 'pull_request' && github.event.pull_request.base.ref == 'main'"),
    'every pull request targeting main enters live-production-qa without a branch-name allowlist');
  assert.ok(workflow.includes("ui_ux_only=true") && workflow.includes("PRODUCTION_WRITE_ALLOWED_BRANCHES:") &&
    workflow.includes("PRODUCTION_WRITE_APPROVAL_REFERENCE:") && workflow.includes("PRODUCTION_WRITE_OPT_IN_SECRET:") &&
    workflow.includes('isProductionWriteAllowed'),
    'production writes remain false by default behind a positive owner-managed exact-branch allowlist');
  const unknownBranch = 'qa/unlisted-negative-branch';
  const qaRunsForUnknownBranch = workflow.includes("if: github.event_name == 'pull_request' && github.event.pull_request.base.ref == 'main'");
  assert.equal(isProductionWriteAllowed({ eventName: 'pull_request', branch: unknownBranch, allowlistedBranches: '', approvalReference: '', optInSecret: '' }), false, 'an unlisted branch cannot enable production writes by default');
  assert.equal(isProductionWriteAllowed({ eventName: 'pull_request', branch: 'ops-write/owner-approved', allowlistedBranches: 'ops-write/owner-approved', approvalReference: 'OWNER-123', optInSecret: 'true' }), true, 'only the exact owner-allowlisted branch with reference and opt-in is authorized');
  assert.equal(qaRunsForUnknownBranch, true, 'an unlisted branch targeting main still runs live-production-qa');
  assert.ok(!workflow.includes(unknownBranch), 'negative fixture branch is not hard-coded in the workflow');
  assert.equal(isProductionWriteAllowed({ eventName: 'pull_request', branch: 'fix/wird-14-independent-sources-safe-live-readiness-2026-12-27', allowlistedBranches: '', approvalReference: '', optInSecret: 'true' }), false,
    'the owner opt-in secret alone cannot bypass the exact production-write allowlist for a UI/UX-only branch');
  assert.ok(workflow.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then') && workflow.includes('Every approved local-preview namespace is read-only.'), 'the candidate preview is explicitly classified as UI/UX-only by the shared preflight');

  const credentialLines = lines.filter(line => /^\s+LIVE_DEMO_(?:STUDENT|TEACHER|ADMIN)_(?:EMAIL|PASSWORD):/.test(line));
  assert.ok(credentialLines.length >= 6 && credentialLines.every(line => line.includes("steps.batch_mode.outputs.live_auth_approved == 'true'") && /secrets\.LIVE_DEMO_/.test(line)),
    'every PR demo credential is withheld unless the exact owner-approved auth gate is true');
  assert.ok(workflow.includes('WIRD_AUTH_READS_APPROVED_BRANCH') && workflow.includes('WIRD_AUTH_READS_APPROVAL_REFERENCE') && workflow.includes('WIRD_AUTH_READS_APPROVAL_TOKEN'),
    'authenticated QA requires the exact branch, a documented approval reference and owner-controlled approval secret');
  assert.ok(workflow.includes('live_auth_approved=false') && workflow.includes('[ "$PR_HEAD_REF" = "$WIRD_AUTH_READS_APPROVED_BRANCH" ]'),
    'unlisted branches fail closed to no authenticated production credentials');
  const visualModeLines = lines.filter(line => line.includes('VISUAL_DEMO_ONLY:') && line.includes("steps.batch_mode.outputs.live_auth_approved != 'true'"));
  assert.ok(visualModeLines.length >= 3, 'unauthorized PRs are forced into candidate-preview-only visual mode');
  const previewStart = workflow.indexOf('name: Build PR preview for candidate live role proofs');
  const previewEnd = workflow.indexOf('name: Audit WIRD-17/18 schedule readiness on candidate PR preview', previewStart);
  const preview = workflow.slice(previewStart, previewEnd);
  for (const key of ['VITE_ACADEMY_DEMO_MODE:', 'VITE_ACADEMY_QUICK_ACCESS:']) {
    const line = preview.split(String.fromCharCode(10)).find(item => item.trimStart().startsWith(key)) || '';
    assert.ok(line.includes("needs.preview-eligibility.outputs.local_preview == 'true'"), key + ' uses the same-repository approved-prefix preflight');
  }
  const demoAccess = preview.split(String.fromCharCode(10)).find(item => item.trimStart().startsWith('VITE_ACADEMY_DEMO_ACCESS:')) || '';
  assert.ok(demoAccess.includes("VITE_ACADEMY_DEMO_ACCESS: 'false'"), 'demo-access stays locked');
  assert.doesNotMatch(preview, /LIVE_DEMO_(?:STUDENT|TEACHER|ADMIN)_(?:EMAIL|PASSWORD):/);
  assert.equal(LOCAL_PREVIEW_BRANCH_PREFIXES.length, 9, 'the approved namespace set is centralized for production-write denial');
  assert.equal((workflow.match(/LIVE_VISUAL_BASE_URL: https:\/\/wirdacademy\.pages\.dev/g) || []).length, 3,
    'only public readiness, deployed public plans and its read-only cache proof may use production; authenticated browser journeys stay on preview');
  const publicPlansStep = workflow.slice(workflow.indexOf('id: public_plans'), workflow.indexOf('      - name:', workflow.indexOf('id: public_plans')));
  assert.ok(publicPlansStep.includes('LIVE_VISUAL_BASE_URL: https://wirdacademy.pages.dev'),
    'the deployed public-plan proof must not target the candidate preview before its server starts');
  assert.ok(workflow.includes("steps.batch_mode.outputs.live_auth_approved == 'true'") && workflow.includes('const nusukComparisonNotRequired = uiUxOnly') && workflow.includes("process.env.LIVE_AUTH_APPROVED !== 'true'"),
    'Nusuk authenticated theme comparison is N/A for UI-only PRs without explicit owner auth approval');
  assert.ok(workflow.includes('docs/*') && workflow.includes('const previewOnlyBatch = uiUxOnly'),
    'the approved docs namespace is covered by the shared preview preflight and remains preview-only in the final outcome evaluator');
  assert.ok(workflow.includes('needs: preview-eligibility') && workflow.includes('const previewOnlyBatch = uiUxOnly'),
    'every approved same-repository docs PR is preview-gated and skips authenticated Nusuk theme comparison unless separately owner-approved');

  const classifierStart = workflow.indexOf('workflow_only_batch=false');
  const classifierEnd = workflow.indexOf('echo "production_write_opt_in=', classifierStart);
  const classifierBlock = workflow.slice(classifierStart, classifierEnd);
  assert.ok(classifierBlock.includes('workflow-only-pr-classifier.mjs') &&
    workflow.includes('isWorkflowOnlyPr(workflowOnlyContext)') &&
    workflow.includes('WORKFLOW_ONLY_CONTEXT_B64'),
    'workflow-only mode is derived from one shared fail-closed PR classifier and exact serialized context');
  assert.doesNotMatch(classifierBlock, /PR_HEAD_REF/,
    'workflow-only mode is not selected by a growing branch-name allowlist');
  const nusukAuthStep = workflow.split('      - name: Capture authenticated role/theme screenshots for official Nusuk comparison')[1]?.split('      - name: Upload Nusuk parity diagnostics')[0] || '';
  const nusukCompareStep = workflow.split('      - name: Compare official Nusuk reference assets against live Wird at 390px')[1]?.split('      - name: Upload official Nusuk versus live Wird comparison evidence')[0] || '';
  assert.ok(nusukAuthStep.includes("steps.batch_mode.outputs.live_auth_approved == 'true'") &&
    nusukAuthStep.includes("steps.batch_mode.outputs.workflow_only_batch != 'true'") &&
    nusukCompareStep.includes('steps.nusuk_theme_matrix.outcome == \'success\''),
    'an unapproved or workflow-only branch cannot reach authenticated Nusuk capture or its dependent comparison');
  for (const stepName of [
    'Capture authenticated student, teacher and admin visuals at 390px',
    'Capture authenticated student, teacher and admin visuals at 1440px',
    'Audit every visible student, teacher and admin route at 390px and 1440px',
    'Audit interactive Bottom Sheets across student, teacher and admin at 390px and 1440px',
    'Schedule or reuse one authenticated class and prove teacher/student attendance, assessment and homework',
    'Verify live class idempotent reuse only after the first lifecycle passes',
    'Verify authenticated live lesson and already-applied assessment at 390px and 1440px (read-only)',
    'Prove same Quran word sync across independent teacher and student sessions'
  ]) {
    const step = workflow.split('      - name: ' + stepName)[1]?.split('      - name:')[0] || '';
    assert.ok(step.includes("workflow_only_batch != 'true'") || step.includes("ui_ux_only != 'true'"),
      'workflow-only audit branch is blocked from authenticated/demo QA step: ' + stepName);
  }
  assert.ok(workflow.includes('const previewAuthProofValid = previewOnlyBatch'), 'owner-blocked auth must be replaced by explicit preview visual evidence, not treated as a skipped pass');
  assert.ok(workflow.includes('(authProofValid || previewAuthProofValid)'), 'the strict authenticated proof remains intact; the UI-only path requires a separate full visual proof');
  assert.ok(workflow.includes('candidate_preview_ui_proof: previewAuthProofValid'), 'the final evidence summary distinguishes preview proof from authenticated sessions');
  assert.ok(workflow.includes('owner_blocked_candidate_preview_visual_proof_passed'), 'no-production-login policy remains explicit in the outcome');
  assert.match(workflow, /PR_HEAD_SHA: \\$\\{\\{ github\\.event_name == 'pull_request' && github\\.event\\.pull_request\\.head\\.sha \\|\\| (?:''|github\\.sha) \\}\\}/, 'PR head SHA remains fail-closed with either an empty or event SHA fallback');
  assert.ok(workflow.includes("CANDIDATE_PREVIEW_URL: ${{ github.event_name == 'pull_request' && 'http://127.0.0.1:4173' || '' }}"));

})


test('candidate preview evidence labels every route and Bottom Sheet capture with its real authentication mode', () => {
  assert.ok(matrix.includes("const summaryEvidence = evidence.map(item => ({ ...item, authentication: item.authentication || (authBlocked ? 'demo_ui_only_BLOCKED_OWNER' : 'authenticated_supabase') }))"),
    'every role-route artifact entry must carry explicit demo-only or authenticated provenance');
  assert.ok(bottomSheetMatrix.includes("const summaryEvidence=evidence.map(item=>({...item,authentication:item.authentication||(authBlocked?'demo_ui_only_BLOCKED_OWNER':'authenticated_supabase')}))"),
    'every Bottom Sheet artifact entry must carry explicit demo-only or authenticated provenance');
  assert.ok(workflow.includes("roleScreenEvidence.evidence.every(item => item.authentication === 'demo_ui_only_BLOCKED_OWNER' && item.screenshot)"),
    'the evaluator continues to require explicit per-capture provenance rather than inferring it from missing fields');
  assert.ok(workflow.includes("sheetEvidence.evidence.every(item => item.screenshot && ['BLOCKED-OWNER','demo_ui_only_BLOCKED_OWNER'].includes(item.authentication))"),
    'the Bottom Sheet evaluator continues to reject evidence without explicit owner-blocked/demo authentication');
});


test('unlisted branches receive no LIVE_DEMO credentials and cannot reach authenticated Nusuk comparison', async () => {
  const branch = 'test/wird-14-28-auth-gate-negative-2026-12-28';
  const authBranch = 'fix/owner-approved-live-auth-branch';
  const unknownBranch = 'qa/unlisted-negative-branch';
  const approval = ({ eventName, branchName, approvedBranch, approvalReference, approvalToken }) =>
    eventName === 'pull_request' && Boolean(approvedBranch) &&
    branchName === approvedBranch && Boolean(approvalReference) && approvalToken === 'true';
  const authApproved = approval({
    eventName: 'pull_request',
    branchName: unknownBranch,
    approvedBranch: authBranch,
    approvalReference: 'owner-approval-ref',
    approvalToken: 'true',
  });
  const credentialNames = [
    'LIVE_DEMO_STUDENT_EMAIL', 'LIVE_DEMO_STUDENT_PASSWORD',
    'LIVE_DEMO_TEACHER_EMAIL', 'LIVE_DEMO_TEACHER_PASSWORD',
    'LIVE_DEMO_ADMIN_EMAIL', 'LIVE_DEMO_ADMIN_PASSWORD',
  ];
  const injectedCredentials = Object.fromEntries(credentialNames.map(name => [name, authApproved ? 'owner-secret-value' : '']));
  assert.equal(authApproved, false, 'an unlisted branch cannot satisfy exact owner branch approval');
  assert.deepEqual(injectedCredentials, Object.fromEntries(credentialNames.map(name => [name, ''])),
    'all role credential values remain empty for an unlisted branch');

  const lines = workflow.split('\n');
  const credentialLines = lines.filter(line => /^\s+LIVE_DEMO_(?:STUDENT|TEACHER|ADMIN)_(?:EMAIL|PASSWORD):/.test(line));
  assert.ok(credentialLines.length >= 6);
  assert.ok(credentialLines.every(line =>
    line.includes("github.event.pull_request.head.ref == vars.WIRD_AUTH_READS_APPROVED_BRANCH") &&
    line.includes("vars.WIRD_AUTH_READS_APPROVAL_REFERENCE != ''") &&
    line.includes("steps.batch_mode.outputs.live_auth_approved == 'true'") &&
    /secrets\.LIVE_DEMO_/.test(line)),
  'every role secret expression requires exact branch, approval reference and the computed owner gate');

  const authStep = workflow.split('      - name: Capture authenticated role/theme screenshots for official Nusuk comparison')[1]?.split('      - name: Upload Nusuk parity diagnostics')[0] || '';
  const compareStep = workflow.split('      - name: Compare official Nusuk reference assets against live Wird at 390px')[1]?.split('      - name: Upload official Nusuk versus live Wird comparison evidence')[0] || '';
  const publicAssetsStep = workflow.split('      - name: Capture official Nusuk App Store and Google Play assets for direct visual comparison')[1]?.split('      - name: Capture authenticated role/theme screenshots')[0] || '';
  assert.ok(authStep.includes("steps.batch_mode.outputs.live_auth_approved == 'true'"));
  assert.ok(compareStep.includes("steps.batch_mode.outputs.live_auth_approved == 'true'") &&
    compareStep.includes("steps.nusuk_theme_matrix.outcome == 'success'"));
  assert.doesNotMatch(publicAssetsStep, /LIVE_DEMO_(?:STUDENT|TEACHER|ADMIN)_(?:EMAIL|PASSWORD)/,
    'public reference-asset capture is separate and receives no role credentials');

  const { isWorkflowOnlyPr } = await import('./workflow-only-pr-classifier.mjs');
  const branchNameAlone = isWorkflowOnlyPr({
    eventName: 'pull_request',
    authorLogin: 'AbdullahOmaar',
    repositoryOwner: 'AbdullahOmaar',
    authorAssociation: 'OWNER',
    body: 'No owner marker supplied',
    changedFiles: ['.github/workflows/live-production-role-mushaf.yml']
  });
  assert.equal(branchNameAlone, false, 'a known branch name without the exact owner marker is not workflow-only');
  const nusukComparisonAllowed = authApproved && branchNameAlone;
  assert.equal(nusukComparisonAllowed, false, 'unapproved branch cannot enter the authenticated comparison path');
  assert.ok(workflow.includes('workflow-only-pr-classifier.mjs') && workflow.includes('isWorkflowOnlyPr(workflowOnlyContext)'),
    'the outcome evaluator delegates to the shared classifier rather than matching this branch name');
  const previewStart = workflow.indexOf('name: Build PR preview for candidate live role proofs');
  const previewEnd = workflow.indexOf('name: Audit WIRD-17/18 schedule readiness on candidate PR preview', previewStart);
  const preview = workflow.slice(previewStart, previewEnd);
  for (const key of ['VITE_ACADEMY_DEMO_MODE:', 'VITE_ACADEMY_QUICK_ACCESS:']) {
    const fixtureLine = preview.split(String.fromCharCode(10)).find(line => line.trimStart().startsWith(key)) || '';
    assert.ok(fixtureLine.includes("needs.preview-eligibility.outputs.local_preview == 'true'"), key + ' is limited to same-repository approved-prefix previews');
  }
  assert.ok(preview.includes("VITE_ACADEMY_DEMO_ACCESS: 'false'"), 'demo-access stays locked for all candidate previews');
  assert.doesNotMatch(preview, /LIVE_DEMO_(?:STUDENT|TEACHER|ADMIN)_(?:EMAIL|PASSWORD):/);
  assert.ok(!workflow.includes(unknownBranch), 'the arbitrary negative fixture is not whitelisted in the workflow');
});


test('natural error provenance instrumentation stays in the no-demo lane unless owner-marked',async()=>{
 const branch='fix/wird-14-28-natural-error-provenance-2026-12-28'
 const lines=workflow.split('\n')
 const classifierStart=workflow.indexOf('workflow_only_batch=false')
 const classifierEnd=workflow.indexOf('echo "production_write_opt_in=',classifierStart)
 const classifierBlock=workflow.slice(classifierStart,classifierEnd)
 assert.ok(classifierBlock.includes('workflow-only-pr-classifier.mjs'))
 assert.doesNotMatch(classifierBlock,/PR_HEAD_REF/,'natural-error instrumentation is not workflow-only based on its branch name')
 const {isWorkflowOnlyPr}=await import('./workflow-only-pr-classifier.mjs')
 assert.equal(isWorkflowOnlyPr({eventName:'pull_request',authorLogin:'AbdullahOmaar',repositoryOwner:'AbdullahOmaar',authorAssociation:'OWNER',body:'',changedFiles:['.github/workflows/live-production-role-mushaf.yml']}),false,'a branch without the owner marker is denied')
 const authApprovalLine=lines.find(line=>line.includes('[ "$PR_HEAD_REF" = "$WIRD_AUTH_READS_APPROVED_BRANCH" ]'))||''
 assert.ok(authApprovalLine.includes('[ "$PR_HEAD_REF" != "'+branch+'" ]'),'this branch must never receive authenticated LIVE_DEMO credentials even if owner approval variables match')
 const evaluatorStep=workflow.split('      - name: Evaluate independent live evidence outcomes')[1]?.split('      - name:')[0]||''
 assert.ok(evaluatorStep.includes("steps.batch_mode.outputs.live_auth_approved == 'true' || steps.batch_mode.outputs.workflow_only_batch == 'true'"),'workflow-only public checks must be evaluated without authenticated credentials')
 const previewStart=workflow.indexOf('name: Build PR preview for candidate live role proofs');
 const previewEnd=workflow.indexOf('name: Audit WIRD-17/18 schedule readiness on candidate PR preview',previewStart);
 const preview=workflow.slice(previewStart,previewEnd);
 for(const key of ['VITE_ACADEMY_DEMO_MODE:','VITE_ACADEMY_QUICK_ACCESS:']){
  const line=preview.split(String.fromCharCode(10)).find(item=>item.trimStart().startsWith(key))||''
  assert.ok(line.includes("needs.preview-eligibility.outputs.local_preview == 'true'"),key+' uses approved local-preview namespace preflight')
 }
 assert.ok(preview.includes("VITE_ACADEMY_DEMO_ACCESS: 'false'"));
 const writeGate=lines.find(line=>line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'))||''
 assert.ok(writeGate.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'))
 assert.ok(!writeGate.includes(branch),'the evidence-only branch is not implicitly included in the owner allowlist')
})
