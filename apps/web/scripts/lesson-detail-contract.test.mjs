import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');

test('teacher and student have role-scoped dedicated lesson routes', () => {
  assert.match(app, /\/student\/session\/:sessionId/);
  assert.match(app, /\/teacher\/session\/:sessionId/);
  assert.match(app, /personReferenceMatches\(session\.teacher/);
  assert.match(app, /personReferenceMatches\(session\.student/);
});

test('student and teacher class lists navigate to the dedicated lesson page', () => {
  assert.match(app, /to=\{\`\/student\/session\/\$\{s\.id\}\`\}/);
  assert.match(app, /to=\{\`\/teacher\/session\/\$\{s\.id\}\`\}/);
});

test('lesson detail never renders a meeting URL or an unverified join action', () => {
  const start = app.indexOf('function SessionDetailPage');
  const end = app.indexOf('export default function App()', start);
  assert.ok(start >= 0 && end > start, 'SessionDetailPage component exists');
  const page = app.slice(start, end);
  assert.doesNotMatch(page, /href=\{[^}]*meetingUrl/);
  assert.match(page, /server-unverified meeting link is never exposed/i);
  assert.match(page, /سيظهر رابط الانضمام بعد التحقق من إتاحته/);
});

test('lesson page shows teacher assessment/homework to student and teacher controls to teacher', () => {
  assert.match(app, /تقييم المعلم والواجب/);
  assert.match(app, /Assigned homework/);
  assert.match(app, /TeacherQuickActions teacherName=\{user\.name\}/);
});

test('lesson details have a single-column mobile layout', () => {
  assert.match(styles, /\.lesson-detail-grid\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(styles, /@media\(max-width:700px\)\{\.lesson-detail-grid\{grid-template-columns:minmax\(0,1fr\)\}/);
});
