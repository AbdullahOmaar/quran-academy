import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const reader = readFileSync(new URL('../src/LiveMushafPanel.tsx', import.meta.url), 'utf8');

test('teacher reader selects verified word IDs and broadcasts position', () => {
  assert.match(reader, /role: 'teacher' \| 'student'/);
  assert.match(reader, /broadcastAcademyQuranPosition\(\{ sessionId, wordId: word\.id/);
  assert.match(reader, /onClick=\{\(\) => void chooseWord\(word\)\}/);
  assert.match(reader, /role !== 'teacher'/);
});

test('student reader follows only newer teacher positions', () => {
  assert.match(reader, /position\.sequence <= latestSequence\.current/);
  assert.match(reader, /if \(role === 'student'\) setSelectedId\(position\.wordId\)/);
  assert.match(reader, /remoteWord &&/);
});

test('reader requires a verified caller-supplied corpus and surfaces transport errors', () => {
  assert.match(reader, /caller must supply a verified, licensed, riwayah-specific word corpus/);
  assert.match(reader, /role="alert"/);
  assert.match(reader, /connection !== 'SUBSCRIBED'/);
});

test('lesson detail mounts the live Mushaf only for authenticated non-demo UUID sessions', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(app, /import LiveMushafPanel from '\.\/LiveMushafPanel'/);
  assert.match(app, /isAcademyAuthConfigured\(\) && !isAcademyDemoMode\(\)/);
  assert.match(app, /<LiveMushafPanel sessionId=\{session\.id\} role=\{isTeacher\?'teacher':'student'\} words=\{\[\]\}\/>/);
});
