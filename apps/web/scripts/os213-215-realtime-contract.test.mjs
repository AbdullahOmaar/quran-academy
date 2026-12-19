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

test('student can recover teacher position from the RLS-protected persisted checkpoint when realtime is unavailable', () => {
  const reader = readFileSync(new URL('../src/LiveMushafPanel.tsx', import.meta.url), 'utf8');
  assert.match(reader, /setInterval\(\(\) => void refreshCheckpoint\(\), 2000\)/);
  assert.match(reader, /loadMushafPositionCheckpoint\(sessionId\)/);
  assert.match(reader, /connection === 'POLLING'/);
  assert.match(reader, /if \(connection === 'SUBSCRIBED'\) \{[\s\S]*?await broadcastAcademyQuranPosition\(position\)/);
});

test('live Mushaf proof requires the owner-designated disposable session, never an arbitrary active session', () => {
  const liveProof = readFileSync(new URL('./live-mushaf-390.mjs', import.meta.url), 'utf8');
  assert.match(liveProof, /process\.env\.LIVE_DEMO_MUSHAF_SESSION_ID\?\.trim\(\)/);
  assert.match(liveProof, /requestedSessionId\s*\?\s*shared\.find/);
  assert.match(liveProof, /const required = \[[^\]]*LIVE_DEMO_MUSHAF_SESSION_ID/);
  assert.match(liveProof, /const requestedSessionId = process\.env\.LIVE_DEMO_MUSHAF_SESSION_ID\?\.trim\(\)/);
  assert.match(liveProof, /requestedSessionId\s*\?\s*shared\.find[\s\S]*?: null/);
});

test('broadcast requires an authenticated user and a server acknowledgement', () => {
  assert.match(sync, /supabase\.auth\.getUser\(\)/);
  assert.match(sync, /result === 'ok'/);
  assert.match(sync, /removeChannel\(channel\)/);
});

test('live Mushaf sync proof selects a fresh word even when a prior run already persisted the first word',()=>{
 const liveProof=readFileSync(new URL('./live-mushaf-390.mjs',import.meta.url),'utf8');
 assert.match(liveProof,/const targetIndex = hitpoints\.findIndex\(point => point\.id !== before\.selectedWordId\)/);
 assert.match(liveProof,/for \(let index = 0; index < targetIndex; index\+\+\) await stage\.press\('ArrowLeft'\)/);
 assert.match(liveProof,/No different Quran word is available for a repeatable teacher sync proof/);
});

test('two-account live proof disconnects only the student, advances teacher checkpoint, then verifies recovery', () => {
  const liveProof = readFileSync(new URL('./live-mushaf-390.mjs', import.meta.url), 'utf8');
  assert.match(liveProof, /contexts\.student\.setOffline\(true\)/);
  assert.match(liveProof, /contexts\.student\.setOffline\(false\)/);
  assert.match(liveProof, /studentOfflineState\.selectedWordId === offlineTarget\.id/);
  assert.match(liveProof, /student did not recover the newer server checkpoint after reconnect/i);
  assert.match(liveProof, /offlineReconnect: \{ studentWentOffline: true/);
});
