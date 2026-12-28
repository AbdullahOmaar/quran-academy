import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { classifyWorkflowOnlyPr, WORKFLOW_ONLY_MARKER } from './workflow-only-pr-classifier.mjs'
import { isProductionWriteAllowed } from './production-write-allowlist.mjs'

const workflow = readFileSync(new URL('../../../.github/workflows/live-production-role-mushaf.yml', import.meta.url), 'utf8')

test('workflow-only classification is owner-marked, positive, and path constrained', () => {
  const accepted = {
    eventName: 'pull_request',
    authorLogin: 'AbdullahOmaar',
    repositoryOwner: 'AbdullahOmaar',
    authorAssociation: 'OWNER',
    body: ['Scope', WORKFLOW_ONLY_MARKER].join(String.fromCharCode(10)),
    changedFiles: [
      '.github/workflows/live-production-role-mushaf.yml',
      'apps/web/scripts/live-production-role-mushaf-workflow.test.mjs',
      'docs/evidence/live-qa-classifier-audit-post455-2026-12-28.md'
    ]
  }
  assert.equal(classifyWorkflowOnlyPr(accepted).eligible, true)
  assert.equal(WORKFLOW_ONLY_MARKER, '<!-- WIRD-WORKFLOW-ONLY: v1 -->')

  const denied = [
    [{ body: 'marker omitted' }, 'missing marker'],
    [{ authorLogin: 'contributor' }, 'non-owner author'],
    [{ authorAssociation: 'MEMBER' }, 'non-OWNER association'],
    [{ eventName: 'push' }, 'non-PR event'],
    [{ changedFiles: [] }, 'missing changed files'],
    [{ changedFiles: ['apps/web/src/App.tsx'] }, 'application source'],
    [{ changedFiles: ['apps/web/public/hero.svg'] }, 'public asset'],
    [{ changedFiles: ['supabase/migrations/001.sql'] }, 'migration'],
    [{ changedFiles: ['docs/evidence-only.md'] }, 'docs-only without workflow'],
    [{ changedFiles: ['../.github/workflows/ci.yml'] }, 'traversal path'],
    [{ changedFiles: ['/.github/workflows/ci.yml'] }, 'absolute path'],
    [{ changedFiles: ['.github\\workflows\\ci.yml'] }, 'backslash path']
  ]
  for (const [patch, label] of denied) {
    assert.equal(classifyWorkflowOnlyPr({ ...accepted, ...patch }).eligible, false, label)
  }
})

test('ui_ux_only remains a distinct read-only safety override', () => {
  const start = workflow.indexOf('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then')
  const end = workflow.indexOf('elif [ "$EVENT_NAME" = "workflow_run"', start)
  assert.ok(start >= 0 && end > start, 'the shared preflight must gate PR read-only classification')
  const prSelector = workflow.slice(start, end)
  assert.match(prSelector, /\[ "\$LOCAL_PREVIEW_ALLOWED" = "true" \]/, 'PR preview classification must depend on successful preflight')
  assert.doesNotMatch(prSelector, /LOCAL_PREVIEW_ALLOWED[^\n]*(startsWith|starts_with| =~ )/, 'no runtime prefix bypass is allowed')
  assert.ok(workflow.includes('needs: preview-eligibility'))
  assert.ok(workflow.includes('if [ "$production_write_opt_in" = "true" ]; then\n            ui_ux_only=false\n          fi'))
  assert.ok(workflow.includes('ui_ux_only=true'))
  assert.ok(workflow.includes('.merge_commit_sha == $deployed_sha'))
  assert.ok(workflow.includes('[ "$merged_pr_merge_sha" = "$DEPLOYED_HEAD_SHA" ]'))
  assert.ok(workflow.includes('Every approved local-preview namespace is read-only.'))
})

test('proof selectors stay separate, exact-scope, and fail closed by default', () => {
  const flags = [
    'wird22_readonly',
    'wird28_postdeploy',
    'wird_quick_access',
    'wird14_28_natural',
    'wird17_18_readonly',
    'wird_mascot_internal',
    'ui_ux_cache_required'
  ]
  for (const flag of flags) {
    assert.ok(workflow.includes(flag + '=false'), flag + ' must default to false')
    assert.ok(workflow.includes('echo "' + flag + '=$' + flag + '" >> "$GITHUB_OUTPUT"'), flag + ' must be an explicit output')
  }

  const workflowOnlyStart = workflow.indexOf('workflow_only_batch=false')
  const workflowOnlyEnd = workflow.indexOf('echo "production_write_opt_in=', workflowOnlyStart)
  const workflowOnlyBlock = workflow.slice(workflowOnlyStart, workflowOnlyEnd)
  assert.doesNotMatch(workflowOnlyBlock, /(?:wird22_readonly|wird28_postdeploy|wird_quick_access|wird14_28_natural|wird17_18_readonly|wird_mascot_internal|ui_ux_cache_required)=true/,
    'workflow-only eligibility must not silently activate unrelated evidence suites')

  for (const output of [
    'wird22_readonly',
    'wird28_postdeploy',
    'wird_quick_access',
    'wird14_28_natural',
    'wird17_18_readonly',
    'wird_mascot_internal'
  ]) {
    assert.ok(workflow.includes("steps.batch_mode.outputs." + output + " == 'true'"),
      output + ' must gate its own proof steps')
  }
  assert.ok(workflow.includes('EVIDENCE ROUTING: these exact selectors enable distinct proof suites'))
  assert.ok(workflow.includes('branch identity alone is never sufficient evidence of a deployed proof'))
})

test('authenticated reads and production writes remain independent owner-controlled gates', () => {
  assert.ok(workflow.includes('WIRD_AUTH_READS_APPROVED_BRANCH'))
  assert.ok(workflow.includes('WIRD_AUTH_READS_APPROVAL_REFERENCE'))
  assert.ok(workflow.includes('WIRD_AUTH_READS_APPROVAL_TOKEN'))
  assert.ok(workflow.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES'))
  assert.ok(workflow.includes('PRODUCTION_WRITE_APPROVAL_REFERENCE'))
  assert.ok(workflow.includes('PRODUCTION_WRITE_OPT_IN_SECRET'))

  const approved = {
    eventName: 'pull_request',
    branch: 'owner-approved-write-branch',
    allowlistedBranches: 'owner-approved-write-branch',
    approvalReference: 'owner approval #123',
    optInSecret: 'true'
  }
  assert.equal(isProductionWriteAllowed(approved), true)
  assert.equal(isProductionWriteAllowed({ ...approved, branch: 'owner-approved-write-branch-extra' }), false)
  assert.equal(isProductionWriteAllowed({ ...approved, allowlistedBranches: '*' }), false)
  assert.equal(isProductionWriteAllowed({ ...approved, approvalReference: '' }), false)
  assert.equal(isProductionWriteAllowed({ ...approved, optInSecret: 'false' }), false)
  assert.equal(isProductionWriteAllowed({ ...approved, eventName: 'push' }), false)
})

test('workflow-only bootstrap uses trusted PR event identity and fails closed when changed files cannot be read', () => {
  for (const marker of [
    'PR_AUTHOR_LOGIN: ${{ github.event.pull_request.user.login || \'\' }}',
    'PR_REPOSITORY_OWNER: ${{ github.event.pull_request.base.repo.owner.login || \'\' }}',
    'PR_AUTHOR_ASSOCIATION: ${{ github.event.pull_request.author_association || \'\' }}',
    'PR_BODY: ${{ github.event.pull_request.body || \'\' }}',
    '--arg author "$PR_AUTHOR_LOGIN"',
    '--arg owner "$PR_REPOSITORY_OWNER"',
    '--arg association "$PR_AUTHOR_ASSOCIATION"',
    '--arg body "$PR_BODY"',
    "workflow_only_reason='changed_files_unavailable'",
    'Workflow-only classifier decision: eligible=$workflow_only_batch reason=$workflow_only_reason'
  ]) assert.ok(workflow.includes(marker), 'workflow-only bootstrap must include ' + marker)
  assert.ok(workflow.includes('gh api --paginate --slurp "/repos/$GITHUB_REPOSITORY/pulls/$PR_NUMBER/files?per_page=100"'),
    'changed paths must come from the PR files API')
  assert.doesNotMatch(workflow, /gh api "\/repos\/\$GITHUB_REPOSITORY\/pulls\/\$PR_NUMBER"/,
    'PR identity and body should come from the trusted event payload, not a second metadata lookup')
  assert.ok(workflow.includes("steps.batch_mode.outputs.workflow_only_batch != 'true'"),
    'candidate role-only proofs must remain out of scope for workflow-only PRs')
})
