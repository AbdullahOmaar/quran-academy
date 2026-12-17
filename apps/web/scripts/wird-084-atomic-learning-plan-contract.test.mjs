import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const panel = readFileSync('src/LearningLoopPanel.tsx', 'utf8')
const sync = readFileSync('src/lib/sync.tsx', 'utf8')
const migration = readFileSync('../../supabase/migrations/20261217100000_wird_084_atomic_learning_plan_creation.sql', 'utf8')
const sqlTest = readFileSync('../../supabase/tests/wird_084_atomic_learning_plan_creation.sql', 'utf8')

test('learning plan creation is one atomic RPC, not a parent plus seven client writes', () => {
  const createPlan = panel.slice(panel.indexOf('async function createPlan('), panel.indexOf('async function saveDay(', panel.indexOf('async function createPlan(')))
  assert.ok(createPlan.includes('createStudentLearningPlan({id:requestId'), 'the form passes a stable retry UUID')
  assert.doesNotMatch(createPlan, /for\s*\(let day\s*=\s*0/, 'the client must not issue seven separate day writes')
  assert.ok(createPlan.includes('setPendingPlanId(requestId)'), 'a failed request retains the same ID for a retry')
  assert.ok(createPlan.includes('pendingPlanKey===requestKey'), 'changing plan inputs starts a new idempotency request')
  assert.ok(createPlan.includes('const saved=await run('), 'save confirmation includes the post-write refresh')
  assert.ok(createPlan.includes("if(saved){setPendingPlanId('');setPendingPlanKey('')}") , 'a failed post-write refresh retains the same retry ID')
  assert.ok(sync.includes("client.rpc('create_student_learning_plan_with_days'"), 'the sync layer uses the single transactional RPC')
  assert.ok(!sync.includes("client.from('student_learning_plans').insert"), 'the sync layer no longer inserts the plan separately')
})

test('database RPC creates seven initial days with RLS and idempotent identity', () => {
  assert.ok(migration.includes('security invoker'), 'RPC must not bypass existing RLS')
  assert.ok(migration.includes('auth.uid()'), 'actor identity comes from the authenticated JWT')
  assert.ok(migration.includes('generate_series(0,6)'), 'all seven initial days are inserted in one statement')
  assert.ok(migration.includes('on conflict (id) do nothing'), 'client UUID is the stable retry key')
  assert.ok(migration.includes('on conflict (academy_id,plan_id,plan_date) do nothing'), 'day retries do not duplicate rows')
  assert.ok(migration.includes('v_existing.created_by is distinct from v_actor'), 'a request ID cannot be reused by another actor')
  assert.ok(migration.includes('grant execute on function quran_academy.create_student_learning_plan_with_days'), 'authenticated users can call the RPC')
  assert.ok(migration.includes('from public, anon'), 'public and anonymous execution is revoked')
  assert.ok(sqlTest.includes('WIRD-084 injected day-three failure'), 'SQL integration test injects a mid-batch failure')
  assert.ok(sqlTest.includes('Failed seven-day creation left a parent plan or partial days behind'), 'SQL integration test proves rollback')
  assert.ok(sqlTest.includes('Expected exactly seven plan days after retry'), 'SQL integration test proves retry does not duplicate days')
  assert.ok(sqlTest.includes('Unassigned teacher must not create a student learning plan'), 'SQL integration test proves assignment RLS remains active')
})
