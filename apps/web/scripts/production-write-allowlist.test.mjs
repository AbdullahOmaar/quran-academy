import test from 'node:test'
import assert from 'node:assert/strict'
import { isProductionWriteAllowed } from './production-write-allowlist.mjs'
import { readFileSync } from 'node:fs'

const workflow = readFileSync(new URL('../../../.github/workflows/live-production-role-mushaf.yml', import.meta.url), 'utf8')

const approval = {
  eventName: 'pull_request',
  branch: 'fix/owner-approved-maintenance',
  allowlistedBranches: 'fix/owner-approved-maintenance',
  approvalReference: 'OWNER-CHANGE-123',
  optInSecret: 'true'
}

test('production write gate allows only the exact owner-allowlisted PR head', () => {
  assert.equal(isProductionWriteAllowed(approval), true)
  assert.equal(isProductionWriteAllowed({ ...approval, branch: 'fix/owner-approved-maintenance-extra' }), false)
  assert.equal(isProductionWriteAllowed({ ...approval, branch: 'fix/other-branch' }), false)
})

test('production write gate rejects every non-PR event even when the branch is allowlisted', () => {
  for (const eventName of ['push', 'workflow_run', 'schedule', 'workflow_dispatch', '', undefined]) {
    assert.equal(isProductionWriteAllowed({ ...approval, eventName }), false)
  }
})

test('production write gate fails closed when any owner-controlled approval input is missing', () => {
  for (const patch of [
    { allowlistedBranches: '' },
    { allowlistedBranches: 'fix/other-branch' },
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
  const allowlistedBranches = 'fix/first, fix/second\nfix/third'
  assert.equal(isProductionWriteAllowed({ ...approval, branch: 'fix/second', allowlistedBranches }), true)
  assert.equal(isProductionWriteAllowed({ ...approval, branch: 'fix/sec', allowlistedBranches }), false)
  assert.equal(isProductionWriteAllowed({ ...approval, branch: 'fix/second/child', allowlistedBranches }), false)
})

test('workflow has no branch-denylist override after the positive production write allowlist decision', () => {\n  assert.match(workflow, /if \\[ \\"\\$production_write_opt_in\\" = \\"true\\" \\]; then/ )\n  assert.doesNotMatch(workflow, /production_write_opt_in[^\\n]*PR_HEAD_REF[^\\n]*!=/)\n})\n\ntest('workflow passes the actual GitHub event to the write gate without push-to-PR remapping', () => {
  assert.match(workflow, /PRODUCTION_WRITE_EVENT_NAME: \$\{\{ github\.event_name \}\}/)
  assert.match(workflow, /eventName: process\.env\.PRODUCTION_WRITE_EVENT_NAME/)
})
