import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app=readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8');
const styles=readFileSync(new URL('../src/styles.css',import.meta.url),'utf8');
const sync=readFileSync(new URL('../src/lib/sync.tsx',import.meta.url),'utf8');
const migration=readFileSync(new URL('../../../supabase/migrations/20261215080000_session_meeting_join_eligibility.sql',import.meta.url),'utf8');

test('dedicated student and teacher lesson routes are role-scoped',()=>{
 assert.ok(app.includes('path="/student/session/:sessionId"'));
 assert.ok(app.includes('path="/teacher/session/:sessionId"'));
 assert.match(app,/personReferenceMatches\(session\.teacher/);
 assert.match(app,/personReferenceMatches\(session\.student/);
});
test('class lists link into the dedicated role-specific lesson page',()=>{
 assert.ok(app.includes('to={\`/student/session/\${s.id}\`}'));
 assert.ok(app.includes('to={\`/teacher/session/\${s.id}\`}'));
});
test('lesson join action is provider-specific and requires server eligibility',()=>{
 const start=app.indexOf('function SessionDetailPage');
 const end=app.indexOf('export default function App()',start);
 assert.ok(start>=0&&end>start);
 const page=app.slice(start,end);
 assert.match(app,/function meetingJoinLabel\(provider\?:'zoom'\|'meet'\)/);
 assert.match(app,/function canJoinSession\(session:SessionRecord,verification:/);
 assert.match(page,/verifyAcademySessionMeetingJoin\(session\.id\)/);
 assert.match(page,/meetingJoinLabel\(meetingVerification\.provider/);
 assert.match(page,/href=\{meetingVerification\.joinUrl/);
 assert.doesNotMatch(page,/href=\{[^}]*session\.meetingUrl/);
 assert.match(page,/meeting-link-preview/);
 assert.match(sync,/rpc\('academy_session_meeting_join_eligibility'/);
 assert.doesNotMatch(sync,/select\('[^']*meeting_url[^']*'\)/);
 assert.match(sync,/meetingUrl:''/);
 assert.match(migration,/statement_timestamp\(\)/i);
 assert.match(migration,/auth\.uid\(\)/);
 assert.match(migration,/meeting_provider/);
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
