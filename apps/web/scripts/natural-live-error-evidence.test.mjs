import test from 'node:test'
import assert from 'node:assert/strict'
import { classifyNaturalBackendErrorEvidence } from '../src/lib/natural-live-error-evidence.mjs'

const rpc = '/rest/v1/rpc/halaqa_learning_progress'

test('only actual failed GET responses count as natural backend read failures', () => {
  const evidence = classifyNaturalBackendErrorEvidence([
    { method: 'GET', path: '/rest/v1/learning_plans', status: 503 },
    { method: 'GET', path: '/rest/v1/learning_assessments', status: 200 },
  ], [], new Set([rpc]))
  assert.equal(evidence.hasBackendFailure, true)
  assert.deepEqual(evidence.backendErrorResponses, [
    { method: 'GET', path: '/rest/v1/learning_plans', status: 503 },
  ])
  assert.deepEqual(evidence.transportFailures, [])
})

test('only the exact approved read-only RPC POST can count as a backend read failure', () => {
  const evidence = classifyNaturalBackendErrorEvidence([
    { method: 'POST', path: rpc, status: 400 },
    { method: 'POST', path: '/rest/v1/rpc/unapproved_action', status: 500 },
    { method: 'POST', path: '/rest/v1/learning_plans', status: 500 },
  ], [], [rpc])
  assert.equal(evidence.hasBackendFailure, true)
  assert.deepEqual(evidence.backendErrorResponses, [
    { method: 'POST', path: rpc, status: 400 },
  ])
})

test('network transport failures never masquerade as backend HTTP responses', () => {
  const evidence = classifyNaturalBackendErrorEvidence([], [
    { method: 'GET', path: '/rest/v1/learning_plans', failure: 'net::ERR_CONNECTION_RESET' },
  ], new Set([rpc]))
  assert.equal(evidence.hasBackendFailure, false)
  assert.deepEqual(evidence.backendErrorResponses, [])
  assert.deepEqual(evidence.transportFailures, [
    { method: 'GET', path: '/rest/v1/learning_plans', failure: 'net::ERR_CONNECTION_RESET' },
  ])
})

test('disallowed writes and successful responses cannot establish backend error evidence', () => {
  const evidence = classifyNaturalBackendErrorEvidence([
    { method: 'DELETE', path: '/rest/v1/learning_plans', status: 500 },
    { method: 'PATCH', path: '/rest/v1/learning_plans', status: 500 },
    { method: 'GET', path: '/rest/v1/learning_plans', status: 200 },
    { method: 'GET', path: '/rest/v1/learning_assessments', status: 'unknown' },
  ], [
    { method: 'DELETE', path: '/rest/v1/learning_plans', failure: 'blockedbyclient' },
  ], new Set([rpc]))
  assert.equal(evidence.hasBackendFailure, false)
  assert.deepEqual(evidence.backendErrorResponses, [])
  assert.equal(evidence.transportFailures.length, 1)
})
