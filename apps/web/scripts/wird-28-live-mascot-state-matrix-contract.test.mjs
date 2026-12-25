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


test('WIRD-28 empty-state fixture never stubs authenticated identity reads',()=>{
 for(const table of ['profiles','academy_memberships','students','teachers'])assert.ok(script.includes("'"+table+"'"))
 assert.ok(script.includes("const table=pathname.slice('/rest/v1/'.length).split('/')[0]"))
 assert.ok(script.includes("state==='empty'&&emptyWorkspaceReadTables.has(table)"))
 assert.doesNotMatch(script,/if\(state==='empty'\)\{\s*ledger\.emptyReadPaths\.push\(pathname\)/)
 assert.ok(script.includes("await route.continue()"))
})
test('WIRD-28 keeps Supabase auth lifecycle and all other non-allowlisted mutations blocked',()=>{
 assert.ok(script.includes("pathname==='/auth/v1/token'&&method==='POST'"))
 assert.ok(script.includes("if(isMutation(method))"))
 assert.ok(script.includes("ledger.blockedMutations.push(blocked)"))
 assert.ok(script.includes("await route.abort('blockedbyclient')"))
 assert.doesNotMatch(script,/auth\/v1\/logout.*route\.continue/)
})

test('WIRD-28 prevents raw backend diagnostics from appearing in customer UI',()=>{
 for(const marker of ['QA_ONLY_503','friendly connection message','Raw backend diagnostic leaked','PGRST','SQLSTATE','PostgREST','stack trace','supabase error'])assert.ok(script.includes(marker))
})

test('WIRD-28 captures 48 authenticated role-hero and state combinations with provenance',()=>{
 for(const marker of ["const roles=['student','teacher','admin']","const themes=['light','dark']","const states=['loading','empty','error']","const viewports=[{key:'390',width:390,height:844},{key:'1440',width:1440,height:900}]",'results.length!==48',"states:['role-hero',...states]",'captureRoleHero(page,role,theme,viewport)','details.layerCount!==8||details.animatedLayers!==7','asset.layerCount!==8||asset.animatedLayers!==7',"movedParts.includes('cover')","animationName==='wird-mascot-blink'",'blinkScale>.5','viewport.width','viewport.height','viewport.key','screenshotSha256','provenance.json','SHA256SUMS'])assert.ok(script.includes(marker))
 assert.ok(script.includes('function createLedger(role,state,theme)'))
 assert.ok(script.includes('async function captureState(page,role,state,theme,viewport,ledger)'))
 assert.ok(script.includes("await context.addInitScript(value=>localStorage.setItem('ward-theme-v1',value),theme)"))
 assert.ok(script.includes('await page.route(\'**/*\',routeHandler(page,state,ledger))'))
 assert.ok(script.includes('await login(page,role)'))
 assert.ok(script.includes("if(state==='empty'){\n   await waitForReady(page)\n   const emptyRoute="))
 assert.ok(script.includes('await ledger.observedPromise'))
 assert.ok(script.includes('await ledger.routeResumePromise'))
 assert.ok(script.includes("role==='student'?'/student?tab=classes':role==='teacher'?'/teacher?tab=postponements':'/admin?tab=groups'"))
 assert.ok(script.includes('assertStateRequestEvidence(state,{...ledger,theme})'))
 assert.doesNotMatch(script,/page\.reload\(/)
 assert.doesNotMatch(script,/demo-access|ward-user|sessionStorage/)
})


test('WIRD-28 state evidence comes from the first authenticated load in a fresh isolated context',()=>{
 assert.ok(script.includes('function createLedger(role,state,theme)'))
 assert.ok(script.includes("await context.addInitScript(value=>localStorage.setItem('ward-theme-v1',value),theme)"))
 assert.ok(script.includes('await page.route(\'**/*\',routeHandler(page,state,ledger))'))
 assert.ok(script.includes('await login(page,role)'))
 assert.ok(script.includes("ledger.readOnlyRpcCalls.includes(directoryRpc)"))
 assert.ok(script.includes("state==='empty'&&!ledger.readOnlyRpcCalls.includes(directoryRpc)"))
 assert.ok(script.includes("String(ledger.injectedFault||'').includes('HTTP 503')"))
 assert.ok(script.includes('assertStateRequestEvidence(state,{...ledger,theme})'))
 assert.ok(script.includes("results.map(result=>result.screenshotSha256+'  '+result.screenshot)"))
})
test('WIRD-28 injects a realistic 503 message that exercises the approved connection fallback',()=>{
 assert.ok(script.includes("message:'Service Unavailable (503)'"))
 assert.ok(script.includes("code:'QA_ONLY_503'"))
 assert.ok(script.includes("details:'synthetic qa backend fault; must not be shown to user'"))
 assert.ok(sessionUtils.includes('/network|fetch|timeout|502|503|504|connection/i'))
 assert.ok(script.includes('Error state did not render the approved friendly connection message.'))
})
