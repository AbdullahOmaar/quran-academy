import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  OPERATION_TYPES, createOperation, validateOperation, canApplyOperation, retryDelayMs, claimBatch,
} from '../src/lib/operations.js';

const ids = {
  op: '10000000-0000-4000-8000-000000000001',
  session: '20000000-0000-4000-8000-000000000002',
  student: '30000000-0000-4000-8000-000000000003',
  teacher: '40000000-0000-4000-8000-000000000004',
  academy: '50000000-0000-4000-8000-000000000005',
};
const teacher = { academyId: ids.academy, membershipActive: true, role: 'teacher', personId: ids.teacher };
const admin = { academyId: ids.academy, membershipActive: true, role: 'admin', personId: ids.teacher };
const student = { academyId: ids.academy, membershipActive: true, role: 'student', personId: ids.student };
const target = { academyId: ids.academy, sessionTeacherId: ids.teacher, studentId: ids.student };
const schedule = () => createOperation({
  type: OPERATION_TYPES.SCHEDULE_SESSION, entityId: ids.session,
  data: { studentId: ids.student, teacherId: ids.teacher, title: 'Hifz', startsAt: '2026-12-14T10:00:00Z', endsAt: '2026-12-14T10:30:00Z', mode: 'hybrid' },
  createId: () => ids.op, now: () => new Date('2026-12-13T10:00:00Z'),
});
const attendance = () => createOperation({
  type: OPERATION_TYPES.MARK_ATTENDANCE, entityId: ids.session,
  data: { sessionId: ids.session, studentId: ids.student, status: 'present' },
  createId: () => ids.op, now: () => new Date('2026-12-13T10:00:00Z'),
});
const recitation = () => createOperation({
  type: OPERATION_TYPES.SUBMIT_RECITATION, entityId: ids.session,
  data: { sessionId: ids.session, studentId: ids.student, recordType: 'memorization', riwayahCode: 'hafs', surahName: 'البقرة', verseRange: 'الآيات 1 – 5' },
  createId: () => ids.op, now: () => new Date('2026-12-13T10:00:00Z'),
});

test('typed operations have stable id, explicit version and deterministic payload', () => {
  for (const op of [schedule(), attendance(), recitation()]) {
    assert.equal(validateOperation(op), op);
    assert.equal(op.version, 1);
    assert.equal(op.id, ids.op);
    assert.ok(op.entityId);
  }
});
test('unknown operations and malformed ranges are rejected', () => {
  assert.throws(() => validateOperation({ ...attendance(), type: 'ui_state_snapshot' }), /Unsupported operation/);
  assert.throws(() => validateOperation({ ...recitation(), data: { ...recitation().data, surahName: '' } }), /surahName is invalid/);
  assert.throws(() => validateOperation({ ...schedule(), data: { ...schedule().data, endsAt: '2026-12-14T09:00:00Z' } }), /after startsAt/);
});
test('admin and assigned teacher may schedule; student and unknown roles may not', () => {
  assert.equal(canApplyOperation(admin, schedule(), target), true);
  assert.equal(canApplyOperation(teacher, schedule(), target), true);
  assert.equal(canApplyOperation(student, schedule(), target), false);
  assert.equal(canApplyOperation({ ...student, role: 'observer' }, schedule(), target), false);
});
test('attendance is limited to assigned teacher and same student/session', () => {
  assert.equal(canApplyOperation(teacher, attendance(), target), true);
  assert.equal(canApplyOperation({ ...teacher, personId: ids.student }, attendance(), target), false);
  assert.equal(canApplyOperation(admin, attendance(), target), true);
  assert.equal(canApplyOperation(student, attendance(), target), false);
  assert.equal(canApplyOperation({ ...student, role: 'observer' }, attendance(), target), false);
});
test('recitation permits assigned teacher, admin or the student self-submission only', () => {
  assert.equal(canApplyOperation(teacher, recitation(), target), true);
  assert.equal(canApplyOperation(admin, recitation(), target), true);
  assert.equal(canApplyOperation(student, recitation(), target), true);
  assert.equal(canApplyOperation({ ...student, role: 'observer' }, recitation(), target), false);
  assert.equal(canApplyOperation({ ...student, membershipActive: false }, recitation(), target), false);
});
test('academy boundary is mandatory for every role', () => {
  assert.equal(canApplyOperation(admin, attendance(), { ...target, academyId: '60000000-0000-4000-8000-000000000006' }), false);
});
test('retry backoff grows exponentially and is bounded', () => {
  assert.equal(retryDelayMs(1), 1000);
  assert.equal(retryDelayMs(2), 2000);
  assert.equal(retryDelayMs(3), 4000);
  assert.equal(retryDelayMs(99), 300000);
});
test('concurrent workers receive disjoint claims; expired leases can be reclaimed', async () => {
  const queue = Array.from({ length: 30 }, (_, i) => ({
    id: String(i), status: 'queued', createdAt: new Date(1000 + i).toISOString(), attemptCount: 0,
  }));
  const [a, b] = await Promise.all([
    Promise.resolve().then(() => claimBatch(queue, 'worker-a', 5000, 15)),
    Promise.resolve().then(() => claimBatch(queue, 'worker-b', 5000, 15)),
  ]);
  assert.equal(a.length, 15);
  assert.equal(b.length, 15);
  assert.equal(new Set([...a, ...b].map(x => x.id)).size, 30);
  const reclaimed = claimBatch(queue, 'worker-c', 70000, 30);
  assert.equal(reclaimed.length, 30);
  assert.ok(reclaimed.every(x => x.claimedBy === 'worker-c' && x.attemptCount === 2));
});


test('typed outbox dispatches on enqueue and keeps retryable commands scheduled', () => {
  const source = readFileSync(new URL('../src/lib/sync.tsx', import.meta.url), 'utf8');
  const enqueue = source.slice(source.indexOf('export function enqueueAcademyOperation'), source.indexOf('export function flushTypedOutbox'));
  assert.match(enqueue, /void flushTypedOutbox\(\)/);
  assert.match(source, /scheduleTypedOutboxFlush\(Math\.min\(300000,/);
  const signIn = source.slice(source.indexOf('export async function signInAcademy'), source.indexOf('export type AcademyMemberInvite'));
  const indicator = source.slice(source.indexOf('export function SyncIndicator'), source.indexOf('export type SyncedAcademyInvoice'));
  assert.doesNotMatch(signIn, /flushTypedOutbox/);
  assert.match(indicator, /await flushTypedOutbox\(\)/);
});

test('a command enqueued during an active flush triggers an immediate second drain', () => {
  const source = readFileSync(new URL('../src/lib/sync.tsx', import.meta.url), 'utf8');
  const enqueue = source.slice(source.indexOf('export function enqueueAcademyOperation'), source.indexOf('export function flushTypedOutbox'));
  const flush = source.slice(source.indexOf('export function flushTypedOutbox'), source.indexOf('/** Store the latest snapshot'));
  assert.match(enqueue, /if \(activeTypedFlush\) flushTypedOutboxAgain = true/);
  assert.match(flush, /if \(flushTypedOutboxAgain\)/);
  assert.match(flush, /flushTypedOutboxAgain = false/);
  assert.match(flush, /flushTypedOutboxAgain = false[\s\S]*void flushTypedOutbox\(\)\s*return/);
  assert.match(flush, /void flushTypedOutbox\(\)\s*return/);
});

test('typed outbox aborts in-flight delivery when the active account changes', () => {
  const source = readFileSync(new URL('../src/lib/sync.tsx', import.meta.url), 'utf8');
  const flush = source.slice(source.indexOf('export function flushTypedOutbox'), source.indexOf('/** Store the latest snapshot'));
  const accountGuards = [...flush.matchAll(/activeAuthUserId !== user\.id/g)];
  assert.ok(accountGuards.length >= 4, 'Flush must re-check the active account after asynchronous auth/database boundaries');
  assert.match(flush, /if \(activeAuthUserId !== user\.id\) return \{ state: 'waiting_for_auth'/);
});

test('scheduled reminders stay inside the app and operations expose no retired role branch', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const operations = readFileSync(new URL('../src/lib/operations.js', import.meta.url), 'utf8');
  assert.doesNotMatch(app, /\bNotification\b/, 'In-app reminders must not request or invoke operating-system notification permissions');
  assert.match(app, /setNotifications\(rows=>\[\{id:key,recipientId:user.id,title,body,createdAt:new Date\(\)\.toISOString\(\),readBy:\[\]\}/, 'Session reminders must be added to the in-app notification center');
  assert.doesNotMatch(operations, /role\s*===\s*['"]guardian['"]/, 'Retired guardian role must not remain in typed-operation runtime rules');
});

test('active authenticated devices refresh normalized server state after bounded sync polling', () => {
  const sync = readFileSync(new URL('../src/lib/sync.tsx', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const indicator = sync.slice(sync.indexOf('export function SyncIndicator'), sync.indexOf('export type SyncedAcademyInvoice'));
  assert.match(indicator, /await flushLocalOutbox\(\)[\s\S]*await flushTypedOutbox\(\)[\s\S]*dispatchEvent\(new Event\('ward-workspace-refresh'\)\)/);
  assert.match(indicator, /setInterval\(\(\) => \{ void sync\(\) \}, 15000\)/);
  assert.match(indicator, /addEventListener\('focus', onOnline\)/);
  assert.match(app, /if\(!authConfigured\|\|!user\|\|demoUser\)return;return subscribeWorkspaceRefresh\(\(\)=>setWorkspaceReloadKey\(value=>value\+1\)\)/);
  const refresh = readFileSync(new URL('../src/lib/workspace-refresh.ts', import.meta.url), 'utf8');
  assert.match(refresh, /WORKSPACE_REFRESH_POLL_MS = 60_000/);
  assert.match(refresh, /addEventListener\('focus', refresh\)[\s\S]*addEventListener\('online', refresh\)[\s\S]*addEventListener\('visibilitychange', refresh\)/);
  assert.match(app, /loadAcademyWorkspaceSnapshot\(\)/);
});


test('typed outbox invokes the authenticated worker kick and re-reads authoritative queue status', () => {
  const source = readFileSync(new URL('../src/lib/sync.tsx', import.meta.url), 'utf8');
  const flush = source.slice(source.indexOf('export function flushTypedOutbox'), source.indexOf('/** Store the latest snapshot'));
  assert.match(flush, /needsWorkerKick/);
  assert.match(flush, /supabase\.functions\.invoke\('trigger-offline-operations'/);
  assert.match(flush, /\.select\('status,last_error_message,error_message,next_attempt_at,lease_expires_at'\)/);
  assert.match(flush, /latest\.status === 'applied' \|\| latest\.status === 'synced'/);
  assert.match(flush, /status: 'pending'/);
});
