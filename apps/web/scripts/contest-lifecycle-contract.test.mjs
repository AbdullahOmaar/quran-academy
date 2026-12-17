import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const app = readFileSync(new URL('../src/LearningModulesPage.tsx', import.meta.url), 'utf8')
const sync = readFileSync(new URL('../src/lib/sync.tsx', import.meta.url), 'utf8') + '\n' + readFileSync(new URL('../src/lib/sync-learning.ts', import.meta.url), 'utf8')

test('contest creation defaults to draft and publication is explicit', () => {
  assert.match(app, /useState<'draft'\|'published'>\('draft'\)/)
  assert.ok(app.includes('status:newContestStatus'))
  assert.ok(app.includes("newContestStatus==='draft'?ar('حفظ كمسودة','Save as draft')"))
  assert.ok(sync.includes("rpc('set_memorization_contest_status'"))
})

test('participation is limited to published contests within the time window', () => {
  assert.ok(app.includes("contest.status!=='published'||now<new Date(contest.startsAt).getTime()||now>=new Date(contest.endsAt).getTime()"))
  assert.ok(app.includes("entries.some(x=>x.contestId===contest.id&&x.studentId===user.id)"))
  assert.ok(sync.includes("rpc('join_memorization_contest'"))
})

test('review and completion require a closed window, valid scores, and reviewed entries', () => {
  assert.ok(app.includes("score<0||score>100"))
  assert.ok(app.includes("contestEntries.every(x=>Boolean(x.reviewedAt)&&x.score!==null)"))
  assert.ok(sync.includes("rpc('review_memorization_contest_entry'"))
})

test('cancellation requires no entries and a bounded reason; terminal states stay localized', () => {
  assert.ok(app.includes("contestEntries.length>0"))
  assert.ok(app.includes("reason.trim().length<5||reason.trim().length>500"))
  assert.ok(app.includes('Cancellation requires no entries and a 5–500 character reason.'))
  assert.ok(app.includes('Contest completed; results are locked.'))
  assert.ok(app.includes('Contest cancelled; it cannot be republished.'))
  assert.ok(app.includes('contestStatusLabel'))
})

test('contest forms use the shared closed form surfaces and module errors stay user-safe', () => {
  assert.ok((app.match(/className="form-disclosure"/g)||[]).length>=3)
  assert.ok(app.includes("ar('إلغاء المسابقة','Cancel contest')"))
  assert.ok(app.includes("ar('إكمال المسابقة','Complete contest')"))
  assert.doesNotMatch(app, /e instanceof Error\?e\.message/)
})
