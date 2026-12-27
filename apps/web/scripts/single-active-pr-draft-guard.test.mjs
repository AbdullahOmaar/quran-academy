import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const guard = read('../../../.github/workflows/single-active-pr-draft-guard.yml')
const build = read('../../../.github/workflows/typescript-build.yml')

test('single-active-PR guard runs on open, reopen and ready events with only PR write permission', () => {
  assert.match(guard, /types:\s*\[opened, reopened, ready_for_review\]/)
  assert.match(guard, /pull-requests:\s*write/)
  assert.doesNotMatch(guard, /actions\/checkout|npm |node scripts\//)
  assert.match(guard, /number != 200/)
  assert.match(guard, /number != \$PR_NUMBER and \.number != 200/)
  assert.match(guard, /convertPullRequestToDraft/)
  assert.match(guard, /WIRD-414-436-LEDGER-SETTLED/)
  assert.match(guard, /head\.repo\.full_name == github\.repository/)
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
