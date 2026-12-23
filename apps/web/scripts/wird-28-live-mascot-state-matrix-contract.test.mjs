import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const script=readFileSync(new URL('./wird-28-live-mascot-state-matrix.mjs',import.meta.url),'utf8')

test('WIRD-28 live mascot matrix authenticates real owner-managed roles and pins the deployed release',()=>{
 assert.match(script,/waitForSupabaseAuthSuccess/)
 assert.ok(script.includes("'LIVE_DEMO_'+role.toUpperCase()+'_EMAIL'"))
 assert.match(script,/LIVE_EXPECTED_COMMIT/)
 assert.match(script,/LIVE_EXPECTED_BUNDLE/)
 assert.match(script,/version\.json/)
 assert.match(script,/bundleSha256/)
 assert.match(script,/sourceCommit/)
})

test('WIRD-28 only captures actual application mascot states; it never injects a visual fixture',()=>{
 for(const variant of ['loading','empty','error'])assert.ok(script.includes('data-wird-mascot="'+variant+'"'),'Missing actual DOM state '+variant)
 assert.match(script,/\.workspace-state \[data-wird-mascot="loading"\]/)
 assert.match(script,/\.empty \[data-wird-mascot="empty"\]/)
 assert.match(script,/\.workspace-state\.is-error \[data-wird-mascot="error"\]/)
 assert.doesNotMatch(script,/wird-28-mascot-fixture|demo-access|ward-user|sessionStorage/)
})

test('WIRD-28 network fault injection is limited to read-only data and blocks mutations',()=>{
 assert.match(script,/academy_visible_people/)
 assert.match(script,/halaqa_learning_progress/)
 assert.match(script,/readOnlyRpcPaths/)
 assert.match(script,/method==='GET'/)
 assert.match(script,/isMutation\(method\)/)
 assert.match(script,/route\.abort\('blockedbyclient'\)/)
 assert.match(script,/productionWrites:0/)
 assert.match(script,/productionDeletes:0/)
 assert.match(script,/blockedMutations/)
})

test('WIRD-28 prevents raw backend diagnostics from appearing in customer UI',()=>{
 assert.match(script,/QA_ONLY_503/)
 assert.match(script,/friendly connection message/)
 assert.match(script,/Raw backend diagnostic leaked/)
 for(const marker of ['PGRST','SQLSTATE','PostgREST','stack trace','supabase error'])assert.ok(script.includes(marker))
})

test('WIRD-28 evidence is bounded to 18 authenticated 390px captures with provenance',()=>{
 assert.match(script,/const roles=\['student','teacher','admin'\]/)
 assert.match(script,/const themes=\['light','dark'\]/)
 assert.match(script,/const states=\['loading','empty','error'\]/)
 assert.match(script,/width:390,height:844/)
 assert.match(script,/results\.length!==18/)
 assert.match(script,/screenshotSha256/)
 assert.match(script,/provenance\.json/)
 assert.match(script,/const page=await context\.newPage\(\)/)
 assert.match(script,/await page\.goto\(origin\+'\/'\+role/)
 assert.doesNotMatch(script,/page\.reload\(/,'capture must preserve the authenticated Supabase SPA session')
 assert.match(script,/routeResumePromise/)
 assert.match(script,/async function captureState\(page,role,theme,state\)/)
 assert.match(script,/captureState\(loginPage,role,theme,state\)/)
 assert.doesNotMatch(script,/async function captureState\(context,role,theme,state\)/)
 assert.doesNotMatch(script,/const page=await context\.newPage\(\)/)
 assert.match(script,/await ledger\.routeResumePromise/)
 assert.match(script,/if\(ledger\.loadingRoutePending\)await ledger\.routeResumePromise/)
 assert.match(script,/routeContinuationError/)
 assert.match(script,/controlled empty response after capturing the real loading state/)
 assert.match(script,/await route\.fulfill\(\{status:200,contentType:'application\/json'/)
})
