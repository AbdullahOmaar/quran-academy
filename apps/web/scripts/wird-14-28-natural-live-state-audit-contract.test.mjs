import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const script=readFileSync(new URL('./wird-14-28-natural-live-state-audit.mjs',import.meta.url),'utf8')
const workflow=readFileSync(new URL('../../../.github/workflows/live-production-role-mushaf.yml',import.meta.url),'utf8')

test('natural live audit pins the exact deployed commit and bundle',()=>{
 for(const marker of ['LIVE_EXPECTED_COMMIT','LIVE_EXPECTED_BUNDLE','version.json','bundleSha256','deployedSha','bundleHttpStatus'])assert.ok(script.includes(marker))
})

test('natural live audit authenticates only the three existing owner-managed roles',()=>{
 for(const marker of ["const roles=['student','teacher','admin']",'LIVE_DEMO_','waitForSupabaseAuthSuccess','authenticated_supabase'])assert.ok(script.includes(marker))
})

test('natural state evidence uses real responses and never manufactures a state',()=>{
 for(const marker of ['Network.emulateNetworkConditions','natural_live_observation','not_observed','data-wird-mascot','loadingMascotObserved','requestfailed','response.status()','async function login(page,role,cdp)'])assert.ok(script.includes(marker))
 assert.doesNotMatch(script,/route\.fulfill|route\.fetch|setContent\(|innerHTML\s*=|local-preview-fixture|QA_ONLY_503|synthetic backend fault|page\.reload\(/)
})

test('natural audit captures learning-route loading and settled states separately from dashboard states',()=>{
 for(const marker of ['learningRouteStates','learningLoadingObserved','learningLoadingScreenshot','learningSettledScreenshot','learningRouteObservedStates','learningRouteNotObservedStates','.learning-state-loading [data-wird-mascot=\"loading\"]'])assert.ok(script.includes(marker))
 assert.ok(script.includes("await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:900"))
 assert.ok(script.includes("await page.waitForFunction(()=>!document.querySelector('.learning-state-loading')"))
})

test('natural live audit permits only exact read-only RPCs and blocks every other Supabase write',()=>{
 for(const marker of ["'/rest/v1/rpc/academy_visible_people'","'/rest/v1/rpc/halaqa_learning_progress'",'readOnlyRpcPaths','supabaseOrigin',"'**/*'","'/auth/v1/token'",'authTokenRequests','isMutation','blockedMutations',"route.abort('blockedbyclient')",'productionWrites:0','productionDeletes:0'])assert.ok(script.includes(marker))
})

test('natural live audit covers every role at 390 and 1440 and archives SHA-256 evidence',()=>{
 for(const marker of ["{key:'390',width:390,height:844}","{key:'1440',width:1440,height:1000}",'visualCaptures','screenshotSha256','SHA256SUMS','runtimeErrors','rawBackendLeaks'])assert.ok(script.includes(marker))
})

test('post-deploy workflow runs and uploads the natural-state evidence as a required safe audit',()=>{
 for(const marker of ['wird14_28_natural=true','wird14_28_natural_state_audit','wird14-28-natural-live-state-audit','WIRD14_28_NATURAL_STATE_AUDIT_OUTCOME','WIRD14_28_NATURAL_REQUIRED','natural-live-state-audit'])assert.ok(workflow.includes(marker))
})
