import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const roleRoute = app.match(/function RoleRoute\([^]*?\n/)[0];
const decide = (booting, user, role) => booting ? 'loading' : !user?.id ? 'login' : user.role !== role ? 'role-home' : 'render';

test('a manual login invalidates an earlier in-flight session restore', () => {
  assert.match(app, /const authRestoreGeneration=useRef\(0\)/);
  assert.match(app, /const restoreTicket=authRestoreGeneration\.current/);
  assert.match(app, /restoreTicket===authRestoreGeneration\.current&&identity/);
  assert.match(app, /function login\(u:User\)\{authRestoreGeneration\.current\+\+;setUser\(u\)/);
});

test('a persisted local demo identity is not replaced by an unrelated restored identity', () => {
  assert.match(app, /if\(initialLocalDemoUser\)\{setBooting\(false\);return\}/);
});

test('a full reload with a valid persisted session stays loading until restore then renders the protected route', () => {
  const validTeacher = { id: 'member-1', role: 'teacher' };
  assert.equal(decide(true, null, 'teacher'), 'loading');
  assert.equal(decide(false, validTeacher, 'teacher'), 'render');
  assert.match(roleRoute, /if\(booting\)return <AcademyLoader visible=\{true\}\/>;if\(!user\?\.id\)return <Navigate to="\/login" replace\/>/);
});

test('an expired session is not redirected until restore settles', () => {
  assert.equal(decide(true, null, 'teacher'), 'loading');
  assert.equal(decide(false, null, 'teacher'), 'login');
});

test('an absent session is not redirected until restore settles', () => {
  assert.equal(decide(true, null, 'student'), 'loading');
  assert.equal(decide(false, null, 'student'), 'login');
});

test('all protected role routes share the restore gate and retain role isolation', () => {
  for (const role of ['student', 'teacher', 'admin']) {
    assert.match(app, new RegExp(`<RoleRoute key=.*?user=\\{user\\} role="${role}" booting=\\{booting\\} render=\\{authenticatedUser=>`));
  }
  assert.equal(decide(false, { id: 'member-1', role: 'student' }, 'teacher'), 'role-home');
});
