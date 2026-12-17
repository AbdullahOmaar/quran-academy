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

test('reader requires a verified corpus and shows a safe coming-soon state without raw transport errors', () => {
  assert.match(reader, /caller must supply a verified, licensed, riwayah-specific word corpus/);
  assert.match(reader, /feature-coming-soon/);
  assert.match(reader, /role="status"/);
  assert.match(reader, /connection !== 'SUBSCRIBED'/);
  assert.doesNotMatch(reader, /cause\.message|message \|\|/);
  assert.doesNotMatch(reader, /role="alert"/);
  assert.ok(reader.indexOf('await broadcastAcademyQuranPosition') < reader.indexOf('onSelectWord?.(word)'), 'the selected word is committed to the parent only after server acknowledgement');
});

test('lesson pages show the shared Mushaf readiness state without exposing unverified Quran text', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(app, /const LiveMushafPanel = lazy\(\(\) => import\('\.\/LiveMushafPanel'\)\)/);
  assert.match(app, /<Suspense fallback=\{<p className="form-hint">/);
  assert.match(app, /<LiveMushafPanel sessionId=\{session\.id\} role=\{isTeacher\?'teacher':'student'\} words=\{\[\]\}\/>/);
  assert.match(reader, /caller must supply a verified, licensed, riwayah-specific word corpus/);
  assert.match(reader, /role="status"/);
  assert.match(app, /!isAdmin&&<Suspense/);
});


test('approved corpus contract supports riwayah metadata and page-aware same-page following', () => {
  assert.match(reader, /QuranRiwayahCode = 'hafs' \| 'warsh' \| 'qaloon'/);
  assert.match(reader, /DEFAULT_QURAN_RIWAYAH: QuranRiwayahCode = 'hafs'/);
  assert.match(reader, /corpus\.riwayahCode === selectedRiwayah/);
  assert.match(reader, /crypto\.subtle\.digest\('SHA-256'/);\n  assert.match(reader, /corpus\.dataChecksum/);\n  assert.match(reader, /corpus\.sourceChecksum/);
  assert.match(reader, /corpus\.attribution\.trim\(\)/);
  assert.match(reader, /corpus\.sourceUrl\.startsWith\('https:\/\/'\)/);
  assert.match(reader, /renderTajweedWord\(word\)/);
  assert.match(reader, /data-tajweed-rule=\{segment\.rule\}/);
  assert.match(reader, /Number\.isSafeInteger\(word\.pageNumber\)/);
  assert.match(reader, /pageNumber: word\.pageNumber/);
  assert.match(reader, /visibleWords\.map\(word/);
  assert.match(reader, /ward-mushaf-position-v1/);
  assert.match(reader, /changePage = \(direction: -1 \| 1\)/);
});
