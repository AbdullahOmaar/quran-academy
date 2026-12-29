import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const script = readFileSync(new URL('./live-production-readiness.mjs', import.meta.url), 'utf8')
const workflow = readFileSync(new URL('../../../.github/workflows/live-filled-demo-390.yml', import.meta.url), 'utf8')
const roleMushafWorkflow = readFileSync(new URL('../../../.github/workflows/live-production-role-mushaf.yml', import.meta.url), 'utf8')
const publicSync = readFileSync(new URL('../src/lib/sync-public.ts', import.meta.url), 'utf8')
const priceProof = readFileSync(new URL('./live-public-plans-390-1440.mjs', import.meta.url), 'utf8')

test('post-deploy public verification pins the exact release and checks Home/Login at 390px and 1440px', () => {
  for (const marker of ["['/', '/login']", 'width: 390', 'width: 1440', 'CF_PAGES_COMMIT_SHA', '/version.json', 'deployedSha: deployed.deployedSha']) {
    assert.ok(script.includes(marker), 'public readiness must include ' + marker)
  }
})

test('post-deploy login verifies the three role buttons at both viewports without activating any role', () => {
  assert.ok(script.includes('VERIFY_LIVE_QUICK_ACCESS_VISIBILITY'))
  assert.ok(script.includes('visibility-only-no-auth-no-clicks'))
  assert.ok(script.includes('visibility-observed-no-auth-no-clicks'))
  assert.ok(script.includes('observeQuickAccessVisibility'))
  assert.ok(script.includes('observedButtons !== 3'))
  assert.ok(script.includes('quickLabels'))
  assert.ok(script.includes('الأدمن|المعلم|الطالب|admin|teacher|student'))
  assert.ok(script.includes("roles.filter(label => /الأدمن|admin/i.test(label)).length === 1"))
  assert.ok(script.includes("roles.filter(label => /المعلم|teacher/i.test(label)).length === 1"))
  assert.ok(script.includes("roles.filter(label => /الطالب|student/i.test(label)).length === 1"))
  assert.ok(!script.includes('.demo-access') && !script.includes('if (verifyQuickAccess)') && !script.includes('sessionStorage.setItem') && !script.includes('.click('))
  assert.ok(workflow.includes("VERIFY_LIVE_QUICK_ACCESS: 'false'"))
  assert.ok(workflow.includes("VITE_ACADEMY_DEMO_ACCESS: 'false'"))
  assert.ok(!workflow.includes("VITE_ACADEMY_DEMO_ACCESS: 'true'"))
  assert.ok(workflow.includes("VERIFY_LIVE_QUICK_ACCESS_VISIBILITY: 'false'"))
  assert.ok(workflow.includes("OBSERVE_LIVE_QUICK_ACCESS_VISIBILITY: 'true'"))
  assert.ok(workflow.includes("const allHidden = observed.every(item => item.visible === false && item.roleButtons === 0)"))
  assert.ok(workflow.includes("'BLOCKED-OWNER — deployed main exposes zero quick-access role buttons at both widths"))
  assert.ok(workflow.includes("VERIFY_LIVE_PUBLIC_PLAN_PRICES: 'true'"))
  assert.doesNotMatch(workflow,/LIVE_DEMO_(?:STUDENT|TEACHER|ADMIN)_(?:EMAIL|PASSWORD):/)
  assert.ok(workflow.includes("quickAccessButtonClicks: 0"))
  assert.ok(workflow.includes("roleRouteScreenshots: 'BLOCKED-OWNER — activation is prohibited"))
  assert.ok(workflow.includes("realProductionAuthentication: 'none'"))
})

test('public Home has no internal mascot or raw backend/runtime error and dynamic prices match the approved 8/12/16 packages', () => {
  assert.ok(script.includes("[data-wird-mascot]"))
  assert.ok(script.includes('rawErrorMatch'))
  assert.ok(script.includes('VERIFY_LIVE_PUBLIC_PLAN_PRICES'))
  for (const marker of ['{ sessions: 8, price: 40, featured: false }', '{ sessions: 12, price: 55, featured: true }', '{ sessions: 16, price: 70, featured: false }']) {
    assert.ok(script.includes(marker), 'public dynamic pricing check must include ' + marker)
  }
  assert.ok(script.includes('45 دقيقة') && script.includes('فردية'))
  assert.ok(script.includes('description: card.querySelector(\'p\')'))
  assert.ok(script.includes('featured: card.classList.contains(\'featured\')'))
  assert.ok(workflow.includes("VERIFY_LIVE_PUBLIC_PLAN_PRICES: 'true'"))
})

test('the public readiness artifact explicitly records no authentication and zero production writes/deletes', () => {
  assert.ok(script.includes("authentication: 'none'"))
  assert.ok(script.includes('const productionMutations = []'))
  assert.ok(script.includes('!\u005b\u0027GET\u0027, \u0027HEAD\u0027, \u0027OPTIONS\u0027\u005d.includes(request.method())'))
  assert.ok(script.includes('if (productionMutations.length) throw new Error'))
  assert.ok(script.includes('productionWrites: productionMutations.filter'))
  assert.ok(script.includes('productionDeletes: productionMutations.filter'))
  assert.ok(script.includes('supabaseMutations: productionMutations'))
  assert.ok(script.includes("url.pathname === '/rest/v1/rpc/public_academy_plans' && request.method() === 'POST'"), 'only the known STABLE public plans RPC may use POST for a read-only response')
  assert.ok(script.includes('readOnlyPublicPlansRpcCalls'), 'read-only public plans RPC calls are reported separately from mutations')
  assert.ok(workflow.includes("VERIFY_LIVE_QUICK_ACCESS: 'false'"), 'public verification never activates a quick-access or demo session')
})


test('public price RPC failure and empty catalogues fail closed while repeated successful loads ignore stale local snapshots', () => {
  const activeLoader = publicSync.slice(publicSync.indexOf('export async function loadAcademyPlans'), publicSync.indexOf('export async function loadAcademyPlans') + 3000);
  assert.ok(activeLoader.includes('const result=await plansRpc(client)'), 'public monetary rows must use the current read-only catalogue RPC');
  assert.ok(activeLoader.includes('if(result.error)throw new Error(result.error.message)'), 'RPC failure must propagate into the designed unavailable UI');
  assert.ok(activeLoader.includes('if(!Array.isArray(result.data)||result.data.length===0)'), 'a missing or empty admin catalogue must fail closed');
  assert.ok(activeLoader.includes('data=result.data'), 'only the current successful RPC response supplies public price rows');
  assert.ok(activeLoader.includes('if(publicPlans.length===0)'), 'a catalogue with no valid active prices must fail closed');
  assert.doesNotMatch(activeLoader, /localStorage|wird:public-plans|savedAt|cachedPlans|staleCache/, 'the public loader must not read or restore stale local price snapshots');
  assert.ok(priceProof.includes("localStorage.setItem('wird:public-plans:v1:'+id"), 'negative proof seeds deliberately stale prices only in the browser-local test fixture');
  assert.ok(priceProof.includes('for(let sample=1;sample<=3;sample++)'), 'each viewport must repeat successful live loads three times');
  assert.ok(priceProof.includes('blockPublicPlansRpc=false'), 'successful repeated loads must not be replaced by outage samples');
  assert.ok(priceProof.includes('const cards=await waitForPlans()'), 'successful loads must retain the current live admin-managed prices');
  assert.ok(priceProof.includes('const state=await waitForUnavailable()'), 'RPC failure and empty catalogue must render the designed unavailable state');
  assert.ok(priceProof.includes("kind==='rpc_failure'") && priceProof.includes("kind==='empty_catalogue'"), 'both failure and empty-source scenarios are explicitly exercised');
  assert.ok(roleMushafWorkflow.includes("VERIFY_PUBLIC_PLANS_EMPTY_SOURCE: 'true'"), 'empty-catalogue proof must run against the candidate preview, not deployed main');
  assert.ok(priceProof.includes("process.env.VERIFY_PUBLIC_PLANS_EMPTY_SOURCE==='true'"), 'empty-source test is gated to candidate preview builds');
  assert.ok(priceProof.includes('staleCachedPrices=[80,150,240]') && priceProof.includes('staleCachedSarPrices=[25,45,80]') && priceProof.includes('staleCachedPricesNotRendered:true'), 'the negative assertion rejects the anomalous stale USD and SAR price snapshots');
  for (const viewport of ['capture(375,812', 'capture(390,844', 'capture(1440,900']) assert.ok(priceProof.includes(viewport), 'required viewport proof missing: ' + viewport);
  assert.ok(priceProof.includes('new Set(planFingerprints).size!==1'), 'the same admin catalogue must be returned at all three widths');
  assert.ok(priceProof.includes('productionWrites:0,productionDeletes:0,productionMutations:mutations'), 'the test records zero production writes and deletes');
});

test('production Home verifies the approved Arabic hero phrase at both live viewport widths', () => {
  assert.ok(script.includes('رحلتك مع القرآن تبدأ بوِرد'), 'live Home must assert the exact approved Arabic hero text');
  assert.ok(script.includes('approvedHeroPhrase'), 'the exact hero phrase must be normalized and checked in the live page');
  assert.ok(script.includes('heroText });'), 'the exact observed hero must be recorded in the artifact summary');
  assert.ok(script.includes('Public Home hero did not match the approved Arabic phrase'), 'a mismatch must fail live QA');
});


test('strict post-#467 production proof records and rejects browser console errors', () => {
  assert.ok(script.includes("process.env.VERIFY_LIVE_CONSOLE_ERRORS === 'true'"));
  assert.ok(script.includes("page.on('console', message =>"));
  assert.ok(script.includes("if (message.type() === 'error')"));
  assert.ok(script.includes('consoleErrors.push({ viewport: viewport.label, message: message.text() })'));
  assert.ok(script.includes('strictConsoleErrors && consoleErrors.length'));
  assert.ok(script.includes('strictConsoleErrors,'));
  assert.ok(script.includes('consoleErrors,'));
});

test('post-#468 exact production proof captures Home/Login and dynamic packages at both widths without auth or writes', () => {
  const branch = 'fix/wird-14-learning-catalog-options-resilience-2026-12-27';
  const post468Branch = 'qa/post468-live-wird17-safe-evidence-2026-12-29';
  const stepStart = roleMushafWorkflow.indexOf('id: post467_live_public_readiness');
  const stepEnd = roleMushafWorkflow.indexOf('      - name: Upload post-#468 exact-production Home/Login evidence', stepStart);
  const step = roleMushafWorkflow.slice(stepStart, stepEnd);
  assert.ok(stepStart >= 0 && stepEnd > stepStart);
  for (const marker of [
    "github.event.pull_request.head.ref == '" + branch + "'",
    "github.event.pull_request.head.ref == '" + post468Branch + "'",
    "LIVE_VISUAL_BASE_URL: https://wirdacademy.pages.dev",
    'CF_PAGES_COMMIT_SHA: ${{ github.event.pull_request.base.sha }}',
    "VERIFY_LIVE_QUICK_ACCESS_VISIBILITY: 'true'",
    "VERIFY_LIVE_PUBLIC_PLAN_PRICES: 'true'",
    "VERIFY_LIVE_CONSOLE_ERRORS: 'true'",
    'scripts/live-production-readiness.mjs'
  ]) assert.ok(step.includes(marker), 'post-#468 live proof must include ' + marker);
  assert.ok(!step.includes('LIVE_DEMO_') && !step.includes('VITE_ACADEMY_DEMO_ACCESS') && !step.includes('.click('));
  const upload = roleMushafWorkflow.slice(stepEnd, roleMushafWorkflow.indexOf('      - name: Build PR preview for candidate live role proofs', stepEnd));
  assert.ok(upload.includes('post468-live-home-login-'));
  assert.ok(upload.includes('apps/web/artifacts/live-production-readiness/'));
  assert.ok(upload.includes('if-no-files-found: error'));
});
