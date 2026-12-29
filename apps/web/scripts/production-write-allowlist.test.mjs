import test from 'node:test'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { isProductionWriteAllowed, LOCAL_PREVIEW_BRANCH_PREFIXES } from './production-write-allowlist.mjs'
import { readFileSync } from 'node:fs'

const workflow = readFileSync(new URL('../../../.github/workflows/live-production-role-mushaf.yml', import.meta.url), 'utf8')

const approval = {
  eventName: 'pull_request',
  branch: 'ops-write/owner-approved-maintenance',
  allowlistedBranches: 'ops-write/owner-approved-maintenance',
  approvalReference: 'OWNER-CHANGE-123',
  optInSecret: 'true'
}

test('production write gate allows only the exact owner-allowlisted PR head', () => {
  assert.equal(isProductionWriteAllowed(approval), true)
  assert.equal(isProductionWriteAllowed({ ...approval, branch: 'ops-write/owner-approved-maintenance-extra' }), false)
  assert.equal(isProductionWriteAllowed({ ...approval, branch: 'ops-write/other-branch' }), false)
})

test('production write gate rejects every non-PR event even when the branch is allowlisted', () => {
  for (const eventName of ['push', 'workflow_run', 'schedule', 'workflow_dispatch', '', undefined]) {
    assert.equal(isProductionWriteAllowed({ ...approval, eventName }), false)
  }
})

test('production write gate fails closed when any owner-controlled approval input is missing', () => {
  for (const patch of [
    { allowlistedBranches: '' },
    { allowlistedBranches: 'ops-write/other-branch' },
    { approvalReference: '' },
    { approvalReference: '   ' },
    { optInSecret: '' },
    { optInSecret: 'false' },
    { optInSecret: 'TRUE' },
    { branch: '' },
    { branch: '   ' }
  ]) {
    assert.equal(isProductionWriteAllowed({ ...approval, ...patch }), false)
  }
})

test('production write allowlist parses comma and newline entries but never prefixes', () => {
  const allowlistedBranches = 'ops-write/first, ops-write/second\nops-write/third'
  assert.equal(isProductionWriteAllowed({ ...approval, branch: 'ops-write/second', allowlistedBranches }), true)
  assert.equal(isProductionWriteAllowed({ ...approval, branch: 'ops-write/sec', allowlistedBranches }), false)
  assert.equal(isProductionWriteAllowed({ ...approval, branch: 'ops-write/second/child', allowlistedBranches }), false)
})

test('workflow has no branch-denylist override after the positive production write allowlist decision', () => {
  assert.ok(workflow.includes('if [ "$production_write_opt_in" = "true" ]; then'))
  assert.doesNotMatch(workflow, /production_write_opt_in.*PR_HEAD_REF.*!=/)
})

test('workflow passes the actual GitHub event to the write gate without push-to-PR remapping', () => {
  assert.match(workflow, /PRODUCTION_WRITE_EVENT_NAME: \$\{\{ github\.event_name \}\}/)
  assert.match(workflow, /eventName: process\.env\.PRODUCTION_WRITE_EVENT_NAME/)
})

test('every local preview prefix is denied production writes despite exact owner approval', () => {
  for (const prefix of LOCAL_PREVIEW_BRANCH_PREFIXES) {
    const branch = prefix + 'owner-approved-preview'
    assert.equal(isProductionWriteAllowed({ ...approval, branch, allowlistedBranches: branch }), false,
      'preview branches remain read-only even with exact allowlist, approval reference and opt-in: ' + prefix)
  }
})

test('case variants of every preview namespace remain read-only despite exact owner approval', () => {
  for (const prefix of LOCAL_PREVIEW_BRANCH_PREFIXES) {
    const branch = prefix.toUpperCase() + 'owner-approved-preview'
    assert.equal(isProductionWriteAllowed({ ...approval, branch, allowlistedBranches: branch }), false,
      'case-variant preview branch must remain read-only: ' + branch)
  }
})


test('canonical shared branch policy CLI rejects an unapproved prefix', () => {
  const policyPath = fileURLToPath(new URL('../../../.github/scripts/branch-prefix-policy.mjs', import.meta.url))
  const rejected = spawnSync(process.execPath, [policyPath, 'release/not-approved'], { encoding: 'utf8' })
  assert.notEqual(rejected.status, 0)
  assert.match(rejected.stderr, /Unapproved local-preview branch namespace/)
  const accepted = spawnSync(process.execPath, [policyPath, 'audit/owner-readonly-proof'], { encoding: 'utf8' })
  assert.equal(accepted.status, 0)
})
