import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const decisionSource = app.match(/const resolveAuthRoute=\(booting,user,role\)=>[^;]+;/)?.[0];
assert.ok(decisionSource, 'App must expose its pure route decision to the contract test');
const resolveAuthRoute = vm.runInNewContext(`(${decisionSource.slice('const resolveAuthRoute='.length, -1)})`);

test('a manual login invalidates an earlier in-flight session restore', () => {
  assert.match(app, /const authRestoreGeneration=useRef\(0\)/);
  assert.match(app, /const restoreTicket=authRestoreGeneration\.current/);
  assert.match(app, /restoreTicket===authRestoreGeneration\.current&&identity/);
  assert.match(app, /function login\(u:User\)\{authRestoreGeneration\.current\+\+;setUser\(u\)/);
});

test('a persisted local demo identity is not replaced by an unrelated restored identity', () => {
  assert.match(app, /if\(initialLocalDemoUser\)\{setBooting\(false\);return\}/);
});

test('a full reload with a valid persisted session waits for restore before rendering a protected route', () => {
  const identity = { id: 'member-1', role: 'teacher' };
  assert.equal(resolveAuthRoute(true, null, 'teacher'), 'loading');
  assert.equal(resolveAuthRoute(false, identity, 'teacher'), 'render');
});

test('an expired session waits for restore, then redirects to login', () => {
  assert.equal(resolveAuthRoute(true, null, 'teacher'), 'loading');
  assert.equal(resolveAuthRoute(false, null, 'teacher'), 'login');
});

test('an absent session waits for restore, then redirects to login', () => {
  assert.equal(resolveAuthRoute(true, null, 'student'), 'loading');
  assert.equal(resolveAuthRoute(false, null, 'student'), 'login');
});

test('all protected role routes share the restore gate and retain role isolation', () => {
  for (const role of ['student', 'teacher', 'admin']) {
    assert.match(app, new RegExp(`<RoleRoute key=.*?user=\\{user\\} role="${role}" booting=\\{booting\\}`));
  }
  assert.equal(resolveAuthRoute(false, { id: 'member-1', role: 'student' }, 'teacher'), 'role-home');
  assert.match(app, /if\(routeDecision==='loading'\)return <AcademyLoader visible=\{true\}\/>/);
});
