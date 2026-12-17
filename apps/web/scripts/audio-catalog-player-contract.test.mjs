import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const page = readFileSync(new URL('../src/LearningModulesPage.tsx', import.meta.url), 'utf8')
const sync = readFileSync(new URL('../src/lib/sync.tsx', import.meta.url), 'utf8') + '\n' + readFileSync(new URL('../src/lib/sync-learning.ts', import.meta.url), 'utf8')
const migration = readFileSync(new URL('../../../supabase/migrations/20261214050000_loop1304_learning_modules.sql', import.meta.url), 'utf8')

test('audio catalogue loads canonical surah and active riwayah metadata', () => {
  assert.match(sync, /select\('id,academy_id,title,reciter,surah_id,riwayah_code,audio_url,duration_seconds,source_name,license_note,is_published'\)/)
  assert.match(sync, /from\('quran_surahs'\)\.select\('id,name_ar,ayah_count'\)/)
  assert.match(sync, /from\('riwayat'\)\.select\('code,name_ar,name_en'\)\.eq\('is_active',true\)/)
  assert.match(page, /audioOptions\.surahs\.map/)
  assert.match(page, /audioOptions\.riwayat\.map/)
})

test('catalogue writes require HTTPS and source plus permission provenance', () => {
  assert.match(sync, /url\.protocol!=='https:'/)
  assert.match(sync, /!input\.sourceName\.trim\(\)\|\|!input\.licenseNote\.trim\(\)/)
  assert.match(sync, /surah_id:input\.surahId,riwayah_code:input\.riwayahCode/)
  assert.match(page, /type="url"/)
  assert.match(page, /required\/><\/Field><Field label=\{ar\('الترخيص \/ الإذن'/)
})

test('catalogue remains academy-scoped, published-only for members, and admin-managed', () => {
  assert.match(migration, /recitation_audio_member_read[\s\S]*using \(is_published and exists\(select 1 from quran_academy\.academy_memberships/)
  assert.match(migration, /recitation_audio_admin_write[\s\S]*private\.is_academy_admin\(academy_id\)/)
  assert.match(sync, /\.eq\('academy_id',academyId\)/)
})

test('listening queue has explicit controls, no autoplay, and account/academy-scoped resume', () => {
  assert.match(page, /wird-audio-progress:\$\{user\.id\}:\$\{selectedAudio\.academyId\|\|'demo'\}:\$\{selectedAudio\.id\}/)
  assert.match(page, /onTimeUpdate=\{saveAudioProgress\}/)
  assert.match(page, /onPause=\{saveAudioProgress\}/)
  assert.match(page, /onEnded=\{\(\)=>moveAudio\(1\)\}/)
  assert.match(page, /onClick=\{\(\)=>moveAudio\(-1\)\}/)
  assert.match(page, /onClick=\{\(\)=>moveAudio\(1\)\}/)
  assert.match(page, /<audio controls[^>]*preload="metadata"/)
  assert.doesNotMatch(page, /autoPlay/)
  assert.match(page, /void player\.play\(\)\.catch/)
  assert.match(page, /audioPlayerRef\.current\?\.pause\(\);setSelectedAudioId\(''\)/)
})
