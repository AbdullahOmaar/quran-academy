import assert from 'node:assert/strict';
import { readStyleSource } from './style-source.mjs';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (relative) => readFileSync(new URL(relative, import.meta.url), 'utf8');
const app = read('../src/App.tsx')+'\n'+read('../src/lib/academy-model.ts')+'\n'+read('../src/lib/academy-demo-data.ts')+'\n'+read('../src/lib/session-utils.ts')+'\n'+read('../src/PublicSiteSections.tsx');
const sync = read('../src/lib/sync.tsx');
const wirdEmpty = read('../src/WirdEmpty.tsx');
const styles = readStyleSource();
const nusukTheme = read('../public/internal-nusuk-theme.css');
const notificationBadge = read('../src/lib/notification-badge.ts');
const plansAdmin = read('../src/PlansAdmin.tsx');
const secretPreflight = read('./live-demo-secrets-preflight.mjs');
const authenticatedCapture = read('./live-filled-demo-390.mjs');

test('session snapshots use the academy timezone, not browser UTC', () => {
  assert.match(sync, /schema\('quran_academy'\)\.from\('academies'\)\.select\('timezone'\)/);
  assert.match(sync, /timeZone:academyTimezone/);
  assert.match(sync, /date:localStart\.date,time:localStart\.time/);
  assert.match(app, /academyDateTimeEpoch/);
  assert.match(app, /sessionStartEpoch/);
  assert.match(sync, /return \{academyTimezone,people/);
});

test('student, teacher, admin and calendar share the same live upcoming-session rule', () => {
  assert.match(app, /session\.status!==\'planned\'/);
  assert.match(app, /session\.status!=='planned'&&session\.status!=='active'/, 'active sessions remain visible to assigned learners until the session ends');
  assert.match(app, /return end>now&&\(session\.status==='planned'\|\|start<=now\)/);
  assert.match(app, /const upcomingStudentSessions=getUpcomingSessions\(mySessions\)/);
  assert.match(app, /const nextSession=upcomingStudentSessions\[0\]/);
  assert.match(app, /const nextTeacherSession=getUpcomingSessions\(mySessions\)\[0\]/);
  assert.match(app, /const upcomingAdminSessions=getUpcomingSessions\(sessions\)/);
  assert.match(app, /const upcomingSessions=getUpcomingSessions\(sessions\)/);
  assert.match(app, /const listSessions=upcomingSessions\.filter/);
  assert.equal((app.match(/workspaceState=\{workspaceLoadState\}/g)||[]).length, 3, 'all role shells expose loading/error state');
  assert.ok((app.match(/academyTimezone=\{academyTimezone\}/g)||[]).length >= 9, 'all role pages and calendars receive the academy timezone');
});

test('meeting states use understandable schedule and link copy', () => {
  for (const label of ['الرابط يظهر قبل الحصة بـ15 دقيقة','حصة حضورية','بانتظار رابط المعلم','انضم الآن']) {
    assert.ok(app.includes(label), 'Missing meeting state: ' + label);
  }
  assert.match(app, /const label=session\.mode==='in_person'\?meetingStateLabel\(session,verification,role==='admin'\):role==='admin'\?uiText\('متابعة حالة الاجتماع فقط','Meeting status only'\):meetingStateLabel\(session,verification,false\)/);
  assert.match(app, /role!=='admin'&&canJoinSession/);
});

test('pending postponement requests are deduplicated before display and persistence', () => {
  assert.match(app, /export \\{ dedupePostponementRequests \\} from '\\.\\/postponement-dedupe\\.mjs'/);

  assert.match(app, /const myPostponements=dedupePostponementRequests/);
  assert.match(app, /const uniquePostponements=dedupePostponementRequests/);
  assert.match(app, /setPostponements\(rows=>dedupePostponementRequests/);
});

test('notification badge uses the tested account-scoped unread counter and never shows zero', () => {
  assert.match(app, /countUnreadNotifications\(notifications,user,notificationSyncReady\)/);
  assert.match(app, /unreadNotificationCount>0&&/);
  assert.match(notificationBadge, /if\(!syncReady\)return 0/);
  assert.match(notificationBadge, /!\(item\.readBy\|\|\[\]\)\.includes\(user\.id\)/);
  assert.match(nusukTheme, /\.app-shell \.notification-wrap \.notification-dot/);
});

test('workspace loading and failures are visible, friendly and retryable', () => {
  assert.match(app, /workspaceState==='loading'/);
  assert.match(app, /workspaceState==='error'/);
  assert.match(app, /friendlyUiError/);
  assert.match(app, /setSyncError\(friendlyUiError\(cause/);
  assert.match(app, /setError\(friendlyUiError\(error,t\('login\.errorAuth'\)\)\)/);
  assert.match(app, /إعادة المحاولة/);
  assert.match(styles, /\.workspace-state/);
});

test('empty and not-yet-shipped features retain designed states', () => {
  assert.match(wirdEmpty, /export default function WirdEmpty\(/);
  assert.match(app, /PDF export coming soon/);
  assert.match(app, /feature-coming-soon/);
  assert.match(styles, /\.feature-coming-soon/);
  assert.match(app, /formatLocaleDigits\(value\)/);
});

test('session forms default to a clear sixty-minute duration', () => {
  const adminStart = app.indexOf('function AdminPage');
  const adminEnd = app.indexOf('export default function App', adminStart);
  const admin = app.slice(adminStart, adminEnd);
  assert.ok(admin.includes("useState('60')"));
  assert.ok(!admin.includes("useState('45')"));
});

test('plans remain dynamically managed by the academy admin', () => {
  assert.match(app, /loadAcademyPlans/);
  assert.match(plansAdmin, /saveAcademyPlan/);
});

test('authenticated 390px proof uses owner credentials and never a localStorage login shortcut', () => {
  for (const name of [
    'LIVE_DEMO_STUDENT_EMAIL','LIVE_DEMO_STUDENT_PASSWORD',
    'LIVE_DEMO_TEACHER_EMAIL','LIVE_DEMO_TEACHER_PASSWORD',
    'LIVE_DEMO_ADMIN_EMAIL','LIVE_DEMO_ADMIN_PASSWORD'
  ]) assert.ok(secretPreflight.includes(name), 'Missing owner secret preflight: ' + name);
  assert.match(secretPreflight, /blocked_owner_secrets/);
  assert.match(authenticatedCapture, /No demo\/localStorage login/);
  assert.doesNotMatch(authenticatedCapture, /localStorage\.setItem\(['"]ward-user/);
  assert.match(authenticatedCapture, /auth\/v1\/token/);
});

test('demo upcoming classes use the academy default timezone and sixty minutes', () => {
  const groupsStart = app.indexOf('const initialGroups');
  const sessionsStart = app.indexOf('const initialSessions');
  const sessionsEnd = app.indexOf('const initialAttendance', sessionsStart);
  const groups = app.slice(groupsStart, sessionsStart);
  const sessions = app.slice(sessionsStart, sessionsEnd);
  assert.match(groups, /duration:60/);
  assert.match(sessions, /academyTimezone:'Africa\/Cairo'/);
  assert.equal([...sessions.matchAll(/duration:45/g)].length, 1, 'only the completed historical sample keeps its 45-minute duration');
});

test('teacher home shows each operational metric once in one responsive dashboard grid', () => {
  const teacherStart = app.indexOf('function TeacherPage(');
  const teacherEnd = app.indexOf('\nfunction AdminPage(', teacherStart);
  assert.ok(teacherStart >= 0 && teacherEnd > teacherStart, 'teacher page source boundaries must be present');
  const teacher = app.slice(teacherStart, teacherEnd);
  const homeStart = teacher.indexOf("{tab==='home'&&");
  const homeEnd = teacher.indexOf("}{tab==='profile'", homeStart);
  assert.ok(homeStart >= 0 && homeEnd > homeStart, 'teacher home source must be isolated');
  const home = teacher.slice(homeStart, homeEnd);
  assert.doesNotMatch(home, /className="compact-stats"/, 'teacher home must not repeat compact metrics');
  assert.match(home, /overview-dashboard-grid teacher-metrics-grid/);
  for (const label of [
    "uiText('طلابك المرتبطون بحصص','Students assigned to your classes')",
    "uiText('الحصص القادمة','Upcoming classes')",
    "uiText('الحصص المكتملة','Completed classes')",
    "uiText('التقييمات المسجلة','Recorded assessments')",
    "uiText('طلبات التأجيل المعلقة','Pending postponement requests')"
  ]) assert.equal(home.split(label).length - 1, 1, 'Teacher metric must appear exactly once: ' + label);
  assert.match(home, /getUpcomingSessions\(mySessions\)\.length/);
  assert.match(teacher, /const myPostponements=dedupePostponementRequests/);
  assert.match(styles, /teacher-metrics-grid\{grid-template-columns:repeat\(5,minmax\(0,1fr\)\)/);
  assert.match(styles, /teacher-metrics-grid\{grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
  assert.match(styles, /teacher-metrics-grid\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(styles, /teacher-metrics-grid \.pending-count\{[^}]*font-family:"Noto Naskh Arabic",Amiri,serif!important/);
  assert.doesNotMatch(home, /pending-zero-visual|pending-zero-text/, 'teacher pending zero stays plain, accessible text without a decorative badge');
});
