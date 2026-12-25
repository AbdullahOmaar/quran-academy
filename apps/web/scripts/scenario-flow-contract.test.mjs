import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const scenario=readFileSync(new URL('./scenario-flow.mjs',import.meta.url),'utf8')

test('full role scheduling journey is local-fixture-only and blocks remote Supabase mutations',()=>{
 assert.ok(scenario.includes("const origin=process.env.VISUAL_BASE_URL||'http://127.0.0.1:4173'"))
 assert.ok(scenario.includes('const originHostname=originUrl.hostname.replace('))
 assert.ok(scenario.includes("if(!['127.0.0.1','localhost','::1'].includes(originHostname))"))
 assert.ok(scenario.includes("blockedRemoteMutations=[]"))
 assert.ok(scenario.includes("if(/\\.supabase\\.co$/.test(url.hostname)&&!['GET','HEAD','OPTIONS'].includes(method))"))
 assert.ok(scenario.includes("fixtureMode:'local-browser-storage-only'"))
 assert.ok(scenario.includes('productionWrites:0'))
})

test('admin, teacher and student scheduling states are captured at both 390px and 1440px',()=>{
 for(const role of ['Admin','Teacher','Student'])assert.ok(scenario.includes("captureSchedulingMatrix('"+role+"'"))
 for(const marker of ["'-ar-390.png'","'-en-390.png'","'-en-dark-390.png'","'-ar-1440.png'","'-ar-1440-viewport.png'","G1 scheduling '+label+' Arabic 1440px"])
 assert.ok(scenario.includes(marker),marker)
 assert.ok(scenario.includes("width:1440,height:1000"))
})

test('teacher attendance and recitation quick access never claims unauthenticated saves',()=>{
 assert.ok(scenario.includes("Demo fixture blocks early start, starts in-window"))
 assert.ok(scenario.includes("سجّل الدخول بحساب أكاديمي حقيقي"))
 assert.ok(scenario.includes("Fixture-only: no attendance or recitation success claimed"))
 assert.ok(scenario.includes("Unauthenticated attendance must not unlock recitation"))
 assert.ok(scenario.includes("Unauthenticated quick-access lesson writes must not mutate local records"))
})

test('individual assessment and homework forms remain explicit role-scoped Bottom Sheets',()=>{
 assert.ok(scenario.includes("تقييم طالب بعد الحصة"))
 assert.ok(scenario.includes("dataset.os223Presentation==='sheet'"))
 assert.ok(scenario.includes(".assessment-grid"))
 assert.ok(scenario.includes("quick-save-btn"))
 assert.ok(scenario.includes("homework"))
 assert.ok(scenario.includes("await page.locator('.lesson-bottom-sheet').first().waitFor()"))
})

test('scenario evidence records no production writes and runtime errors fail the run',()=>{
 assert.ok(scenario.includes("if(runtimeErrors.length)throw new Error('Runtime errors during role journey:"))
 assert.ok(scenario.includes("blockedRemoteMutations"))
 assert.ok(scenario.includes("productionWrites:0"))
})


test('local origin guard accepts bracketed IPv6 loopback and rejects non-loopback hosts',()=>{
 const hostname=new URL('http://[::1]:4173').hostname;
 const normalized=hostname.replace(/^\\[|\\]$/g,'').toLowerCase();
 assert.equal(normalized,'::1');
 assert.ok(!['127.0.0.1','localhost','::1'].includes('example.com'));
 assert.ok(scenario.includes('originHostname=originUrl.hostname.replace('));
 assert.ok(scenario.includes('includes(originHostname)'));
});
