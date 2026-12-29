import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { isLocalPreviewBranch, LOCAL_PREVIEW_BRANCH_PREFIXES } from './production-write-allowlist.mjs'

const workflow = readFileSync(
  new URL('../../../.github/workflows/live-production-role-mushaf.yml', import.meta.url),
  'utf8'
)

test('workflow reads the canonical branch prefix policy from the trusted PR base', () => {
  const start = workflow.indexOf('  preview-eligibility:')
  const end = workflow.indexOf('  live-production-qa:', start)
  const preflight = workflow.slice(start, end)
  assert.ok(start >= 0 && end > start)
  assert.ok(preflight.includes('ref: ${{ github.event.pull_request.base.sha }}'))
  assert.ok(preflight.includes('path: trusted-policy'))
  assert.ok(preflight.includes('sparse-checkout: apps/web/scripts/production-write-allowlist.mjs'))
  assert.ok(preflight.includes('persist-credentials: false'))
  assert.ok(preflight.includes('LOCAL_PREVIEW_BRANCH_PREFIXES'))
  assert.ok(preflight.includes('needs: preview-eligibility') === false)
  assert.doesNotMatch(preflight, /secrets\\.|GH_TOKEN/)
})

test('all canonical preview namespaces are accepted by the shared policy', () => {
  assert.equal(LOCAL_PREVIEW_BRANCH_PREFIXES.length, 10)
  for (const prefix of LOCAL_PREVIEW_BRANCH_PREFIXES) {
    assert.equal(isLocalPreviewBranch(prefix + 'candidate-branch'), true, prefix)
  }
})

test('unapproved, similar, and incomplete namespaces are rejected by the shared policy', () => {
  for (const branch of [
    'release/not-approved', 'ops-write/owner-approved', 'qa-candidate',
    'qafoo/candidate', 'test-candidate', 'docs2/candidate', 'qa', 'fix'
  ]) assert.equal(isLocalPreviewBranch(branch), false, branch)
})

test('the eligibility job rejects forks and wrong targets before credential-bearing work', () => {
  assert.match(workflow, /branches:\\s*\\[main\\]/)
  assert.match(workflow, /if:\\s*github\\.event_name == 'pull_request' && github\\.event\\.pull_request\\.base\\.ref == 'main'/)
  assert.match(workflow, /HEAD_REPOSITORY/)
  assert.match(workflow, /BASE_REPOSITORY/)
  assert.match(workflow, /permissions:\\s*\\n\\s*contents: read/)
  assert.match(workflow, /needs: preview-eligibility/)
})
