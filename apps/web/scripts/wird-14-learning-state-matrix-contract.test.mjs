import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const page=readFileSync(new URL('../src/LearningModulesPage.tsx',import.meta.url),'utf8')
const loop=readFileSync(new URL('../src/LearningLoopPanel.tsx',import.meta.url),'utf8')
const script=readFileSync(new URL('./wird-14-learning-state-matrix-390.mjs',import.meta.url),'utf8')
const tsWorkflow=readFileSync(new URL('../../../.github/workflows/typescript-build.yml',import.meta.url),'utf8')
const liveQaWorkflow=readFileSync(new URL('../../../.github/workflows/live-production-role-mushaf.yml',import.meta.url),'utf8')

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

test('WIRD-14 matrix covers roles × locale × theme × 390/1440 and all three states',()=>{
 for(const role of ['student','teacher','admin'])assert.ok(script.includes("key:'"+role+"'"))
 for(const locale of ['ar','en'])assert.ok(script.includes("'"+locale+"'"))
 for(const theme of ['light','dark'])assert.ok(script.includes("'"+theme+"'"))
 for(const state of ['loading','empty','error'])assert.ok(script.includes("key:'"+state+"'"))
 assert.ok(script.includes("width:390,height:844"))
 assert.ok(script.includes("width:1440,height:900"))
 assert.ok(script.includes('matrixVersion:2'))
 assert.ok(script.includes('combinations:results.length*3'))
 assert.ok(script.includes('sourceOrigin:origin'))
 assert.ok(script.includes('local-preview-fixture'))
})

test('WIRD-14 fixture is local-only and cannot write or delete production data',()=>{
 assert.ok(script.includes('http://127.0.0.1:4173'))
 assert.ok(script.includes('local-preview-fixture-not-production-live'))
 assert.ok(script.includes('productionAuth:false'))
 assert.ok(script.includes('productionWrites:0'))
 assert.ok(script.includes('productionDeletes:0'))
 assert.doesNotMatch(script,/\.insert\(|\.update\(|\.delete\(|\.upsert\(/)
 assert.doesNotMatch(script,/LIVE_DEMO_ALLOW_PRODUCTION_WRITES/)
})

test('WIRD-14 archival is isolated and the active branch, not WIRD-17, is live-QA allowlisted',()=>{
 const buildJob=tsWorkflow.split('  archive-wird14-evidence:')[0]
 const archiveJob=tsWorkflow.split('  archive-wird14-evidence:')[1]||''
 assert.ok(archiveJob.length>0,'Missing isolated WIRD-14 archive job')
 assert.doesNotMatch(buildJob,/contents:\s+write/)
 assert.doesNotMatch(buildJob,/github\.head_ref/)
 assert.doesNotMatch(buildJob,/git push origin/)
 assert.doesNotMatch(tsWorkflow,/^\s+branches:/m)
 assert.match(archiveJob,/needs: build/)
 assert.match(archiveJob,/github\.head_ref == 'evidence\/wird-14-matrix-and-ci-archive-hardening-2026-12-23'/)
 assert.match(archiveJob,/github\.event\.pull_request\.head\.repo\.full_name == github\.repository/)
 assert.match(archiveJob,/contents:\s+write/)
 assert.match(archiveJob,/git push origin/)
 assert.ok(liveQaWorkflow.includes('evidence/wird-14-matrix-and-ci-archive-hardening-2026-12-23'))
 assert.ok(!liveQaWorkflow.includes('evidence/wird-17-teacher-waiting-dark-2026-12-23'))
})
