import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const plans = readFileSync(new URL('../src/PlansAdmin.tsx', import.meta.url), 'utf8')
const sheetStyles = readFileSync(new URL('../src/styles/04-social-learning-and-bottom-sheets.css', import.meta.url), 'utf8')
const mushaf = readFileSync(new URL('../src/LiveMushafPanel.tsx', import.meta.url), 'utf8')
const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
const livePostponement = readFileSync(new URL('live-postponement-390.mjs', import.meta.url), 'utf8')
const workflow = readFileSync(new URL('../../../.github/workflows/live-demo-proof.yml', import.meta.url), 'utf8')
const liveFilledWorkflow = readFileSync(new URL('../../../.github/workflows/live-filled-demo-390.yml', import.meta.url), 'utf8')
const liveFilledScript = readFileSync(new URL('live-filled-demo-390.mjs', import.meta.url), 'utf8')
const liveRealClass = readFileSync(new URL('live-real-class-390.mjs', import.meta.url), 'utf8')
const liveMushaf = readFileSync(new URL('live-mushaf-390.mjs', import.meta.url), 'utf8')
const liveLessonAssessment = readFileSync(new URL('live-lesson-assessment-e2e.mjs', import.meta.url), 'utf8')
const triggerOfflineOperations = readFileSync(new URL('../../../supabase/functions/trigger-offline-operations/index.ts', import.meta.url), 'utf8')

test('admin can manage publication, but unapproved zero prices never reach the public homepage', () => {
  assert.match(plans, /isActive:false/)
  assert.match(plans, /isActive:draft\.isActive/)
  assert.match(plans, /checked=\{draft\.isActive\} onChange=\{e=>set\('isActive',e\.target\.checked\)\}/)
  assert.match(plans, /draft\.price<=0/)
  assert.match(plans, /السعر الذي اعتمده المالك/)
  assert.doesNotMatch(plans, /checked=\{draft\.isActive\} disabled/)
  assert.match(plans, /saveAcademyPlan/)
  assert.match(plans, /loadAcademyPlans/)
})

test('post-deploy exact bundle parity build mirrors all explicit production demo flags', () => {
  const parityBuild = liveFilledWorkflow.match(/- name: Build the exact deployed commit for bundle parity([\s\S]*?)(?=\n      - name:)/)?.[1] || ''
  assert.match(parityBuild, /VITE_ACADEMY_DEMO_MODE:\s*'true'/)
  assert.match(parityBuild, /VITE_ACADEMY_DEMO_ACCESS:\s*'true'/)
  assert.match(parityBuild, /VITE_ACADEMY_QUICK_ACCESS:\s*'true'/)
})

test('admin learning API permission gaps are reported as owner blockers without bypassing database security', () => {
  assert.match(liveFilledScript, /const permissionBlocked=\/42501\|permission denied for \(\?:function\|table\)/i);
  assert.match(liveFilledScript, /role\.key==='admin'&&permissionBlocked/);
  assert.match(liveFilledScript, /status:'BLOCKED-OWNER',apiStatus:'permission_denied'/);
  assert.match(liveFilledScript, /homeworkEvidenceAllowed/);
  assert.match(liveFilledScript, /homeworkOwnerBlockers/);
  assert.match(liveFilledScript, /no migration or privilege change was attempted/i);
});

test('production proof creates a real class and requires two-account Mushaf restore plus responsive screenshots', () => {
  assert.match(liveRealClass, /إنشاء حصة جديدة/);
  assert.match(liveRealClass, /تسجيل حضور الطالب/);
  assert.match(liveRealClass, /تسجيل نتيجة التسميع/);
  assert.match(liveRealClass, /الواجب القادم/);
  assert.ok(workflow.includes('LIVE_DEMO_MUSHAF_SESSION_ID=$(cat artifacts/live-real-class-390/session-id.txt)'));
  assert.ok(workflow.includes('Prove same-word Quran Mushaf synchronization across student and teacher accounts'));
  assert.ok(workflow.includes("mushaf.status !== 'passed'"));
  assert.ok(workflow.includes('mushaf.persistedAfterReload !== true'));
  assert.ok(workflow.includes('Verify actionable member cards and simplified role pages at 390px'));
  assert.ok(workflow.includes('Capture actual production student, teacher and admin screens at 1440px'));
})

test('live admin lesson proof opens the read-only Quran Mushaf and verifies rendered Hafs content at 390px', () => {
  assert.match(liveLessonAssessment, /role\.key==='admin'&&width===390/);
  assert.match(liveLessonAssessment, /\.live-mushaf-sheet/);
  assert.match(liveLessonAssessment, /قراءة فقط\|read only/);
  assert.match(liveLessonAssessment, /wordHitpoints/);
  assert.match(liveLessonAssessment, /inkPixels<1000/);
  assert.match(liveLessonAssessment, /adminMushaf390=\{status:'passed',readOnly:true,viewport:390/);
});

test('admin postponement queue refreshes in the background and exposes read failures', () => {
  assert.match(app, /const refreshPostponements=useCallback/);
  assert.match(app, /setInterval\(\(\)=>void refresh\(\),10000\)/);
  assert.match(app, /visibilitychange/);
  assert.match(app, /postponementLoadError/);
  assert.match(app, /تحديث الطلبات/);
});

test('lesson reader renders real licensed QVP page assets and never invents Quran text', () => {
  assert.match(mushaf, /QvpEngine\.init\(bytes\)/)
  assert.match(mushaf, /page\.buildPaths\(\)/)
  assert.match(mushaf, /page\.wordKey\(index\)/)
  assert.match(mushaf, /words\[key\]\?\.rasm_uthmani/)
  assert.match(mushaf, /page\.nWords/)
  assert.match(mushaf, /fetch\(`\/quran\/hafs\/\$\{file\}\.qvp`/)
  assert.match(mushaf, /fetch\(`\/quran\/hafs\/\$\{file\}\.words\.json`/)
  assert.doesNotMatch(mushaf, /split\(\s*['\"]\s*['\"]\s*\)/)
  assert.doesNotMatch(mushaf, /placeholder Quran text|fake Quran|sample Quran/i)
})

test('word selection is accessible, role-aware and persisted before realtime acknowledgement', () => {
  assert.match(mushaf, /role="img"[^>]*aria-label=/)
  assert.match(mushaf, /aria-live="polite"/)
  assert.match(mushaf, /selectedWordId/)
  assert.match(mushaf, /role !== 'teacher'/)
  assert.match(mushaf, /await saveMushafPositionCheckpoint/)
  assert.match(mushaf, /await broadcastAcademyQuranPosition\(position\)/)
  assert.ok(mushaf.indexOf('await saveMushafPositionCheckpoint') < mushaf.indexOf('await broadcastAcademyQuranPosition(position)'))
  assert.match(app, /<LiveMushafPanel user=\{user\} session=\{session\}\/>/)
  assert.match(mushaf, /const \{ id: sessionId, teacherId, status: sessionStatus \} = session/)
  assert.match(mushaf, /const \{ id: studentId, role \} = user/)
  assert.doesNotMatch(app, /!isAdmin&&<Suspense/)
  assert.match(mushaf, /if \(role === 'admin'\)[\s\S]*?setConnection\('POLLING'\)/)
  assert.match(mushaf, /const canNavigatePages = role === 'admin' \|\| canTeach/)
})

test('live postponement proof remains owner-blocked without production session writes', () => {
  assert.match(livePostponement, /LIVE_DEMO_POSTPONEMENT_SESSION_ID/)
  assert.match(livePostponement, /LIVE-CI-POSTPONEMENT-/)
  assert.match(livePostponement, /request\(\)\.method\(\) === 'POST'/)
  assert.match(livePostponement, /request\(\)\.method\(\) === 'GET'/)
  assert.match(livePostponement, /rpc\/decide_postponement_request/)
  assert.match(livePostponement, /rpc\/create_postponement_request/)
  assert.match(livePostponement, /replayedIdempotencyKeyReturnsSameRequest: duplicateId === requestId/)
  assert.match(livePostponement, /status:'BLOCKED-OWNER'/)
  assert.match(livePostponement, /persistedAfterReload: true/)
  assert.match(livePostponement, /scheduleMutation: 'none/)
  assert.match(liveFilledWorkflow, /Record authenticated production evidence as owner-blocked without logging in/);
  assert.doesNotMatch(liveFilledWorkflow, /LIVE_DEMO_POSTPONEMENT_SESSION_ID|Verify live student-to-admin atomic postponement/, 'public post-deploy proof must not schedule or reuse a production demo session');
})

test('public plans stay dynamic and the admin editor uses an internally scrolling Bottom Sheet',()=>{
 const publicSite=readFileSync(new URL('../src/PublicSiteSections.tsx',import.meta.url),'utf8');
 const publicSync=readFileSync(new URL('../src/lib/sync-public.ts',import.meta.url),'utf8');
 assert.match(publicSite,/loadAcademyPlans\(true\)/);
 assert.match(publicSite,/plan\.price\.toLocaleString/);
 assert.match(publicSite,/plan\.currency/);
 assert.match(publicSite,/Plans and prices are managed directly by the academy\./);
 assert.match(publicSite,/Plans are being updated|Plans coming soon/);
 assert.match(publicSync,/public_academy_plans/);
 assert.match(plans,/loadAcademyPlans\(\)/);
 assert.match(plans,/saveAcademyPlan/);
 assert.match(plans,/className="form-disclosure"[^>]*data-os223-presentation="sheet"/);
 assert.match(plans,/data-os223-force-sheet="true"/);
 assert.doesNotMatch(plans,/plan-editor-page|plan-editor-disclosure/);
 assert.match(plans,/رمز ISO/);
 assert.match(plans,/set\('currency',e\.target\.value\.trim\(\)\.toUpperCase\(\)\)/);
 assert.ok(plans.includes("formatPlanPrice(plan.price,plan.currency||'EGP')"));
 assert.ok(plans.includes("formatPlanPrice(p.price,p.currency||'EGP')"));
 assert.doesNotMatch(plans,/plan\.price\.toLocaleString\('ar-EG'\)\} ج\.م/);
 assert.match(plans,/isActive:draft\.isActive/);
 assert.match(plans,/checked=\{draft\.isActive\} onChange=/);
 assert.match(plans,/draft\.price<=0/);
 assert.match(publicSync,/const publicPlans=plans.filter\(plan=>plan\.price>0/);
});


test('anonymous visitors can execute only the public active-plans RPC, not read the plans table',()=>{
 const migration=readFileSync(new URL('../../../supabase/migrations/20261218013804_public_academy_plans_anon_schema_access.sql',import.meta.url),'utf8');
 const schema=readFileSync(new URL('../../../supabase/schema.sql',import.meta.url),'utf8');
 assert.match(migration,/grant usage on schema quran_academy to anon/i);
 assert.match(migration,/grant execute on function quran_academy\.public_academy_plans\(text\) to anon/i);
 assert.doesNotMatch(migration,/grant\s+(select|insert|update|delete|all)|to\s+public|to\s+authenticated/i);
 assert.match(schema,/grant usage on schema quran_academy to anon/i);
 assert.match(schema,/grant execute on function quran_academy\.public_academy_plans\(text\) to anon,authenticated/i);
});


const productionLiveWorkflow = readFileSync(new URL('../../../.github/workflows/live-production-role-mushaf.yml', import.meta.url), 'utf8')

test('production role screenshots use authenticated demo accounts and never claim demo-only proof', () => {
  assert.match(productionLiveWorkflow, /Capture authenticated student, teacher and admin visuals at 390px/)
  assert.match(productionLiveWorkflow, /Capture authenticated student, teacher and admin visuals at 1440px/)
  assert.doesNotMatch(productionLiveWorkflow, /Capture student, teacher and admin demo-mode visuals/)
  assert.doesNotMatch(productionLiveWorkflow, /MUSHAF_OUTCOME:/)
  const previewModeLine = productionLiveWorkflow.split('\n').find(line => line.includes('VISUAL_DEMO_ONLY:') && line.includes('github.event.pull_request.head.ref'));
  assert.ok(previewModeLine?.includes("github.event.pull_request.head.ref == 'fix/wird-14-independent-sources-safe-live-readiness-2026-12-27'") && previewModeLine.includes("github.event.pull_request.head.ref == 'fix/wird-17-calendar-next-session-recovery-2026-12-27'") && previewModeLine.includes("&& 'true' || 'false'"), 'both read-only batches use explicit UI/UX-only preview mode rather than production demo sessions');
  for (const role of ['STUDENT', 'TEACHER', 'ADMIN']) {
    const credentialLine = productionLiveWorkflow.split('\n').find(line => line.includes(`LIVE_DEMO_${role}_EMAIL:`) && line.includes(`secrets.LIVE_DEMO_${role}_EMAIL`));
    assert.ok(credentialLine?.includes("head.ref != 'fix/wird-14-independent-sources-safe-live-readiness-2026-12-27'") && credentialLine.includes("head.ref != 'fix/wird-17-calendar-next-session-recovery-2026-12-27'") && credentialLine.endsWith("|| '' }}"), `${role.toLowerCase()} production credentials remain blank for both read-only PRs`);
  }
  assert.match(productionLiveWorkflow, /mushafEvidence\?\.status === 'passed'/)
  assert.ok(productionLiveWorkflow.includes('const previewOnlyBatch') && productionLiveWorkflow.includes('owner_blocked_candidate_preview_visual_proof_passed') && productionLiveWorkflow.includes('const fullRequiredPass') && productionLiveWorkflow.includes('authProofValid &&'), 'preview visuals remain explicitly owner-blocked while full production mode still requires authenticated proof');
  assert.match(productionLiveWorkflow, /: 'failed'/)
})

test('public catalogue aborts hung RPC requests and retries transient failures at most twice',()=>{
 const publicSync=readFileSync(new URL('../src/lib/sync-public.ts',import.meta.url),'utf8');
 assert.match(publicSync,/async function plansRpc/);
 assert.match(publicSync,/new AbortController\(\)/);
 assert.match(publicSync,/setTimeout\(\(\)=>controller\.abort\(\),10000\)/);
 assert.match(publicSync,/abortSignal\(controller\.signal\)/);
 assert.match(publicSync,/i<3/);
 assert.ok(publicSync.includes("code==='57014'"),'SQL cancellation codes are retried');
 assert.ok(publicSync.includes('status>=500'),'HTTP server failures are retried');
 assert.ok(publicSync.includes("transportFailure=status===0"),'status-0 Supabase transport errors are retried');
 assert.ok(publicSync.includes("name==='FetchError'"),'Supabase FetchError results are retried');
 assert.ok(publicSync.includes('failed to fetch|fetch failed|networkerror|net::err_failed'),'browser transport failure messages are recognized');
 assert.ok(publicSync.includes("code==='FETCH_ERROR'"),'thrown fetch errors are normalized and retried');
 assert.ok(publicSync.includes("name==='AbortError'"),'aborted requests are classified as transient');
 assert.ok(publicSync.includes("code==='FETCH_ERROR'"),'thrown fetch errors are normalized and retried');
 assert.match(publicSync,/setTimeout\(x,500\*\(i\+1\)\)/);
 const publicSections=readFileSync(new URL('../src/PublicSiteSections.tsx',import.meta.url),'utf8');
 assert.match(publicSections,/reloadToken/);
 assert.match(publicSections,/45000/);
 assert.match(publicSections,/Try again/);
 assert.match(publicSync,/rpc\('public_academy_plans',\{p_academy_slug:'wird-academy'\}\)/);
 assert.doesNotMatch(publicSync,/price\s*:\s*(40|55|70)/);
});

test('live production QA authenticates every role audit and allows this follow-up PR',()=>{
  const roleSheets=productionLiveWorkflow.match(/id: role_bottom_sheet_matrix([\s\S]*?)\n\s+- name: Schedule or reuse one authenticated class/)?.[1]||'';
  const rolePreviewMode = roleSheets.split('\n').find(line => line.includes('VISUAL_DEMO_ONLY:') && line.includes('github.event.pull_request.head.ref'));
  assert.ok(rolePreviewMode?.includes("github.event.pull_request.head.ref == 'fix/wird-14-independent-sources-safe-live-readiness-2026-12-27'") && rolePreviewMode.includes("github.event.pull_request.head.ref == 'fix/wird-17-calendar-next-session-recovery-2026-12-27'") && rolePreviewMode.includes("github.event.pull_request.head.ref == 'feat/wird-14-17-18-28-local-failure-regression-2026-12-28'") && rolePreviewMode.includes("&& 'true' || 'false'"), 'both read-only candidate previews use explicit demo-only visuals while production remains non-demo');
  for (const name of ['VITE_ACADEMY_DEMO_MODE', 'VITE_ACADEMY_DEMO_ACCESS', 'VITE_ACADEMY_QUICK_ACCESS']) {
    const previewFlag = productionLiveWorkflow.split(String.fromCharCode(10)).find(line => line.trimStart().startsWith(name + ':')) || '';
    for (const candidate of [
      'fix/wird-14-independent-sources-safe-live-readiness-2026-12-27',
      'fix/wird-17-calendar-next-session-recovery-2026-12-27',
      'feat/wird-14-17-18-28-local-failure-regression-2026-12-28',
    ]) assert.ok(previewFlag.includes(candidate), name + ' is restricted to the approved local candidate preview: ' + candidate);
    assert.ok(previewFlag.includes("github.event_name == 'pull_request'") && previewFlag.includes("'true' || 'false'"),
      name + ' is false outside an explicitly recognized candidate pull-request preview');
    assert.ok(previewFlag.includes("github.ref_name == 'chore/live-production-qa-any-main-pr-readonly-2026-12-28'") &&
      !previewFlag.includes("(github.event.pull_request.head.ref || github.ref_name) == 'chore/live-production-qa-any-main-pr-readonly-2026-12-28'"),
      name + ' remains disabled for workflow-only PRs even though the workflow file is available to the push-preview context');
  }
  const liveQaJobStart = productionLiveWorkflow.indexOf('live-production-qa:');
  const liveQaJobEnd = productionLiveWorkflow.indexOf('\n    runs-on:', liveQaJobStart);
  const liveQaJobHeader = productionLiveWorkflow.slice(liveQaJobStart, liveQaJobEnd);
  assert.ok(liveQaJobHeader.includes("if: github.event_name == 'pull_request' && github.event.pull_request.base.ref == 'main'") &&
    !liveQaJobHeader.includes('head.ref =='),
    'the live QA job trigger is generic for main-targeting PRs, not a legacy branch allowlist');
  assert.doesNotMatch(roleSheets,/VISUAL_DEMO_ONLY: \$\{\{ secrets\./);
  const liveStudentCredential = productionLiveWorkflow.split('\n').find(line => line.includes('LIVE_DEMO_STUDENT_EMAIL:') && line.includes('secrets.LIVE_DEMO_STUDENT_EMAIL'));
  assert.ok(liveStudentCredential?.includes("head.ref != 'fix/wird-14-independent-sources-safe-live-readiness-2026-12-27'") && liveStudentCredential.includes("head.ref != 'fix/wird-17-calendar-next-session-recovery-2026-12-27'") && liveStudentCredential.includes("head.ref != 'feat/wird-14-17-18-28-local-failure-regression-2026-12-28'") && liveStudentCredential.endsWith("|| '' }}"), 'live production QA credentials remain unavailable to both read-only PRs');
});

test('production QA proves admin-managed packages on exact live production at mobile and desktop',()=>{
  const plansProof=readFileSync(new URL('live-public-plans-390-1440.mjs',import.meta.url),'utf8');
  assert.ok(productionLiveWorkflow.includes('Verify live admin-managed package cards and capture 390px/1440px'));
  assert.ok(productionLiveWorkflow.includes('id: public_plans'));
   assert.ok(productionLiveWorkflow.includes("if: always() && steps.wait_live.outcome == 'success'"));
  assert.ok(productionLiveWorkflow.includes("CF_PAGES_COMMIT_SHA: ${{ github.event_name == 'pull_request' && github.event.pull_request.base.sha || steps.main_sha.outputs.sha || github.event.workflow_run.head_sha }}"));
  assert.doesNotMatch(productionLiveWorkflow,/Verify candidate preview admin-managed packages with repeated loads/);
  assert.doesNotMatch(productionLiveWorkflow,/PR_PUBLIC_PLANS_OUTCOME|pr_public_plans/);
  assert.ok(productionLiveWorkflow.includes("public_plans: process.env.PUBLIC_PLANS_OUTCOME || 'not_run'"));
   assert.match(productionLiveWorkflow,/outcomes\.public_plans === 'success' && outcomes\.public_plans_cache === 'success'/);
  assert.ok(productionLiveWorkflow.includes('PUBLIC_PLANS_OUTCOME: ${{ steps.public_plans.outcome }}'));
  assert.ok(productionLiveWorkflow.includes('apps/web/artifacts/live-public-plans/'));
  assert.match(plansProof,/public-plan-card/);
  assert.match(plansProof,/باقة الأساس/);
  assert.match(plansProof,/باقة التقدم/);
  assert.match(plansProof,/باقة الإتقان/);
  assert.ok(plansProof.includes('live-home-plans-390.png'));
  assert.ok(plansProof.includes('live-home-plans-1440.png'));
  assert.match(plansProof,/version\.sha/);
  assert.match(plansProof,/repeatedLoads/);
  assert.match(plansProof,/sample<=3/);
});


test('internal workspace uses owner-measured Nusuk light/dark surfaces and geometry without touching public landing',()=>{
 const design=readFileSync(new URL('../public/internal-nusuk-theme.css',import.meta.url),'utf8');
 const entry=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(design,/\.app-shell\{[\s\S]*--card-bg:#fff/);
 assert.match(design,/:root\[data-theme="dark"\] \.app-shell\{[\s\S]*--card-bg:#23262b/);
 assert.match(design,/--card-bg-raised:#2a2b2d/);
 assert.match(design,/--card-text:#f8f6f0/);
 assert.match(design,/--card-muted:#c8cbcc/);
 assert.match(design,/--gold:#b49264/);
 assert.match(design,/background:#1a1d22!important/);
 assert.match(design,/background:#fdfdfd!important/);
 assert.match(design,/padding:20px!important/);
 assert.match(design,/border-radius:20px!important/);
 assert.match(design,/height:56px!important/);
 assert.match(design,/width:40px!important;height:40px!important/);
  assert.ok(design.includes('height:calc(64px + env(safe-area-inset-bottom,0px))!important'),'bottom navigation reserves the safe-area inset with a zero fallback');
 assert.match(design,/width:24px!important;height:24px!important/);
 assert.match(design,/min-height:46px!important/);
 assert.match(design,/font-size:16px!important/);
 assert.match(design,/\.app-shell \.notification-wrap \.notification-dot\{/);
 assert.match(design,/\.app-shell \.compact-focus \.compact-card-head/);
 assert.match(design,/\.app-shell :is\(\.compact-stats article,\.stat-card\) :is\(small,span,p,label\)\{color:var\(--card-muted\)!important\}/);
 assert.match(design,/\.app-shell :is\(\.panel,[\s\S]*\.compact-card/);
 assert.match(design,/:root\[data-theme="dark"\] \.mobile-bottom-nav a\.selected/);
 assert.doesNotMatch(design,/\.public-page.*--card-bg/);
 assert.match(design,/Nusuk fidelity pass 03/);
 assert.match(design,/\.mobile-bottom-nav a\.selected\{[\s\S]*background:transparent!important/);
 assert.match(design,/:root\[data-theme="dark"\] \.mobile-bottom-nav\{[\s\S]*background:#1a1d22!important/);
 assert.match(entry,/href="\/internal-nusuk-theme\.css"/);
 assert.match(entry,/media="not all"/);
 assert.match(entry,/student\|teacher\|admin/);
 assert.match(entry,/document\.querySelector\('\.app-shell'\)/);
 assert.match(entry,/\.media='all'/);
});


test('Nusuk role visual matrix audits both themes, every role route, and readable contrast at 390/1440',()=>{
 const matrix=readFileSync(new URL('live-nusuk-theme-matrix.mjs',import.meta.url),'utf8');
 assert.match(matrix,/themes=\['light','dark'\]/);
 assert.match(matrix,/width:390/);
 assert.match(matrix,/width:1440/);
 assert.match(matrix,/contrast<4\.5/);
 assert.match(matrix,/brightCard/);
 assert.match(matrix,/Dark workspace contains a light\/white card surface/);
 assert.match(matrix,/LIVE_DEMO_\$\{role\.key\.toUpperCase\(\)\}_EMAIL/);
 assert.match(matrix,/waitForSupabaseAuthSuccess/);
 const authRetry=readFileSync(new URL('live-auth-retry.mjs',import.meta.url),'utf8');
 assert.ok(authRetry.includes('Observe exactly one password grant'));
 assert.ok(authRetry.includes('if (status === 200) return response;'));
 assert.ok(authRetry.includes('password grant was not retried'));
 assert.ok(authRetry.includes('request.failure()'));
 assert.ok(!authRetry.includes('status >= 500 && status <= 599 && attempt < maxAttempts'));
 assert.ok(!authRetry.includes('maxAttempts') && !authRetry.includes('isTransientNetworkFailure') && !authRetry.includes('retryDelayMs'));
 assert.match(matrix,/authUser\?\.id/);
 assert.match(matrix,/mode:'authenticated_supabase'/);
 assert.match(matrix,/authentication:'authenticated_supabase'/);
 assert.doesNotMatch(matrix,/demo_ui_only_BLOCKED_OWNER/);
});


test('Nusuk source comparison captures official store assets and contact sheet only',()=>{
 const capture=readFileSync(new URL('capture-nusuk-reference-assets.mjs',import.meta.url),'utf8');
 assert.match(capture,/Apple App Store/);
 assert.match(capture,/Google Play/);
 assert.match(capture,/apps\.apple\.com\/us\/app\/nusuk/);
 assert.match(capture,/play\.google\.com\/store\/apps\/details\?id=com\.moh\.nusukapp/);
 assert.match(capture,/app-store-01-home/);
 assert.match(capture,/google-play-01/);
 assert.match(capture,/sourcePolicy:'official_app_store_and_google_play_assets_only'/);
 assert.match(capture,/sha256/);
 assert.doesNotMatch(capture,/jorge|michele|case-study/i);
 const comparison=readFileSync(new URL('compare-nusuk-official-live-390.mjs',import.meta.url),'utf8');
 assert.match(comparison,/comparisonCount:verified\.length/);
 assert.match(comparison,/verified\.length!==4/);
 assert.match(comparison,/parityStatus:'not_signed_off'/);
 assert.doesNotMatch(comparison,/jorge|michele|case-study/i);
 const matrix=readFileSync(new URL('live-nusuk-theme-matrix.mjs',import.meta.url),'utf8');
 assert.match(matrix,/baselineOrigin/);
 assert.match(matrix,/candidateOrigin/);
 assert.match(matrix,/captureComparison/);
 assert.match(matrix,/side-by-side\.png/);
 assert.match(matrix,/geometry/);

 assert.match(capture,/nusuk-reference-contact-sheet-1440\.png/);
 assert.match(productionLiveWorkflow,/Capture official Nusuk App Store and Google Play assets for direct visual comparison/);
 assert.match(productionLiveWorkflow,/outcomes\.nusuk_reference_assets === 'success'/);
 assert.match(productionLiveWorkflow,/apps\/web\/artifacts\/nusuk-reference-comparison\//);
});


test('public prices survive transient RPC failures using only a short-lived cache of admin-managed results',()=>{
 const publicSync=readFileSync(new URL('../src/lib/sync-public.ts',import.meta.url),'utf8');
 const publicSite=readFileSync(new URL('../src/PublicSiteSections.tsx',import.meta.url),'utf8');
 const livePlans=readFileSync(new URL('live-public-plans-390-1440.mjs',import.meta.url),'utf8');
 assert.match(publicSync,/PUBLIC_PLANS_CACHE_MAX_AGE_MS/);
 assert.match(publicSync,/window\.localStorage/);
 assert.match(publicSync,/readCachedPublicPlansSnapshot/);
 const adminSync=readFileSync(new URL('../src/lib/sync-public-admin.ts',import.meta.url),'utf8');
 const plansAdmin=readFileSync(new URL('../src/PlansAdmin.tsx',import.meta.url),'utf8');
 assert.match(adminSync,/export async function saveAcademyPlan/);
 assert.match(adminSync,/export async function assignAcademyPlan/);
 assert.match(plansAdmin,/from '\.\/lib\/sync-public-admin'/);
 assert.match(publicSync,/if\(cached\.length\)return cached/);
 assert.match(publicSync,/new AbortController\(\)/);
 assert.match(publicSync,/\.abortSignal\(controller\.signal\)/);
 assert.match(publicSync,/for\(let i=0;i<3;i\+\+\)/);
 assert.match(publicSync,/setTimeout\(x,500\*\(i\+1\)\)/);
 assert.ok(publicSync.includes('status>=500'),'HTTP server failures are retried');
 assert.match(publicSite,/loadAcademyPlans\(true\)/);
 assert.match(publicSite,/45000/);
 assert.match(publicSite,/Plans are being updated/);
 assert.match(livePlans,/VERIFY_PUBLIC_PLANS_CACHE/);
 assert.match(livePlans,/rpcTransport\.blocked/);
 assert.match(livePlans,/cachedFallback/);
 assert.match(livePlans,/successfulRpcResponses=network\.responses\.filter\(response=>response\.status>=200&&response\.status<300\)/);
 assert.match(livePlans,/!network\.failures\.length\|\|!successfulRpcResponses\.length\|\|rpcTransport\.requests<6/);
 assert.doesNotMatch(livePlans,/public-plans-stale-note/);
 const nusukTheme=readFileSync(new URL('../public/internal-nusuk-theme.css',import.meta.url),'utf8');
 assert.ok(nusukTheme.includes('#root .app-shell :is(.compact-stats article,.stat-card) :is(small,span,p,label){color:var(--card-muted)!important}'),'base/light Nusuk stat captions use the contrast-safe palette');
 assert.ok(nusukTheme.includes('.app-shell :is(.calendar-grid>b,.calendar-week-strip button small,.assessment-scores span,.empty span,.stat-card>div>span){color:var(--card-muted)!important}'),'Nusuk weekday labels, assessment chips, stat captions, and empty-state descriptions use accessible light/dark tokens');
 assert.ok(nusukTheme.includes('.app-shell .empty span{color:var(--card-muted)!important}'),'Nusuk empty-state descriptions use accessible light/dark tokens');
 assert.ok(nusukTheme.includes('.app-shell .empty b{color:var(--card-text)!important}'),'Nusuk empty-state headings use the primary text token');
 assert.ok(nusukTheme.includes('.app-shell .admin-chat-row small{color:var(--card-muted)!important}'),'Nusuk admin chat preview captions use accessible light/dark tokens');
 assert.match(productionLiveWorkflow,/Verify public plans remain visible during transient RPC failures/);
 assert.match(productionLiveWorkflow,/PUBLIC_PLANS_CACHE_OUTCOME/);
});


test('live production role and package checks run independently of the optional PR preview',()=>{
  assert.match(productionLiveWorkflow,/id: public_plans\n        if: always\(\) && steps\.wait_live\.outcome == 'success'/);
  assert.doesNotMatch(productionLiveWorkflow,/LIVE_DEMO_MUSHAF_SESSION_ID:/,'downstream steps consume only the gated live_session_id output; UI-only PRs never receive a session-ID fallback');
  const sessionPinStart = productionLiveWorkflow.indexOf('id: live_session_id');
  const sessionPinEnd = productionLiveWorkflow.indexOf('run: |', sessionPinStart);
  const sessionPinStep = productionLiveWorkflow.slice(sessionPinStart, sessionPinEnd);
  assert.ok(sessionPinStep.includes("if: always() && steps.wait_live.outcome == 'success' && steps.batch_mode.outputs.ui_ux_only != 'true' && steps.live_real_class.outcome == 'success'"),
    'a Mushaf session ID is created only after the deployed baseline and non-UI real-class lifecycle pass');
  const previewStepStart = productionLiveWorkflow.indexOf('id: pr_preview');
  const previewStepEnd = productionLiveWorkflow.indexOf('\n      - name:', previewStepStart);
  const previewStep = productionLiveWorkflow.slice(previewStepStart, previewStepEnd);
  assert.ok(previewStep.includes("if: always() && steps.wait_live.outcome == 'success'") &&
    previewStep.includes("github.event_name == 'pull_request'"),
    'the optional preview is limited to main-targeting PRs after the deployed production baseline passes');
  assert.doesNotMatch(productionLiveWorkflow,/^  push:/m,'the bootstrap workflow runs only in the pull_request context with the exact deployed base SHA');
  assert.ok(productionLiveWorkflow.includes("CF_PAGES_COMMIT_SHA: ${{ github.event_name == 'pull_request' && github.event.pull_request.base.sha || steps.main_sha.outputs.sha || github.event.workflow_run.head_sha }}"),
    'the production readiness gate pins the deployed base SHA for a main-targeting PR, with the main SHA fallback for non-PR events');
  assert.ok(productionLiveWorkflow.includes("'wird-live-production-qa-shared-accounts'") &&
    productionLiveWorkflow.includes("'wird-live-production-qa-readonly-regression'") &&
    productionLiveWorkflow.includes("cancel-in-progress: ${{ github.event_name == 'pull_request' && (github.event.pull_request.head.ref == 'chore/live-production-qa-any-main-pr-readonly-2026-12-28' || github.event.pull_request.head.ref == 'feat/wird-14-17-18-28-local-failure-regression-2026-12-28') }}"),
    'only the two explicit read-only regression PRs supersede stale QA runs; all other PRs retain shared-account serialization');
  assert.match(productionLiveWorkflow,/id: public_plans_cache\n        if: always\(\) && steps\.wait_live\.outcome == 'success'/);
  assert.match(productionLiveWorkflow,/outcomes\.public_plans === 'success' && outcomes\.public_plans_cache === 'success'/);
  for (const id of ['roles_390','roles_1440','role_screen_matrix','role_bottom_sheet_matrix','nusuk_reference_assets','nusuk_theme_matrix','live_real_class']) {
    const step=productionLiveWorkflow.match(new RegExp('id: '+id+'\\n([\\s\\S]*?)(?=\\n      - name:)'))?.[1]||'';
    assert.match(step,/if: always\(\) && steps\.wait_live\.outcome == 'success'/,id+' must inspect the deployed production origin regardless of preview status');
    assert.doesNotMatch(step,/steps\.pr_preview\.outcome/,id+' production proof must not depend on the PR preview');
  }
  assert.ok(productionLiveWorkflow.includes('VITE_SUPABASE_URL: https://xcgyepborwglivrmyyto.supabase.co'));
  assert.match(productionLiveWorkflow,/id: public_plans_cache[\s\S]*?VITE_SUPABASE_PUBLISHABLE_KEY:/);
});


test('public plans cache proof seeds the browser with the actual live Supabase RPC response',()=>{
  const proof=readFileSync(new URL('./live-public-plans-390-1440.mjs',import.meta.url),'utf8');
  assert.ok(proof.includes('/rest/v1/rpc/public_academy_plans'));
  assert.ok(proof.includes('async function primeLivePlans()'));
  assert.ok(proof.includes("page.goto(origin+'/?plans-live-seed=production'"));
  assert.ok(proof.includes('if(response.ok()&&!liveSeed)'));
  assert.ok(proof.includes("route.fulfill({status:liveSeed.status"));
  assert.ok(proof.includes('rpcTransport.seeded!==1'));
  assert.doesNotMatch(proof,/fetchLiveManagedPlans|const supabaseUrl=process\\.env/);
  assert.ok(proof.includes('rpcTransport.blocked<5'));
});


test('trusted offline-operation kick allows the exact PR preview origin without weakening auth or worker checks', () => {
  assert.match(triggerOfflineOperations, /new Set\(\[configuredOrigin, "http:\/\/127\.0\.0\.1:4173"\]\)/)
  assert.match(triggerOfflineOperations, /request\.headers\.get\("Origin"\)/)
  assert.match(triggerOfflineOperations, /origin && !originAllowed/)
  assert.match(triggerOfflineOperations, /"Access-Control-Allow-Origin": origin && originAllowed \? origin : configuredOrigin/)
  assert.match(triggerOfflineOperations, /"Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type"/)
  assert.match(triggerOfflineOperations, /request\.method === "OPTIONS"/)
  assert.match(triggerOfflineOperations, /userClient\.auth\.getUser\(\)/)
  assert.match(triggerOfflineOperations, /from\("academy_memberships"\)/)
  assert.match(triggerOfflineOperations, /OS207_WORKER_SECRET/)
  assert.doesNotMatch(triggerOfflineOperations, /"Access-Control-Allow-Origin":\s*"\*"/)
})

test('admin Mushaf live proof opens the collapsed sheet before asserting its read-only heading', () => {
  const openSheet = liveLessonAssessment.indexOf("if(!(await mushaf.evaluate(element=>element.open)))await mushaf.locator('summary').click();");
  const readOnlyHeading = liveLessonAssessment.indexOf("await readOnlyHeading.waitFor({state:'visible',timeout:10000});");
  const labelAssertion = liveLessonAssessment.indexOf("if(!/قراءة فقط|read only/i.test(await readOnlyHeading.innerText()))");
  assert.ok(openSheet >= 0 && readOnlyHeading > openSheet && labelAssertion > readOnlyHeading,
    'read-only label must be checked on the visible sheet content, not innerText of a closed details element');
});

test('live Mushaf captures each authenticated role sessions snapshot during the single workspace refresh', () => {
  assert.match(liveMushaf, /const sessionsPromise = page\.waitForResponse/)
  assert.ok(liveMushaf.includes('requestAuthSubject(sessionsResponse.request()) !== auth.user.id'), 'validate the captured initial sessions response against the authenticated JWT subject')
  assert.match(liveMushaf, /const \[personResponse, sessionsResponse\] = await Promise\.all/)
  assert.match(liveMushaf, /return \{ userId: auth\.user\.id, personId: person\.person_id, sessions \}/)
  assert.match(liveMushaf, /return identity\.sessions/)
  assert.equal((liveMushaf.match(/new Event\\('ward-workspace-refresh'\\)/g) || []).length, 0, 'consume the first auth-triggered bootstrap; never dispatch a second throttled refresh')
  assert.ok(liveMushaf.indexOf('const sessionsPromise = page.waitForResponse') < liveMushaf.indexOf('const authResponse = await waitForSupabaseAuthSuccess'), 'arm the sessions response waiter before login submission')
  assert.match(liveMushaf, /same Hafs page and word/)
  assert.match(liveMushaf, /offlineReconnect/)
  assert.match(liveMushaf, /authoritativeCheckpointReadback/)
})


test('mobile Bottom Sheets scroll internally and stay above the persistent bottom navigation',()=>{
  assert.ok(sheetStyles.includes('inset:auto 0 calc(var(--wird-bottom-nav-height) + 2px)'),'shared Bottom Sheets sit two pixels above the persistent navigation using the shared clearance token');
  const sharedSheetForm=sheetStyles.slice(sheetStyles.indexOf('details.form-disclosure[open][data-os223-presentation="sheet"] > form{'));
  assert.ok(sharedSheetForm.includes('overflow-y:auto;')&&sharedSheetForm.includes('overscroll-behavior:contain'),'shared Bottom Sheet form scrolls internally with contained overscroll');
 assert.match(sheetStyles,/\.lesson-bottom-sheet\[open\]\{[\s\S]*?bottom:calc\(var\(--wird-bottom-nav-height\) \+ 2px\)/);
 assert.match(sheetStyles,/\.mobile-bottom-nav\{position:fixed;z-index:1200/);
 assert.match(sheetStyles,/z-index:1199/);
});


test('admin plan price preview is live, safe for invalid currency, and remains inside the shared Bottom Sheet',()=>{
 const publicSite=readFileSync(new URL('../src/PublicSiteSections.tsx',import.meta.url),'utf8');
 const adminSync=readFileSync(new URL('../src/lib/sync-public-admin.ts',import.meta.url),'utf8');
 assert.match(plans,/function formatDraftPlanPrice\(price:number,currency:string\)/);
 assert.match(plans,/data-testid="admin-plan-price-preview"/);
 assert.match(plans,/aria-live="polite"/);
 assert.match(plans,/formatDraftPlanPrice\(draft\.price,draft\.currency\)/);
 assert.match(plans,/if\(!Number\.isFinite\(draft\.price\)\|\|draft\.price<0\)/);
 assert.match(plans,/data-os223-force-sheet="true"/);
 assert.match(plans,/className="form-disclosure"/);
 assert.match(publicSite,/plan\.price\.toLocaleString\(languageLocale\(\)\)/);
 assert.match(adminSync,/client\.from\('plans'\)\.update\(row\)/);
 assert.match(adminSync,/client\.from\('plans'\)\.insert\(row\)/);
 const liveRoleWorkflow=readFileSync(new URL('../../../.github/workflows/live-production-role-mushaf.yml',import.meta.url),'utf8');
 assert.equal(liveRoleWorkflow.split('feat/wird-admin-pricing-bottom-sheets-2026-12-22').length-1,2,'legacy UI-only preview branch remains in the two batch-classification allowlists; generic PR triggering no longer needs a branch allowlist');
});
