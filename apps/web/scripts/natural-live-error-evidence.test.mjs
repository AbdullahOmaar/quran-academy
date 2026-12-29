import test from 'node:test'
import assert from 'node:assert/strict'
import { classifyNaturalBackendErrorEvidence } from '../src/lib/natural-live-error-evidence.mjs'

const rpc = '/rest/v1/rpc/halaqa_learning_progress'
const supabaseOrigin = 'https://project.supabase.co'

test('only failed GET responses from the exact trusted Supabase origin count', () => {
  const evidence = classifyNaturalBackendErrorEvidence([
    { origin: supabaseOrigin, method: 'GET', path: '/rest/v1/learning_plans', status: 503 },
    { origin: supabaseOrigin, method: 'GET', path: '/rest/v1/learning_assessments', status: 200 },
  ], [], new Set([rpc]), supabaseOrigin)
  assert.equal(evidence.hasBackendFailure, true)
  assert.deepEqual(evidence.backendErrorResponses, [
    { origin: supabaseOrigin, method: 'GET', path: '/rest/v1/learning_plans', status: 503 },
  ])
  assert.deepEqual(evidence.transportFailures, [])
})

test('a same-path response from a foreign origin is not backend evidence', () => {
  const evidence = classifyNaturalBackendErrorEvidence([
    { origin: 'https://untrusted.example', method: 'GET', path: '/rest/v1/learning_plans', status: 503 },
    { origin: supabaseOrigin, method: 'GET', path: '/rest/v1/learning_plans', status: 200 },
  ], [
    { origin: 'https://untrusted.example', method: 'GET', path: '/rest/v1/learning_plans', failure: 'net::ERR_CONNECTION_RESET' },
  ], new Set([rpc]), supabaseOrigin)
  assert.equal(evidence.hasBackendFailure, false)
  assert.deepEqual(evidence.backendErrorResponses, [])
  assert.deepEqual(evidence.transportFailures, [])
})

test('missing, malformed, non-HTTPS, and non-origin trust configuration fail closed', () => {
  const responses = [{ origin: supabaseOrigin, method: 'GET', path: '/rest/v1/learning_plans', status: 503 }]
  for (const invalidOrigin of ['', 'not a url', 'file:///tmp/project']) {
    const evidence = classifyNaturalBackendErrorEvidence(responses, [], [rpc], invalidOrigin)
    assert.equal(evidence.hasBackendFailure, false)
    assert.deepEqual(evidence.backendErrorResponses, [])
  }
  for (const insecureOrigin of ['http://project.supabase.co', 'http://127.0.0.1:54321', 'http://localhost:54321']) {
    const insecureEvidence = classifyNaturalBackendErrorEvidence([
      { origin: insecureOrigin, method: 'GET', path: '/rest/v1/learning_plans', status: 503 },
    ], [], [rpc], insecureOrigin)
    assert.equal(insecureEvidence.hasBackendFailure, false)
    assert.deepEqual(insecureEvidence.backendErrorResponses, [])
  }
  for (const nonOrigin of ['https://project.supabase.co/rest/v1', 'https://project.supabase.co?debug=1', 'https://user:pass@project.supabase.co']) {
    const nonOriginEvidence = classifyNaturalBackendErrorEvidence(responses, [], [rpc], nonOrigin)
    assert.equal(nonOriginEvidence.hasBackendFailure, false)
  }
  const missingOrigin = classifyNaturalBackendErrorEvidence([
    { method: 'GET', path: '/rest/v1/learning_plans', status: 503 },
  ], [], [rpc], supabaseOrigin)
  assert.equal(missingOrigin.hasBackendFailure, false)
})

test('only the exact approved read-only RPC POST can count as a backend read failure', () => {
  const evidence = classifyNaturalBackendErrorEvidence([
    { origin: supabaseOrigin, method: 'POST', path: rpc, status: 400 },
    { origin: supabaseOrigin, method: 'POST', path: '/rest/v1/rpc/unapproved_action', status: 500 },
    { origin: supabaseOrigin, method: 'POST', path: '/rest/v1/learning_plans', status: 500 },
  ], [], [rpc], supabaseOrigin)
  assert.equal(evidence.hasBackendFailure, true)
  assert.deepEqual(evidence.backendErrorResponses, [
    { origin: supabaseOrigin, method: 'POST', path: rpc, status: 400 },
  ])
})

test('network transport failures stay diagnostic and never masquerade as backend HTTP responses', () => {
  const evidence = classifyNaturalBackendErrorEvidence([], [
    { origin: supabaseOrigin, method: 'GET', path: '/rest/v1/learning_plans', failure: 'net::ERR_CONNECTION_RESET' },
  ], new Set([rpc]), supabaseOrigin)
  assert.equal(evidence.hasBackendFailure, false)
  assert.deepEqual(evidence.backendErrorResponses, [])
  assert.deepEqual(evidence.transportFailures, [
    { origin: supabaseOrigin, method: 'GET', path: '/rest/v1/learning_plans', failure: 'net::ERR_CONNECTION_RESET' },
  ])
})

test('disallowed writes and successful or invalid HTTP statuses cannot establish backend evidence', () => {
  const evidence = classifyNaturalBackendErrorEvidence([
    { origin: supabaseOrigin, method: 'DELETE', path: '/rest/v1/learning_plans', status: 500 },
    { origin: supabaseOrigin, method: 'PATCH', path: '/rest/v1/learning_plans', status: 500 },
    { origin: supabaseOrigin, method: 'GET', path: '/rest/v1/learning_plans', status: 200 },
    { origin: supabaseOrigin, method: 'GET', path: '/rest/v1/learning_assessments', status: 'unknown' },
    { origin: supabaseOrigin, method: 'GET', path: '/rest/v1/learning_assessments', status: 600 },
  ], [
    { origin: supabaseOrigin, method: 'DELETE', path: '/rest/v1/learning_plans', failure: 'blockedbyclient' },
  ], new Set([rpc]), supabaseOrigin)
  assert.equal(evidence.hasBackendFailure, false)
  assert.deepEqual(evidence.backendErrorResponses, [])
  assert.equal(evidence.transportFailures.length, 1)
})
