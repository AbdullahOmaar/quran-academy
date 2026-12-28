import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const guard = read('../../../.github/workflows/single-active-pr-draft-guard.yml')
const build = read('../../../.github/workflows/typescript-build.yml')
const clearance = '<!-- WIRD-EVIDENCE-DEBT-CLEARED: audit=#443; hardening=#445; live=5f534fea6c49d01716521bce03418b2d692140a9 -->'

test('Draft guard runs from the trusted TypeScript workflow lifecycle and leaves deferred #200 untouched', () => {
  assert.match(guard, /workflow_run:/)
  assert.match(guard, /workflows:\s*\["TypeScript build"\]/)
  assert.match(guard, /types:\s*\[requested, completed\]/)
  assert.doesNotMatch(guard, /pull_request_target:/)
  assert.match(guard, /pull-requests:\s*write/)
  assert.doesNotMatch(guard, /issues:\s*write|contents:\s*write|secrets:\s*write|deployments:\s*write/)
  assert.match(guard, /workflow_run\.event == 'pull_request'/)
  assert.match(guard, /pull_requests\[0\]\.base\.ref == 'main'/)
  assert.match(guard, /pull_requests\[0\]\.number != 200/)
  assert.match(guard, /cancel-in-progress: false/)
  assert.doesNotMatch(guard, /actions\/checkout|npm |node scripts\//)
})

test('a lone non-draft PR remains default-deny without the exact owner clearance marker', () => {
  assert.match(guard, /PR_NUMBER: \$\{\{ github\.event\.workflow_run\.pull_requests\[0\]\.number \}\}/)
  assert.match(guard, /pr_api="repos\/\$REPOSITORY\/pulls\/\$PR_NUMBER"/)
  assert.match(guard, /pr_author=.*\.user\.login/)
  assert.match(guard, /pr_association=.*\.author_association/)
  assert.match(guard, /pr_body=.*\.body/)
  assert.match(guard, /pr_draft=.*\.draft/)
  assert.match(guard, /\[ "\$pr_author" = "\$REPOSITORY_OWNER" \]/)
  assert.match(guard, /\[ "\$pr_association" = "OWNER" \]/)
  assert.match(guard, /grep -Fq "\$CLEARANCE_MARKER"/)
  assert.ok(guard.includes(clearance), 'clearance is tied to the completed audit, hardening PR and live SHA')
  assert.match(guard, /if \[ "\$owner_clearance" != "true" \] \|\| \[ "\$other_open" -gt 0 \]/)
  assert.match(guard, /if \[ "\$must_be_draft" = "true" \] && \[ "\$pr_draft" != "true" \]/)
  assert.match(guard, /convertPullRequestToDraft/)
  assert.match(guard, /already Draft; no mutation needed/)
  assert.doesNotMatch(guard, /other_open.*-gt 0.*unsettled_437/)
  assert.doesNotMatch(guard, /issues\/439|WIRD-414-436-LEDGER-SETTLED/)
})

test('owner clearance cannot bypass the one-active-PR rule and only the owner-authored PR can carry it', () => {
  assert.match(guard, /REPOSITORY_OWNER: \$\{\{ github\.repository_owner \}\}/)
  assert.match(guard, /\.number != \$PR_NUMBER and \.number != 200/)
  assert.match(guard, /Owner clearance verified for PR/)
  assert.match(guard, /another active PR exists/)
})

test('the guard reads untrusted PR body through the API and never interpolates or executes PR code', () => {
  assert.doesNotMatch(guard, /PR_BODY:|PR_AUTHOR_LOGIN:|PR_AUTHOR_ASSOCIATION:/)
  assert.doesNotMatch(guard, /actions\/checkout|npm |pnpm |node scripts\//)
  assert.doesNotMatch(guard, /LIVE_DEMO_|SUPABASE_|CLOUDFLARE_API_TOKEN|wrangler deploy/)
  assert.match(guard, /GH_TOKEN: \$\{\{ github\.token \}\}/)
  assert.match(guard, /gh api graphql/)
  assert.match(guard, /gh api "\$pr_api" --jq '\.body \/\/ ""'/)
})

test('the public assessment Bottom Sheet check runs on PR, branch push and main without legacy admin fixture variables', () => {
  const start = build.indexOf('name: Verify public assessment Bottom Sheet scroll at 390px')
  assert.ok(start >= 0, 'current public assessment check must exist')
  const end = build.indexOf('name: Run full student-teacher-admin journey', start)
  const step = build.slice(start, end)
  assert.match(step, /github\.event_name == 'pull_request' \|\| github\.event_name == 'push'/)
  assert.match(step, /LIVE_VERIFY_PUBLIC_ASSESSMENT_SHEET: 'true'/)
  assert.match(step, /http:\/\/127\.0\.0\.1:4173/)
  assert.match(step, /https:\/\/wirdacademy\.pages\.dev/)
  assert.doesNotMatch(step, /LIVE_VERIFY_ADMIN_SHEET|LIVE_SHEET_FIXTURE_ONLY/)
})



test('the #446 workflow-only PR gets local display-only role access only in its candidate preview build', () => {
  const liveQa = read('../../../.github/workflows/live-production-role-mushaf.yml')
  const previewStart = liveQa.indexOf('name: Build PR preview for candidate live role proofs')
  assert.ok(previewStart >= 0, 'candidate preview build step must exist')
  const previewEnd = liveQa.indexOf('name: Audit WIRD-17/18 schedule readiness on candidate PR preview', previewStart)
  const preview = liveQa.slice(previewStart, previewEnd)
  const demoMode = preview.split('\n').find(line => line.trimStart().startsWith('VITE_ACADEMY_DEMO_MODE:'))
  const quickAccess = preview.split('\n').find(line => line.trimStart().startsWith('VITE_ACADEMY_QUICK_ACCESS:'))
  assert.ok(demoMode?.includes("needs.preview-eligibility.outputs.local_preview == 'true'"), 'local display mode is gated by the same-repository approved-prefix preflight')
  assert.ok(quickAccess?.includes("needs.preview-eligibility.outputs.local_preview == 'true'"), 'quick access is gated by the same-repository approved-prefix preflight')
  const demoAccess = preview.split('\n').find(line => line.trimStart().startsWith('VITE_ACADEMY_DEMO_ACCESS:')) || ''
  assert.ok(demoAccess.includes("VITE_ACADEMY_DEMO_ACCESS: 'false'"), 'demo-access remains locked')
  assert.doesNotMatch(preview, /LIVE_DEMO_(?:STUDENT|TEACHER|ADMIN)_(?:EMAIL|PASSWORD):/)
})


test('the post-449 audit branch gets local display-only role access in candidate preview without live credentials', () => {
  const liveQa = read('../../../.github/workflows/live-production-role-mushaf.yml')
  const previewStart = liveQa.indexOf('name: Build PR preview for candidate live role proofs')
  assert.ok(previewStart >= 0, 'candidate preview build step must exist')
  const previewEnd = liveQa.indexOf('name: Audit WIRD-17/18 schedule readiness on candidate PR preview', previewStart)
  const preview = liveQa.slice(previewStart, previewEnd)
  const demoMode = preview.split('\n').find(line => line.trimStart().startsWith('VITE_ACADEMY_DEMO_MODE:'))
  const quickAccess = preview.split('\n').find(line => line.trimStart().startsWith('VITE_ACADEMY_QUICK_ACCESS:'))
  assert.ok(demoMode?.includes("needs.preview-eligibility.outputs.local_preview == 'true'"), 'the audit branch uses the shared approved-prefix local demo gate')
  assert.ok(quickAccess?.includes("needs.preview-eligibility.outputs.local_preview == 'true'"), 'the audit branch uses the shared approved-prefix quick-access gate')
  const demoAccess = preview.split('\n').find(line => line.trimStart().startsWith('VITE_ACADEMY_DEMO_ACCESS:')) || ''
  assert.ok(demoAccess.includes("VITE_ACADEMY_DEMO_ACCESS: 'false'"), 'demo-access remains locked')
  assert.doesNotMatch(preview, /LIVE_DEMO_(?:STUDENT|TEACHER|ADMIN)_(?:EMAIL|PASSWORD):/)
  assert.doesNotMatch(preview, /LIVE_DEMO_ALLOW_PRODUCTION_WRITES:/)
})


test('the post-449 audit branch enables only local quick-access demo capture, not live authentication', () => {
  const liveQa = read('../../../.github/workflows/live-production-role-mushaf.yml')
  const detectorStart = liveQa.indexOf('name: Detect the owner-approved UI/UX-only batch')
  const detectorEnd = liveQa.indexOf('name: Wait for exact production commit and bundle, capture home and login', detectorStart)
  const detector = liveQa.slice(detectorStart, detectorEnd)
  assert.ok(detector.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$PR_HEAD_REF" = "qa/wird-post449-guard-live-readback-2026-12-28" ]; then wird_quick_access=true; fi'))
  const quickGateIndex = detector.indexOf('if [ "$EVENT_NAME" = "pull_request" ] && [ "$PR_HEAD_REF" = "qa/wird-post449-guard-live-readback-2026-12-28" ]; then wird_quick_access=true; fi')
  const workflowRunBranchIndex = detector.indexOf('elif [ "$EVENT_NAME" = "workflow_run" ]')
  const resolvedBatchIndex = detector.indexOf('echo "Resolved live QA batch:')
  assert.ok(quickGateIndex > workflowRunBranchIndex && quickGateIndex < resolvedBatchIndex, 'the PR-only quick-access gate must run outside the nested UI/UX allowlist and before outputs are written')
  const quickStart = liveQa.indexOf('name: Capture live production quick-access demo states at 390px')
  const quickEnd = liveQa.indexOf('name: Capture WIRD-17 live teacher waiting state via quick access', quickStart)
  const quickSteps = liveQa.slice(quickStart, quickEnd)
  assert.ok(quickSteps.includes("VISUAL_DEMO_ONLY: 'true'"))
  assert.ok(quickSteps.includes('http://127.0.0.1:4173'))
  assert.doesNotMatch(quickSteps, /LIVE_DEMO_(?:STUDENT|TEACHER|ADMIN)_(?:EMAIL|PASSWORD):/)
  assert.equal((detector.match(/qa\/wird-post449-guard-live-readback-2026-12-28/g) || []).length, 1)
})
