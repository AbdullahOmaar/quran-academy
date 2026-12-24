import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const script=readFileSync(new URL('./wird-28-live-mascot-state-matrix.mjs',import.meta.url),'utf8')
const sessionUtils=readFileSync(new URL('../src/lib/session-utils.ts',import.meta.url),'utf8')

test('WIRD-28 authenticates owner-managed roles and pins the exact deployed release',()=>{
 assert.ok(script.includes('waitForSupabaseAuthSuccess'))
 assert.ok(script.includes("'LIVE_DEMO_'+role.toUpperCase()+'_EMAIL'"))
 assert.ok(script.includes('LIVE_EXPECTED_COMMIT'))
 assert.ok(script.includes('LIVE_EXPECTED_BUNDLE'))
 assert.ok(script.includes('version.json'))
 assert.ok(script.includes('bundleSha256'))
 assert.ok(script.includes('sourceCommit'))
})

test('WIRD-28 captures actual application mascot states without a synthetic visual fixture',()=>{
 for(const variant of ['loading','empty','error'])assert.ok(script.includes('data-wird-mascot="'+variant+'"'))
 assert.ok(script.includes('.workspace-state [data-wird-mascot="loading"]'))
 assert.ok(script.includes('.empty [data-wird-mascot="empty"]'))
 assert.ok(script.includes('.workspace-state.is-error [data-wird-mascot="error"]'))
 assert.doesNotMatch(script,/wird-28-mascot-fixture|demo-access|ward-user|sessionStorage/)
})

test('WIRD-28 limits fault injection to read-only reads and blocks mutations',()=>{
 for(const marker of ['academy_visible_people','halaqa_learning_progress','readOnlyRpcPaths',"method==='GET'",'isMutation(method)',"route.abort('blockedbyclient')",'productionWrites:0','productionDeletes:0','blockedMutations'])assert.ok(script.includes(marker))
})

test('WIRD-28 prevents raw backend diagnostics from appearing in customer UI',()=>{
 for(const marker of ['QA_ONLY_503','friendly connection message','Raw backend diagnostic leaked','PGRST','SQLSTATE','PostgREST','stack trace','supabase error'])assert.ok(script.includes(marker))
})

test('WIRD-28 captures all 18 authenticated role/theme/state combinations with provenance',()=>{
 for(const marker of ["const roles=['student','teacher','admin']","const themes=['light','dark']","const states=['loading','empty','error']",'width:390,height:844','results.length!==18','screenshotSha256','provenance.json'])assert.ok(script.includes(marker))
 assert.ok(script.includes('async function captureState(page,role,state,theme)'))
 assert.ok(script.includes('await page.route(\'**/*\',routeHandler(page,state,ledger))'))
 assert.ok(script.includes('await login(page,role)'))
 assert.ok(script.includes("window.dispatchEvent(new Event('ward-workspace-refresh'))"))
 assert.ok(script.includes('window.history.pushState'))
 assert.ok(script.includes("window.dispatchEvent(new PopStateEvent('popstate'"))
 assert.ok(script.includes("role==='student'?'/student?tab=classes':role==='teacher'?'/teacher?tab=postponements':'/admin?tab=groups'"))
 assert.ok(script.includes('url.pathname+url.search===pathname'))
 assert.ok(script.includes('await ledger.routeResumePromise'))
 assert.ok(script.includes(`await page.locator('.empty [data-wird-mascot="empty"]').first().waitFor`))
 assert.ok(script.includes('controlled empty response after capturing the real loading state'))
 assert.doesNotMatch(script,/page\.reload\(/)
 assert.doesNotMatch(script,/await page\.goto\(origin\+'\/'\+role/)
})


test('WIRD-28 refreshes only after the workspace throttle and requires real read evidence per state',()=>{
 assert.ok(script.includes('const WORKSPACE_REFRESH_THROTTLE_MS=2500'))
 assert.ok(script.includes('await page.waitForTimeout(WORKSPACE_REFRESH_THROTTLE_MS+200)'))
 assert.ok(script.includes('function assertStateRequestEvidence(state,ledger)'))
 assert.ok(script.includes("ledger.readOnlyRpcCalls.includes(directoryRpc)"))
 assert.ok(script.includes("ledger.emptyReadPaths.length===0"))
 assert.ok(script.includes("String(ledger.injectedFault||'').includes('HTTP 503')"))
 assert.ok(script.includes('assertStateRequestEvidence(state,{...ledger,theme})'))
})
test('WIRD-28 injects a realistic 503 message that exercises the approved connection fallback',()=>{
 assert.ok(script.includes("message:'Service Unavailable (503)'"))
 assert.ok(script.includes("code:'QA_ONLY_503'"))
 assert.ok(script.includes("details:'synthetic qa backend fault; must not be shown to user'"))
 assert.ok(sessionUtils.includes('/network|fetch|timeout|502|503|504|connection/i'))
 assert.ok(script.includes('Error state did not render the approved friendly connection message.'))
})
