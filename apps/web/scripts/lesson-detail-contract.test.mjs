import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app=readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8');
const styles=readFileSync(new URL('../src/styles.css',import.meta.url),'utf8');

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
test('lesson detail never renders an unverified meeting URL',()=>{
 const start=app.indexOf('function SessionDetailPage');
 const end=app.indexOf('export default function App()',start);
 assert.ok(start>=0&&end>start);
 const page=app.slice(start,end);
 assert.doesNotMatch(page,/href=\{[^}]*meetingUrl/);
 assert.match(page,/server-unverified meeting link is never exposed/i);
 assert.match(page,/سيظهر رابط الانضمام بعد التحقق من إتاحته/);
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
