import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const script = readFileSync(new URL('./live-production-readiness.mjs', import.meta.url), 'utf8')
const workflow = readFileSync(new URL('../../../.github/workflows/live-filled-demo-390.yml', import.meta.url), 'utf8')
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


test('public price RPC failure fails closed and cannot reuse a stale browser price snapshot', () => {
  const activeLoader = publicSync.slice(publicSync.indexOf('export async function loadAcademyPlans'), publicSync.indexOf('export async function loadAcademyPlans') + 3000);
  assert.ok(activeLoader.includes('const result=await plansRpc(client)'), 'public monetary rows must use the current read-only catalogue RPC');
  assert.ok(activeLoader.includes('if(result.error)throw new Error(result.error.message)'), 'RPC failure must propagate into the designed unavailable UI');
  assert.ok(activeLoader.includes('data=result.data||[]'), 'successful public results alone supply public price rows');
  assert.doesNotMatch(activeLoader, /localStorage|wird:public-plans|savedAt|cachedPlans|staleCache/, 'the public loader must not read or restore stale local price snapshots');
  assert.ok(priceProof.includes('localStorage.setItem(\'wird:public-plans:v1:\'+id'), 'negative proof seeds deliberately stale prices only in the browser-local test fixture');
  assert.ok(priceProof.includes('if(verifyStaleCache&&sample>1)blockPublicPlansRpc=true'), 'one bounded cold retry is proved before subsequent RPC outage samples');
  assert.ok(priceProof.includes('state=await waitForPlans()') || priceProof.includes('const cards=await waitForPlans()'), 'a successful retry must retain the live admin-managed prices');
  assert.ok(priceProof.includes('state=await waitForUnavailable()'), 'repeated RPC failure must render the designed unavailable state');
  assert.ok(priceProof.includes('staleCachedPrices=[80,150,240]') && priceProof.includes('staleCachedPricesNotRendered:true'), 'the negative assertion explicitly rejects the anomalous stale prices');
  assert.ok(priceProof.includes('productionWrites:0,productionDeletes:0,productionMutations:mutations'), 'the test records zero production writes and deletes');
});

test('production Home verifies the approved Arabic hero phrase at both live viewport widths', () => {
  assert.ok(script.includes('رحلتك مع القرآن تبدأ بوِرد'), 'live Home must assert the exact approved Arabic hero text');
  assert.ok(script.includes('approvedHeroPhrase'), 'the exact hero phrase must be normalized and checked in the live page');
  assert.ok(script.includes('heroText });'), 'the exact observed hero must be recorded in the artifact summary');
  assert.ok(script.includes('Public Home hero did not match the approved Arabic phrase'), 'a mismatch must fail live QA');
});
