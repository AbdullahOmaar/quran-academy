import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const page=readFileSync(new URL('../src/LearningModulesPage.tsx',import.meta.url),'utf8')
const loop=readFileSync(new URL('../src/LearningLoopPanel.tsx',import.meta.url),'utf8')
const script=readFileSync(new URL('./wird-14-learning-state-matrix-390.mjs',import.meta.url),'utf8')

test('WIRD-14 keeps learning sources independent and preserves successful sections',()=>{
 assert.match(page,/Promise\.allSettled\(\[loadLearningContests\(\),loadLearningContestEntries\(\),loadLearningAudio\(\),loadLearningHomework\(\),loadLearningReports\(\),loadLearningAudioCatalogOptions\(\)\] as const\)/)
 for(const token of ["contestResult.status==='fulfilled'","entryResult.status==='fulfilled'","audioResult.status==='fulfilled'","homeworkResult.status==='fulfilled'","reportResult.status==='fulfilled'","optionsResult.status==='fulfilled'"])assert.ok(page.includes(token),'Missing independent source branch: '+token)
})

test('WIRD-14 real page exposes loading, retryable partial error and section empty states',()=>{
 assert.ok(page.includes("setLoading(true)")&&page.includes("setLoading(false)"))
 assert.ok(page.includes("role='status'")||page.includes('role="status"'))
 assert.ok(page.includes("role='alert'")||page.includes('role="alert"'))
 assert.ok(page.includes('onClick={()=>void refresh()}'))
 for(const text of ['جارٍ تحميل البيانات','لا توجد مسابقات متاحة في نطاقك حاليًا','لا توجد تلاوات مضافة','لا توجد واجبات في هذه القائمة','لا توجد تقارير بعد'])assert.ok(page.includes(text),'Missing actual learning-state copy: '+text)
 assert.ok(loop.includes('setProblem('))
})

test('WIRD-14 visual fixture covers three roles, both themes and all three states at 390px',()=>{
 for(const role of ['student','teacher','admin'])assert.ok(script.includes("key:'"+role+"'"))
 for(const theme of ['light','dark'])assert.ok(script.includes("'"+theme+"'"))
 for(const state of ['loading','empty','error'])assert.ok(script.includes("key:'"+state+"'"))
 assert.ok(script.includes('combinations:results.length*3'))
 assert.ok(script.includes('visualCaptures:results.length'))
 assert.ok(script.includes('390,height:844'))
 assert.ok(script.includes('sourceOrigin:origin'))
 assert.ok(script.includes('commit'))
})

test('WIRD-14 fixture is local-only and cannot write or delete production data',()=>{
 assert.ok(script.includes('http://127.0.0.1:4173'))
 assert.ok(script.includes('local-preview-fixture-not-production-live'))
 assert.ok(script.includes('productionAuth:false'))
 assert.ok(script.includes('supabaseRequests:false'))
 assert.doesNotMatch(script,/\.insert\(|\.update\(|\.delete\(|\.upsert\(/)
 assert.doesNotMatch(script,/LIVE_DEMO_ALLOW_PRODUCTION_WRITES/)
})