import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const script = readFileSync(new URL('./live-production-readiness.mjs', import.meta.url), 'utf8')
const workflow = readFileSync(new URL('../../../.github/workflows/live-filled-demo-390.yml', import.meta.url), 'utf8')

test('post-deploy public verification pins the exact release and checks Home/Login at 390px and 1440px', () => {
  for (const marker of ["['/', '/login']", 'width: 390', 'width: 1440', 'CF_PAGES_COMMIT_SHA', '/version.json', 'deployedSha: deployed.deployedSha']) {
    assert.ok(script.includes(marker), 'public readiness must include ' + marker)
  }
})

test('post-deploy quick access captures all three unauthenticated local fixtures at both viewports', () => {
  assert.ok(script.includes('VERIFY_LIVE_QUICK_ACCESS'))
  assert.ok(script.includes('identity.authUserId'))
  assert.ok(script.includes("endsWith('@ward.demo')"))
  assert.ok(script.includes('demoDataRequests.length'))
  assert.ok(script.includes('no-supabase-data-requests'))
  assert.ok(script.includes("if (verifyQuickAccess)"))
  assert.ok(script.includes("'quick-access-' + role.key + '-' + viewport.label + '.png'"))
  assert.ok(script.includes('authStorage.local.length || authStorage.session.length'))
  assert.ok(script.includes('observedButtons !== 3'))
  assert.ok(workflow.includes("VERIFY_LIVE_QUICK_ACCESS: 'true'"))
  assert.ok(workflow.includes("VERIFY_LIVE_QUICK_ACCESS_VISIBILITY: 'true'"))
  assert.ok(workflow.includes("VERIFY_LIVE_PUBLIC_PLAN_PRICES: 'true'"))
  assert.doesNotMatch(workflow,/LIVE_DEMO_(?:STUDENT|TEACHER|ADMIN)_(?:EMAIL|PASSWORD):/)
  assert.ok(workflow.includes('localFixtureSupabaseDataRequests: 0'))
  assert.ok(workflow.includes('realProductionAuthentication: \'none\''))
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
  assert.ok(workflow.includes("VERIFY_LIVE_QUICK_ACCESS: 'true'"), 'public quick-access proof uses isolated local fixtures, not real authentication')
})


test('production Home verifies the approved Arabic hero phrase at both live viewport widths', () => {
  assert.ok(script.includes('رحلتك مع القرآن تبدأ بوِرد'), 'live Home must assert the exact approved Arabic hero text');
  assert.ok(script.includes('approvedHeroPhrase'), 'the exact hero phrase must be normalized and checked in the live page');
  assert.ok(script.includes('heroText });'), 'the exact observed hero must be recorded in the artifact summary');
  assert.ok(script.includes('Public Home hero did not match the approved Arabic phrase'), 'a mismatch must fail live QA');
});
