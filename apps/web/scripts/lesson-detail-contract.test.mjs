import test from 'node:test';
import { readStyleSource } from './style-source.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const sessionUtils=readFileSync(new URL('../src/lib/session-utils.ts',import.meta.url),'utf8');
const app=readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8')+'\n'+sessionUtils;
const styles=readStyleSource();
const sync=readFileSync(new URL('../src/lib/sync.tsx',import.meta.url),'utf8');
const migration=readFileSync(new URL('../../../supabase/migrations/20261216001638_session_meeting_join_eligibility.sql',import.meta.url),'utf8');
const migrationTest=readFileSync(new URL('../../../supabase/tests/os209_meeting_join_eligibility.sql',import.meta.url),'utf8');
const schemaWorkflow=readFileSync(new URL('../../../.github/workflows/database-schema.yml',import.meta.url),'utf8');

test('dedicated student and teacher lesson routes are nested under their persistent role shells',()=>{
 for (const role of ['student','teacher']) {
  const start=app.indexOf('<Route path="/'+role+'"');
  const end=start<0?-1:app.indexOf('</Route>',start);
  const layout=start<0||end<0?'':app.slice(start,end);
  assert.ok(layout.includes('path="session/:sessionId"'),'Missing nested '+role+' lesson route');
 }
 assert.match(app,/personReferenceMatches\(session\.teacher/);
 assert.match(app,/personReferenceMatches\(session\.student/);
});
test('upcoming-session ordering uses the canonical persisted UTC timestamps from Supabase',()=>{
 assert.match(sessionUtils,/startsAt\?:string;endsAt\?:string/);
 assert.match(sessionUtils,/const persisted=Date\.parse\(session\.startsAt\|\|''\)/);
 assert.match(sessionUtils,/const persisted=Date\.parse\(session\.endsAt\|\|''\)/);
 assert.match(sync,/startsAt:s\.starts_at,endsAt:s\.ends_at/);
 assert.match(app,/date:sessionDate,time:sessionTime,startsAt,endsAt,duration:Number\(sessionDuration\)/);
 assert.match(app,/time:request\.proposedTime,startsAt,endsAt\}:s/);
 assert.match(sessionUtils,/session\.status==='planned'\?start>now:start<=now&&end>now/);
});
test('class lists link into the dedicated role-specific lesson page',()=>{
 assert.ok(app.includes('to={\`/student/session/\${s.id}\`}'));
 assert.ok(app.includes('to={\`/teacher/session/\${s.id}\`}'));
});
test('lesson join action uses role-aware copy and server eligibility',()=>{
 const start=app.indexOf('function SessionDetailPage');
 const end=app.indexOf('export default function App()',start);
 assert.ok(start>=0&&end>start);
 const page=app.slice(start,end);
 assert.match(sessionUtils,/export function meetingJoinLabel\(\)/);
 assert.match(sessionUtils,/export function canJoinSession\(session:SessionRecord,verification:/);
 assert.match(page,/verifyAcademySessionMeetingJoin\(session\.id\)/);
 assert.match(page,/meetingJoinLabel\(\)/);
assert.match(page,/meetingStateLabel\(session,meetingVerification,isAdmin\)/);
assert.match(page,/const canJoin=!isAdmin&&canJoinSession\(session,meetingVerification\)/);
 assert.match(page,/href=\{meetingVerification\.joinUrl/);
 assert.doesNotMatch(page,/href=\{[^}]*session\.meetingUrl/);
 assert.match(page,/meeting-provider-chip/);
 assert.match(sync,/rpc\('academy_session_meeting_join_eligibility'/);
 assert.doesNotMatch(sync,/select\('[^']*meeting_url[^']*'\)/);
 assert.match(sync,/meetingUrl:''/);
 assert.match(migration,/statement_timestamp\(\)/i);
 assert.match(migration,/auth\.uid\(\)/);
 assert.match(migration,/meeting_provider/);
});
test('meeting eligibility maps Auth users to exact active academy student/teacher memberships',()=>{
 assert.match(migration,/v_user_id uuid := \(select auth\.uid\(\)\)/i);
 assert.match(migration,/join quran_academy\.academy_memberships m/i);
 assert.match(migration,/st\.id = v_session\.student_id/i);
 assert.match(migration,/t\.id = v_session\.teacher_id/i);
 assert.match(migration,/m\.user_id = v_user_id/i);
 assert.match(migration,/m\.is_active = true/i);
 assert.match(migration,/m\.role = 'student'/i);
 assert.match(migration,/m\.role = 'teacher'/i);
 assert.doesNotMatch(migration,/auth\.uid\(\)\s+is distinct from v_session\./i);
 assert.match(migrationTest,/assigned student must receive/i);
 assert.match(migrationTest,/assigned teacher must receive/i);
 assert.match(migrationTest,/unassigned teacher must not learn/i);
 assert.match(migrationTest,/unrelated student must not learn/i);
 assert.match(migrationTest,/admin must not receive/i);
 assert.match(migrationTest,/join URL must remain hidden/i);
 assert.match(migrationTest,/provider\/host mismatch/i);
 assert.match(schemaWorkflow,/supabase\/tests\/os209_meeting_join_eligibility\.sql/);
});
test('student gets teacher assessment and homework while teacher gets existing workflow controls',()=>{
 assert.match(app,/تقييم المعلم والواجب/);
 assert.match(app,/Assigned homework/);
 assert.match(app,/TeacherQuickActions teacherName=\{user\.name\}/);
});
test('lesson page collapses to one column on mobile',()=>{
 assert.match(styles,/\.lesson-detail-grid\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
 assert.match(styles,/@media\(max-width:700px\)\{\.lesson-detail-grid\{grid-template-columns:minmax\(0,1fr\)\}/);
});

test('teacher attendance and recitation forms are separate closed-by-default Bottom Sheets',()=>{
 const start=app.indexOf('function TeacherQuickActions(');
 const end=app.indexOf('function TeacherPage(',start);
 const actions=app.slice(start,end);
 assert.ok(actions.includes("open={activeSheet==='attendance'}"));
 assert.ok(actions.includes("open={activeSheet==='recitation'}"));
 assert.ok(actions.includes('setActiveSheet(activeSheet==='));
 assert.ok(styles.includes('.lesson-bottom-sheet[open]{position:fixed'));
 assert.ok(styles.includes('max-height:85dvh;overflow-y:auto;overscroll-behavior:contain'));
});
test('admin can inspect a session through a read-only nested detail route',()=>{
 const start=app.indexOf('<Route path="/admin"');
 const end=start<0?-1:app.indexOf('</Route>',start);
 const layout=start<0||end<0?'':app.slice(start,end);
 assert.ok(layout.includes('path="session/:sessionId"'),'Missing nested admin session detail route');
 assert.ok(app.includes('/admin/session/'),'Admin session list must link to its detail view');
 const startPage=app.indexOf('function SessionDetailPage');
 const endPage=app.indexOf('function SessionDetailRoute',startPage);
 const page=app.slice(startPage,endPage);
 assert.match(page,/const isAdmin=user\.role==='admin'/);
 assert.match(page,/const canJoin=!isAdmin&&canJoinSession\(session,meetingVerification\)/);
 assert.match(page,/Administrators can monitor meeting status but cannot join the class\./);
 assert.match(page,/سجل الحضور والتقييمات/);
 assert.match(page,/isAdmin\?<section className="lesson-detail-card"/);
 assert.ok(page.includes("to={isAdmin?'/admin?tab=sessions'"));
 assert.ok(app.includes("user.role==='admin'?'/admin?tab=sessions'"));
});
test('group session detail aggregates per-student server session IDs without a parallel participant table',()=>{
 const start=app.indexOf('function SessionDetailPage');
 const end=app.indexOf('function SessionDetailRoute',start);
 const page=app.slice(start,end);
 assert.match(page,/const sessionIds=new Set\(\[session\.id,\.\.\.Object\.values\(session\.syncSessionIds\|\|\{\}\)\]\)/);
 assert.match(page,/sessionIds\.has\(a\.sessionId\)/);
 assert.match(app,/const syncSessionIds=Object\.fromEntries\(studentIds\.map\(\(studentId,index\)=>\[studentId,index===0\?sessionId:crypto\.randomUUID\(\)\]\)\)/);
 assert.match(app,/enqueueAcademyOperation\('session\.schedule',syncSessionIds\[studentId\]/);
});

test('attendance and recitation only become locally visible after trusted worker application',()=>{
 const start=app.indexOf('function TeacherQuickActions(');
 const end=app.indexOf('function TeacherPage(',start);
 const actions=app.slice(start,end);
 assert.match(sync,/export async function waitForAcademyOperation/);
 assert.match(sync,/from\('offline_operations'\)/);
 assert.match(sync,/data\?\.status === 'applied' \|\| data\?\.status === 'synced'/);
 assert.match(sync,/data\?\.status === 'failed' \|\| data\?\.status === 'conflict'/);
 const attendance=actions.slice(actions.indexOf('async function saveAttendance()'),actions.indexOf('async function saveRecitation()'));
 assert.match(attendance,/if\(!operationId\)/);
 assert.match(attendance,/await waitForAcademyOperation\(operationId\)/);
 assert.ok(attendance.indexOf("receipt.status!=='applied'")<attendance.indexOf('setAttendance(rows=>'));
 const recitation=actions.slice(actions.indexOf('async function saveRecitation()'),actions.indexOf('const attendanceSheet='));
 assert.match(recitation,/if\(!operationId\)/);
 assert.match(recitation,/await waitForAcademyOperation\(operationId\)/);
 assert.ok(recitation.indexOf("receipt.status!=='applied'")<recitation.indexOf('setAssessments(rows=>'));
 assert.ok(recitation.indexOf("receipt.status!=='applied'")<recitation.indexOf('setWirdEntries(rows=>'));
});
test('recitation captures four independent 1-5 scores, a required teacher note, and optional homework without sample passage values',()=>{
 const start=app.indexOf('function TeacherQuickActions(');
 const end=app.indexOf('function TeacherPage(',start);
 const actions=app.slice(start,end);
 for(const field of ['memorization','tajweed','fluency','focus']) {
  assert.match(actions,new RegExp('set'+field[0].toUpperCase()+field.slice(1)+'\\(e.target.value\\)'));
  assert.match(actions,new RegExp(field+':scores\\.'+field));
 }
 assert.match(actions,/Teacher note \(required\)/);
 assert.match(actions,/Homework \(optional\)/);
 assert.match(actions,/!note\.trim\(\)/);
 assert.match(actions,/required\/>/);
 assert.match(actions,/useState\(''\),\[range,setRange\]=useState\(''\)/);
 assert.doesNotMatch(actions,/useState\('سورة البقرة'\)|useState\('الآيات 1 – 5'\)/);
 assert.match(actions,/homework:homework\.trim\(\)/);
 assert.match(actions,/setRecitationFeedback\(\{status:'applied'/);
});
