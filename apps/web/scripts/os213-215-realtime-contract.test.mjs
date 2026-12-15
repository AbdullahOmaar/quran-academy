import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const sync = readFileSync(new URL('../src/lib/sync.tsx', import.meta.url), 'utf8');

test('live Mushaf transport uses a private per-session Broadcast channel', () => {
  assert.match(sync, /lesson:\$\{sessionId\}:quran-position/);
  assert.match(sync, /config: \{ private: true, broadcast: \{ ack: true, self: false \} \}/);
  assert.match(sync, /\.on\('broadcast', \{ event: 'quran-position' \}/);
});

test('live position payload is stable-reference based and validated', () => {
  assert.match(sync, /wordId: string/);
  assert.match(sync, /validateQuranPosition\(position\)/);
  assert.match(sync, /Number\.isSafeInteger\(position\.surahId\)/);
  assert.match(sync, /Number\.isSafeInteger\(position\.ayahNumber\)/);
  assert.match(sync, /Number\.isSafeInteger\(position\.sequence\)/);
  assert.match(sync, /payload\.sessionId !== sessionId/);
});

test('broadcast requires an authenticated user and a server acknowledgement', () => {
  assert.match(sync, /supabase\.auth\.getUser\(\)/);
  assert.match(sync, /result === 'ok'/);
  assert.match(sync, /removeChannel\(channel\)/);
});
