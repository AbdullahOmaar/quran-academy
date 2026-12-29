import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const script=readFileSync(new URL('./wird-14-28-natural-live-state-audit.mjs',import.meta.url),'utf8')
const workflow=readFileSync(new URL('../../../.github/workflows/live-production-role-mushaf.yml',import.meta.url),'utf8')
const evidenceHelper=readFileSync(new URL('../src/lib/natural-live-error-evidence.mjs',import.meta.url),'utf8')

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


test('post-414 natural audit is required on the PR baseline and exact post-deploy merge SHA',()=>{
 const branch='qa/wird-14-17-18-28-post414-readonly-audit-2026-12-27'
 const lines=workflow.split(String.fromCharCode(10))
 const qaJobStart=workflow.indexOf('live-production-qa:');
 const qaJobEnd=workflow.indexOf('\n    runs-on:',qaJobStart);
 const qaJobHeader=workflow.slice(qaJobStart,qaJobEnd)
 const writeGuard=lines.find(line=>line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'))
 const prClassifier=lines.find(line=>line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'))
 const mergedResolver=lines.find(line=>line.includes('merged_uiux_review_pr='))
 const naturalSelectors=lines.filter(line=>line.includes('wird14_28_natural=true'))
 assert.ok(qaJobHeader.includes("if: github.event_name == 'pull_request' && github.event.pull_request.base.ref == 'main'")&&!qaJobHeader.includes('head.ref =='))
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES') && workflow.includes('isProductionWriteAllowed'),'production writes use the centralized exact-match allowlist')
 assert.ok(prClassifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'))
 assert.ok(mergedResolver?.includes('.head.ref == "'+branch+'"'))
 assert.ok(naturalSelectors.some(line=>line.includes('[ "$PR_HEAD_REF" = "'+branch+'" ]')))
 assert.ok(naturalSelectors.some(line=>line.includes('[ "$merged_pr_head_ref" = "'+branch+'" ]')))
 assert.ok(workflow.includes('WIRD14_28_NATURAL_REQUIRED'))
 assert.ok(workflow.includes('naturalAuditValid'))
 assert.ok(workflow.includes('scheduleReadinessValid'))
 assert.match(script,/classification:'natural_live_observation_no_response_interception'/)
 assert.match(script,/productionWrites:0/)
 assert.match(script,/productionDeletes:0/)
})


test('post-418 natural audit is read-only on the PR baseline and exact post-deploy merge SHA',()=>{
 const branch='qa/wird-14-28-natural-post418-live-audit-2026-12-27'
 const lines=workflow.split(String.fromCharCode(10))
 const qaJobStart=workflow.indexOf('live-production-qa:');
 const qaJobEnd=workflow.indexOf('\n    runs-on:',qaJobStart);
 const qaJobHeader=workflow.slice(qaJobStart,qaJobEnd)
 const writeGuard=lines.find(line=>line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'))
 const prClassifier=lines.find(line=>line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'))
 const mergedResolver=lines.find(line=>line.includes('merged_uiux_review_pr='))
 const prNatural=lines.find(line=>line.includes('[ "$PR_HEAD_REF" = "'+branch+'" ]')&&line.includes('wird14_28_natural=true'))
 const postNaturalIndex=lines.findIndex(line=>line.trim()==='if [ "$merged_pr_head_ref" = "qa/wird-14-28-natural-post418-live-audit-2026-12-27" ]; then wird14_28_natural=true; fi')
 const groupedCaseIndex=lines.findIndex(line=>line.includes('case "$merged_pr_head_ref" in'))
 const postNatural=postNaturalIndex>groupedCaseIndex
 const requiredGate=lines.find(line=>line.includes('if [ "$merged_pr_head_ref" = "'+branch+'" ] && [ "$wird14_28_natural" != "true" ]')&&line.includes('Natural WIRD-14/WIRD-28 post-deploy audit was not enabled for the post-#418 batch'))
 assert.ok(qaJobHeader.includes("if: github.event_name == 'pull_request' && github.event.pull_request.base.ref == 'main'")&&!qaJobHeader.includes('head.ref =='),'all main-targeting PRs trigger the existing live workflow')
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES') && workflow.includes('isProductionWriteAllowed'),'production writes use the centralized exact-match allowlist')
 assert.ok(prClassifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'),'every eligible same-repository preview must use the shared scoped read-only classifier')
 assert.ok(mergedResolver?.includes('.head.ref == "'+branch+'"'),'exact merged PR must resolve from its merge SHA')
 assert.ok(prNatural,'PR natural-state audit must be selected for this exact branch')
 assert.ok(postNatural,'post-deploy natural-state audit must be a standalone selector outside the unrelated grouped case')
 assert.ok(requiredGate,'post-deploy must fail closed if the natural audit is not enabled')
 assert.ok(workflow.includes('WIRD14_28_NATURAL_REQUIRED'))
 assert.ok(workflow.includes('naturalAuditValid'))
 assert.match(script,/classification:'natural_live_observation_no_response_interception'/)
 assert.match(script,/productionWrites:0/)
 assert.match(script,/productionDeletes:0/)
})


test('controlled WIRD-28 faults never masquerade as natural WIRD-14/28 evidence',()=>{
 const mascotMatrix=readFileSync(new URL('./wird-28-live-mascot-state-matrix.mjs',import.meta.url),'utf8')
 const map=readFileSync(new URL('../../../docs/evidence/wird-29-item-evidence-closeout-2026-12-23.md',import.meta.url),'utf8')
 assert.match(mascotMatrix,/classification:'live-production-code-with-client-side-read-only-fault-injection; not natural backend data and not owner approval'/)
 assert.match(mascotMatrix,/ledger\.injectedFault='controlled HTTP 503 for read-only academy_visible_people RPC'/)
 assert.match(mascotMatrix,/synthetic qa backend fault; must not be shown to user/)
 assert.match(mascotMatrix,/productionWrites:0,productionDeletes:0/)
 assert.match(script,/classification:'natural_live_observation_no_response_interception'/)
 assert.doesNotMatch(script,/route\.fulfill|route\.fetch|QA_ONLY_503|synthetic qa backend fault/)
 assert.match(map,/20 مثبتة/)
 assert.match(map,/7 جزئية/)
 assert.match(map,/2 محجوبة/)
 assert.match(map,/#14 remains PARTIAL|#14.*PARTIAL|14.*جزئي/i)
 assert.match(map,/#28 remains PARTIAL|#28.*PARTIAL|28.*جزئي/i)
})


test('natural WIRD-14/28 observation is not interchangeable with controlled WIRD-28 injection',()=>{
 const mascotMatrix=readFileSync(new URL('./wird-28-live-mascot-state-matrix.mjs',import.meta.url),'utf8')
 assert.match(script,/classification:'natural_live_observation_no_response_interception'/)
 assert.doesNotMatch(script,/route\.fulfill|route\.fetch|QA_ONLY_503|synthetic qa backend fault/)
 assert.match(mascotMatrix,/classification:'live-production-code-with-client-side-read-only-fault-injection; not natural backend data and not owner approval'/)
 assert.match(mascotMatrix,/ledger\.injectedFault='controlled HTTP 503 for read-only academy_visible_people RPC'/)
 assert.match(mascotMatrix,/QA_ONLY_503/)
 assert.match(mascotMatrix,/productionWrites:0,productionDeletes:0/)
 const naturalStep=workflow.split('      - name: Capture natural authenticated WIRD-14/WIRD-28 states on the pinned live release')[1]?.split('      - name:')[0]||''
 assert.ok(naturalStep.includes("steps.batch_mode.outputs.live_auth_approved == 'true'"))
 assert.ok(naturalStep.includes("steps.batch_mode.outputs.workflow_only_batch != 'true'"))
})


test('natural backend HTTP failures and transport failures remain separate evidence classes',()=>{
 for(const marker of ['classifyNaturalBackendErrorEvidence','naturalErrorEvidence.hasBackendFailure','naturalBackendErrorResponses:naturalErrorEvidence.backendErrorResponses','naturalTransportFailures:naturalErrorEvidence.transportFailures',"origin:url?.origin||''",'origin:url.origin','readOnlyRpcPaths,supabaseOrigin','requestUrl(request)'])assert.ok(script.includes(marker))
 assert.doesNotMatch(script,/responses\.some\(item=>item\.status>=400\)\|\|requestFailures\.some\(item=>item\.path\.startsWith\('\/rest\/v1\/'\)\)/)
 for(const marker of ['method === \'GET\'','method === \'HEAD\'','method === \'POST\' && approvedRpcPaths.has','transportFailures','trustedOrigin','isTrustedRestPath'])assert.ok(evidenceHelper.includes(marker))
})


test('the provenance audit branch is explicitly excluded from every production-write opt-in path',()=>{
 const branch='fix/wird-14-28-natural-error-provenance-2026-12-28'
 const writeGateLine=workflow.split(String.fromCharCode(10)).find(line=>line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'))||''
 assert.ok(writeGateLine.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'production-write access is fail-closed behind the centralized exact allowlist')
 assert.ok(!writeGateLine.includes(branch),'this audit branch is not implicitly granted write approval')
})


test('natural WIRD-14 audit fails closed before output creation or browser launch without existing owner-managed identities',()=>{
 const credentialGuard=script.indexOf("if(missing.length)throw new Error('Natural live-state audit requires existing owner-managed role credentials:")
 const outputCreation=script.indexOf('await fs.mkdir(output')
 const browserLaunch=script.indexOf('await chromium.launch')
 assert.ok(credentialGuard>=0,'missing owner-managed identities must produce an explicit fail-closed guard')
 assert.ok(outputCreation>credentialGuard,'credential preflight must run before creating an evidence output directory')
 assert.ok(browserLaunch>credentialGuard,'credential preflight must run before launching Chromium')
 for(const role of ['student','teacher','admin']) assert.ok(script.includes("key:'"+role+"'"),'missing existing '+role+' role')
 assert.ok(script.includes("process.env['LIVE_DEMO_'+role.toUpperCase()+'_EMAIL']"),'existing role email is read through the role-scoped environment key')
 assert.ok(script.includes("process.env['LIVE_DEMO_'+role.toUpperCase()+'_PASSWORD']"),'existing role password is read through the role-scoped environment key')
 assert.match(script,/const missing=roles\.flatMap\(/)
 assert.match(script,/authenticated_supabase/)
 assert.match(script,/productionWrites:0/)
 assert.match(script,/productionDeletes:0/)
})
