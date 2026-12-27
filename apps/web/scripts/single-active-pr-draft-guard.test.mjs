import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const guard = read('../../../.github/workflows/single-active-pr-draft-guard.yml')
const build = read('../../../.github/workflows/typescript-build.yml')

test('single-active-PR guard handles fork PRs safely and keeps #437 Draft until ledger #439 is closed', () => {
  assert.match(guard, /pull_request_target:/)
  assert.match(guard, /types:\s*\[opened, reopened, ready_for_review, synchronize, edited\]/)
  assert.match(guard, /pull-requests:\s*write/)
  assert.match(guard, /issues:\s*read/)
  assert.doesNotMatch(guard, /actions\/checkout|npm |node scripts\//)
  assert.match(guard, /base\.ref == 'main'/)
  assert.match(guard, /number != 200/)
  assert.match(guard, /number != \$PR_NUMBER and \.number != 200/)
  assert.match(guard, /issues\/439/)
  assert.match(guard, /ledger_state/)
  assert.match(guard, /\[ \"\$ledger_state\" != \"closed\" \]/)
  assert.match(guard, /convertPullRequestToDraft/)
  assert.match(guard, /WIRD-414-436-LEDGER-SETTLED/)
  assert.doesNotMatch(guard, /head\.repo\.full_name == github\.repository/)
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
