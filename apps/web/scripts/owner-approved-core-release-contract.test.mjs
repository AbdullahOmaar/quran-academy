import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const sync = readFileSync(new URL('../src/lib/sync.tsx', import.meta.url), 'utf8');
const postponements = readFileSync(new URL('../src/lib/sync-postponements.ts', import.meta.url), 'utf8');
const plans = readFileSync(new URL('../src/PlansAdmin.tsx', import.meta.url), 'utf8');
const reader = readFileSync(new URL('../src/LiveMushafPanel.tsx', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../src/styles/04-social-learning-and-bottom-sheets.css', import.meta.url), 'utf8');

test('student postponement success is shown only after the authenticated server insert returns an ID', () => {
  assert.match(app, /requestSuccess/);
  assert.match(app, /setRequestSuccess\(uiText\('تم إرسال طلب التأجيل للإدارة بنجاح\.'/);
  assert.match(app, /const saved=await createAcademyPostponementRequest/);
  assert.match(app, /if\(!user\.authUserId\)throw new Error/);
  assert.doesNotMatch(app, /else setPostponements\(rows=>dedupePostponementRequests\(\[draft,\.\.\.rows\]\)\)/);
  assert.match(app, /disabled=\{requestBusy\}/);
  assert.match(app, /loadAcademyPostponements\(sessions,people/);
});

test('admin postponement queue is backed by persisted requests and refreshed while open', () => {
  assert.match(postponements, /from\('postponement_requests'\)/);
  assert.match(postponements, /\.eq\('academy_id',config\.academyId\)/);
  assert.match(app, /const refreshPostponements=useCallback/);
  assert.match(app, /window\.setInterval\(\(\)=>void refresh\(\),10000\)/);
  assert.match(app, /postponementLoadError/);
});

test('admin reports, pricing, chat, notifications and meeting links use existing server-backed services', () => {
  assert.match(app, /loadAcademyReports\(\)/);
  assert.match(sync, /rpc\('academy_report_snapshot'/);
  assert.match(plans, /loadAcademyPlans\(/);
  assert.match(plans, /saveAcademyPlan\(/);
  assert.match(sync, /subscribeAcademyChatMessages/);
  assert.match(sync, /from\('messages'\)/);
  assert.match(sync, /select\('id,recipient_email,recipient_user_id,source_path,title,body,created_at'\)/);
  assert.match(sync, /academy_session_meeting_join_eligibility/);
  assert.match(sync, /enqueue_session_reminder/);
  assert.match(app, /delta<14\*60\*1000\|\|delta>15\*60\*1000/);
});

test('student home prioritizes the next lesson before progress and achievements', () => {
  const student = app.slice(app.indexOf('function StudentPage'), app.indexOf('function TeacherPage'));
  assert.ok(student.indexOf('compact-focus') < student.indexOf('achievement-section'));
  assert.match(student, /Next class/);
});

test('mobile shell keeps bottom navigation visible and bounded forms use the shared sheet system', () => {
  assert.match(app, /setBottomNavVisible\(true\)/);
  assert.match(styles, /live-mushaf-page-controls/);
  assert.match(styles, /postponement-success/);
});
