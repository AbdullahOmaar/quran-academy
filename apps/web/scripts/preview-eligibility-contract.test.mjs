import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { LOCAL_PREVIEW_BRANCH_PREFIXES } from '../../../.github/scripts/branch-prefix-policy.mjs'

const workflow = readFileSync(
  new URL('../../../.github/workflows/live-production-role-mushaf.yml', import.meta.url),
  'utf8'
)
const policyPath = fileURLToPath(new URL('../../../.github/scripts/branch-prefix-policy.mjs', import.meta.url))

function branchIsPreviewEligible(branch) {
  return spawnSync(process.execPath, [policyPath, branch], { encoding: 'utf8' }).status === 0
}

test('the workflow and production write gate consume the one canonical preview prefix source', () => {
  assert.ok(workflow.includes('BRANCH_PREFIX_POLICY_SCRIPT:'))
  assert.ok(workflow.includes('node "$BRANCH_PREFIX_POLICY_SCRIPT" "$HEAD_REF"'))
  assert.ok(workflow.includes('sparse-checkout: .github/scripts/branch-prefix-policy.mjs'))
  assert.ok(workflow.includes('persist-credentials: false'))
  assert.ok(workflow.indexOf('id: repository_guard') < workflow.indexOf('uses: actions/checkout@v4'))
  assert.equal(LOCAL_PREVIEW_BRANCH_PREFIXES.length, 10)
})

test('all explicitly approved lower-case preview namespaces are accepted', () => {
  for (const prefix of LOCAL_PREVIEW_BRANCH_PREFIXES) {
    assert.equal(branchIsPreviewEligible(prefix + 'candidate-branch'), true, prefix)
  }
})

test('similar prefixes, case variants, incomplete roots and unapproved prefixes are rejected', () => {
  for (const branch of [
    'qa-candidate', 'qafoo/candidate', 'QA/candidate', 'Qa/candidate',
    'Fix/candidate', 'FEATURE/candidate', 'test-candidate', 'docs2/candidate',
    'qa', 'fix', 'feature', 'evidence', 'release/not-approved', 'ops-write/owner-approved'
  ]) {
    assert.equal(branchIsPreviewEligible(branch), false, branch)
  }
})

test('the eligibility job rejects forks and wrong targets before credential-bearing work', () => {
  assert.match(workflow, /branches:\s*\[main\]/)
  assert.match(workflow, /if:\s*github\.event_name == 'pull_request' && github\.event\.pull_request\.base\.ref == 'main'/)
  assert.match(workflow, /HEAD_REPOSITORY/)
  assert.match(workflow, /BASE_REPOSITORY/)
  assert.match(workflow, /permissions:\s*\n\s*contents: read/)
  assert.match(workflow, /needs: preview-eligibility/)
  assert.doesNotMatch(workflow.slice(workflow.indexOf('  preview-eligibility:'), workflow.indexOf('  live-production-qa:')), /secrets\.|GH_TOKEN/)
})
