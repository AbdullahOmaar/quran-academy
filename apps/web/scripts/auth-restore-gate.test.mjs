import test from 'node:test';
import assert from 'node:assert/strict';
import { createAuthRestoreGate } from '../src/lib/auth-restore-gate.js';

test('a manual login invalidates an earlier in-flight session restore', () => {
  const gate = createAuthRestoreGate();
  const pendingRestore = gate.begin();

  gate.invalidate();

  assert.equal(gate.isCurrent(pendingRestore), false);
  const nextRestore = gate.begin();
  assert.equal(gate.isCurrent(nextRestore), true);
});

test('a restore ticket remains valid until a newer login supersedes it', () => {
  const gate = createAuthRestoreGate();
  const pendingRestore = gate.begin();

  assert.equal(gate.isCurrent(pendingRestore), true);
  assert.equal(gate.isCurrent(gate.begin()), true);
});
