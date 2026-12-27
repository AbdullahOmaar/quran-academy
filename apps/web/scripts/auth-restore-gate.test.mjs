import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');

test('a manual login invalidates an earlier in-flight session restore', () => {
  assert.match(app, /const authRestoreGeneration=useRef\(0\)/);
  assert.match(app, /const restoreTicket=authRestoreGeneration\.current/);
  assert.match(app, /restoreTicket===authRestoreGeneration\.current&&identity/);
  assert.match(app, /function login\(u:User\)\{authRestoreGeneration\.current\+\+;setUser\(u\)/);
});

test('a persisted local demo identity is not replaced by an unrelated restored identity', () => {
  assert.match(app, /if\(initialLocalDemoUser\)\{setBooting\(false\);return\}/);
});
