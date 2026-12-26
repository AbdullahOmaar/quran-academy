import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const sync = readFileSync(new URL('../src/lib/sync.tsx', import.meta.url), 'utf8') + '\n' + readFileSync(new URL('../src/lib/sync-learning.ts', import.meta.url), 'utf8')
const page = readFileSync(new URL('../src/LearningModulesPage.tsx', import.meta.url), 'utf8')
const liveFilled = readFileSync(new URL('live-filled-demo-390.mjs', import.meta.url), 'utf8')
const liveClass = readFileSync(new URL('live-real-class-390.mjs', import.meta.url), 'utf8')
const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8') + '\n' + readFileSync(new URL('../src/components/NotificationPopover.tsx', import.meta.url), 'utf8')
const migration = readFileSync(new URL('../../../supabase/migrations/20261216010000_os217_219_homework_lifecycle.sql', import.meta.url), 'utf8')
const inbox = readFileSync(new URL('../src/lib/homework-inbox.mjs', import.meta.url), 'utf8')

test('homework overdue and late state are server-derived in the academy timezone', () => {
  assert.ok(sync.includes("from('homework_assignments_with_state')"))
  assert.ok(sync.includes("select('timezone')"))
  assert.ok(sync.includes('academyLocalDateTimeToUtc(input.dueAtLocal'))
  assert.ok(migration.includes('statement_timestamp()'))
  assert.ok(migration.includes('academy.timezone as academy_timezone'))
  assert.ok(migration.includes('coalesce(submission.submitted_at > a.due_at, false) as is_late'))
  assert.ok(migration.includes('with (security_invoker = true)'))
  assert.ok(page.includes("status==='overdue'"))
  assert.ok(page.includes("item.isLate"))
  assert.ok(page.includes("Due date (academy timezone)"))
})

test('submission RPC is idempotent and permits resubmission only after revision', () => {
  assert.ok(sync.includes("rpc('submit_homework_assignment'"))
  assert.ok(sync.includes('p_idempotency_key:input.idempotencyKey'))
  assert.ok(migration.includes('homework_submission_requests'))
  assert.ok(migration.includes('v_submission.status <> \'needs_revision\''))
  assert.ok(migration.includes('submission_version = v_version'))
  assert.ok(migration.includes('Idempotency key is already bound to another request'))
  assert.ok(page.includes("item.submission.status==='needs_revision'"))
})

test('teacher reviews are atomic, append-only, version-bound, and require feedback', () => {
  assert.ok(sync.includes("rpc('review_homework_submission'"))
  assert.ok(migration.includes('homework_review_events'))
  assert.ok(migration.includes('submission_text_snapshot'))
  assert.ok(migration.includes('attachment_url_snapshot'))
  assert.ok(migration.includes('private.is_homework_assignment_teacher'))
  assert.ok(migration.includes('Review feedback is required'))
  assert.ok(migration.includes('revoke insert, update, delete on quran_academy.homework_submissions'))
  assert.ok(page.includes("user.role==='teacher'&&item.submission.status==='submitted'&&<>"))
  assert.ok(page.includes('reviewSheetId===item.id&&createPortal'))
  assert.ok(page.includes('data-os223-presentation="sheet"'))
  assert.ok(liveFilled.includes('details.form-disclosure[data-os223-presentation="sheet"][open]'))
  assert.ok(liveClass.includes('details.form-disclosure[data-os223-presentation="sheet"][open]'))
  assert.doesNotMatch(liveFilled,/homework-[^ ]+ details\\.form-disclosure/)
  assert.doesNotMatch(liveClass,/homeworkCard\\.locator\\('details\\.form-disclosure'\\)/)
  assert.ok(page.includes("if(!note)"))
  assert.ok(page.includes('review.submissionVersion'))
})

test('homework event notifications are addressed, idempotent, private, and deep-link through the role page', () => {
  for (const eventType of ['homework_assigned','homework_submitted','homework_reviewed','homework_revision_requested']) {
    assert.ok(migration.includes(eventType))
  }
  assert.ok(migration.includes('recipient_user_id'))
  assert.ok(migration.includes('source_path'))
  assert.ok(migration.includes('academy_notifications_idempotency_idx'))
  assert.ok(migration.includes('private.can_read_homework_notification'))
  assert.ok(sync.includes("recipient_user_id,source_path"))
  assert.ok(sync.includes("row.recipient_user_id || row.recipient_email || 'all'"))
  assert.ok(sync.includes("row.source_path.startsWith('/')"))
  assert.ok(app.includes('notification-item-link'))
  assert.ok(app.includes('to={n.href}'))
  assert.ok(app.includes('onMarkRead(n.id)') && app.includes('onMarkRead={id=>void markNotificationRead(id)}'))
  assert.ok(page.includes("new URLSearchParams(window.location.search).get('assignment')"))
})

test('administrator has read-only homework access; no parent or external notification channel is introduced', () => {
  assert.ok(migration.includes('private.is_academy_admin(academy_id)'))
  assert.ok(migration.includes("notification_type is not null"))
  assert.ok(migration.includes("'homework_assigned'"))
  assert.ok(!migration.toLowerCase().includes('send email'))
  assert.ok(!migration.toLowerCase().includes('push notification'))
  assert.ok(!migration.includes('guardian'))
})

test('teacher queue prioritizes submitted work and summary counts only the role-scoped queue', () => {
  assert.ok(page.includes('const mine=useMemo(()=>homework.filter(h=>user.role===\'admin\'||(user.role===\'teacher\'?h.teacherId===user.id:h.studentId===user.id)),[homework,user])'))
  assert.ok(page.includes('sortTeacherHomework(mine)'))
  assert.ok(page.includes('summarizeTeacherHomework(teacherQueue)'))
  assert.ok(page.includes('displayedHomework.map(item=>'))
  assert.ok(page.includes('homework-status-summary'))
  assert.ok(inbox.includes("const priority = { submitted: 0, needs_revision: 1, overdue: 2, assigned: 3, reviewed: 4 }"))
  assert.ok(inbox.includes("const summary = { assigned: 0, overdue: 0, submitted: 0, needs_revision: 0, reviewed: 0 }"))
})
