import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const migration = readFileSync(new URL('../../../supabase/migrations/20261215030000_os213_215_live_mushaf.sql', import.meta.url), 'utf8');

test('word corpus uses deterministic riwayah/surah/ayah/word identity and provenance', () => {
  assert.match(migration, /primary key \(riwayah_code, surah_id, ayah_number, word_index\)/);
  assert.match(migration, /unique \(word_id\)/);
  assert.match(migration, /source_checksum ~ '\^\[a-f0-9\]\{64\}\$'/);
  assert.match(migration, /license text not null/);
  assert.match(migration, /references quran_academy\.quran_ayahs/);
});

test('private Realtime receive is limited to assigned student or exact assigned teacher', () => {
  assert.match(migration, /on realtime\.messages for select to authenticated/);
  assert.match(migration, /private\.is_student_self\(s\.academy_id, s\.student_id\)/);
  assert.match(migration, /t\.id = s\.teacher_id/);
  assert.match(migration, /m\.user_id = \(select auth\.uid\(\)\)/);
  assert.match(migration, /m\.is_active and m\.role = 'teacher'/);
});

test('only the assigned active teacher can publish; students are receive-only', () => {
  assert.match(migration, /on realtime\.messages for insert to authenticated/);
  assert.match(migration, /s\.status = 'active'/);
  assert.match(migration, /m\.is_active and m\.role = 'teacher'/);
  assert.doesNotMatch(migration, /for all to authenticated/);
});
