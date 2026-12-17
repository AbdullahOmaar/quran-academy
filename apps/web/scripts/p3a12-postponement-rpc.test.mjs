import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const migration = readFileSync(new URL('../../../supabase/migrations/20261217190000_p3a12_atomic_postponements.sql', import.meta.url), 'utf8')
const bootstrap = readFileSync(new URL('../../../supabase/schema.sql', import.meta.url), 'utf8')
const service = readFileSync(new URL('../src/lib/sync-postponements.ts', import.meta.url), 'utf8')

test('migration and clean bootstrap schema both include the atomic request and decision RPCs', () => {
  for (const source of [migration, bootstrap]) {
    assert.match(source, /create or replace function quran_academy\.create_postponement_request/)
    assert.match(source, /create or replace function quran_academy\.decide_postponement_request/)
    assert.match(source, /postponement_request_client_key_unique/)
    assert.match(source, /pg_advisory_xact_lock/)
    assert.match(source, /for update/)
    assert.match(source, /private\.is_academy_admin/)
  }
})

test('client retains the same idempotency key across a lost response/reload and calls only RPC writes', () => {
  assert.match(service, /wird-postponement-idempotency-v1/)
  assert.match(service, /localStorage\.getItem\(storageKey\)/)
  assert.match(service, /localStorage\.setItem\(storageKey,JSON\.stringify\(\{key,payload\}\)\)/)
  assert.match(service, /rpc\('create_postponement_request'/)
  assert.match(service, /rpc\('decide_postponement_request'/)
  assert.doesNotMatch(service, /\.from\('postponement_requests'\)\.insert/)
  assert.doesNotMatch(service, /\.from\('postponement_requests'\)\.update/)
})

test('admin queue is refreshed from persisted state after the decision RPC returns', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
  assert.match(app, /await decideAcademyPostponementRequest/)
  assert.match(app, /await refreshPostponements\(\)/)
})
