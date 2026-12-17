import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { assertPostponementRole, assertStudentOwnsPlannedSession, postponementFlightKey } from '../src/lib/postponement-guards.mjs'

test('student role is required for requests and admin role for decisions', () => {
  assert.doesNotThrow(() => assertPostponementRole({ role: 'student', is_active: true }, 'student'))
  assert.throws(() => assertPostponementRole({ role: 'teacher', is_active: true }, 'student'))
  assert.throws(() => assertPostponementRole({ role: 'admin', is_active: true }, 'student'))
  assert.throws(() => assertPostponementRole({ role: 'student', is_active: false }, 'student'))
  assert.doesNotThrow(() => assertPostponementRole({ role: 'admin', is_active: true }, 'admin'))
  assert.doesNotThrow(() => assertPostponementRole({ role: 'owner', is_active: true }, 'admin'))
  assert.throws(() => assertPostponementRole({ role: 'student', is_active: true }, 'admin'))
})

test('student may request only their own planned session', () => {
  assert.doesNotThrow(() => assertStudentOwnsPlannedSession({ student_id: 's1', status: 'planned' }, 's1'))
  assert.throws(() => assertStudentOwnsPlannedSession({ student_id: 's2', status: 'planned' }, 's1'))
  assert.throws(() => assertStudentOwnsPlannedSession({ student_id: 's1', status: 'completed' }, 's1'))
})

test('in-flight key scopes concurrent retries to one academy/user/session', () => {
  assert.equal(postponementFlightKey('a','u','s'), postponementFlightKey('a','u','s'))
  assert.notEqual(postponementFlightKey('a','u1','s'), postponementFlightKey('a','u2','s'))
  assert.notEqual(postponementFlightKey('a','u','s1'), postponementFlightKey('a','u','s2'))
})

test('client uses persistent request key and both server-side atomic RPCs', () => {
  const service = readFileSync(new URL('../src/lib/sync-postponements.ts', import.meta.url), 'utf8')
  assert.match(service, /wird-postponement-idempotency-v1/)
  assert.match(service, /localStorage\.setItem\(storageKey,JSON\.stringify\(\{key,payload\}\)\)/)
  assert.match(service, /rpc\('create_postponement_request'/)
  assert.match(service, /rpc\('decide_postponement_request'/)
  assert.doesNotMatch(service, /\.from\('postponement_requests'\)\.insert/)
  assert.doesNotMatch(service, /\.from\('postponement_requests'\)\.update/)
})
