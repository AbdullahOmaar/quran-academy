import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'

const workflow = readFileSync(
  new URL('../../../.github/workflows/live-production-role-mushaf.yml', import.meta.url),
  'utf8'
)

const caseBlock = workflow.match(/case "\$HEAD_REF" in([\s\S]*?)\n\s*esac/)
assert.ok(caseBlock, 'the production workflow must retain an explicit fail-closed preview namespace case statement')

function branchIsPreviewEligible(branch) {
  const script = [
    'set -euo pipefail',
    'HEAD_REF="$1"',
    'case "$HEAD_REF" in' + caseBlock[1] + '\n esac'
  ].join('\n')
  const result = spawnSync('bash', ['-c', script, 'preview-policy-test', branch], { encoding: 'utf8' })
  return result.status === 0
}

test('all explicitly approved lower-case preview namespaces are accepted', () => {
  for (const prefix of ['qa/', 'fix/', 'feat/', 'feature/', 'test/', 'evidence/', 'review/', 'docs/', 'chore/']) {
    assert.equal(branchIsPreviewEligible(prefix + 'candidate-branch'), true, prefix)
  }
})

test('similar prefixes, case variants, and incomplete namespace roots are rejected', () => {
  for (const branch of [
    'qa-candidate', 'qafoo/candidate', 'QA/candidate', 'Qa/candidate',
    'Fix/candidate', 'FEATURE/candidate', 'test-candidate', 'docs2/candidate',
    'qa', 'fix', 'feature', 'evidence'
  ]) {
    assert.equal(branchIsPreviewEligible(branch), false, branch)
  }
})

test('the eligibility job rejects forks, wrong bases, and wrong events before credential-bearing work', () => {
  assert.match(workflow, /branches:\s*\[main\]/)
  assert.match(workflow, /if:\s*github\.event_name == 'pull_request' && github\.event\.pull_request\.base\.ref == 'main'/)
  assert.match(workflow, /\[\s*['\"]\$HEAD_REPOSITORY['\"]\s*!=\s*['\"]\$BASE_REPOSITORY['\"]\s*\]/)
  assert.match(workflow, /\[ "\$EVENT_NAME" != "pull_request" \] \|\| \[ "\$BASE_REF" != "main" \]/)
  assert.match(workflow, /permissions:\s*\{\}/)
  assert.match(workflow, /needs: preview-eligibility/)
})
