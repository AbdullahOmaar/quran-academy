import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import test from 'node:test'

const root = resolve(process.cwd(), '..', '..')
const migration = await readFile(resolve(root, 'supabase/migrations/20261217142442_quran_ws_embedded_mushaf.sql'), 'utf8')
const refinement = await readFile(resolve(root, 'supabase/migrations/20261217143506_quran_ws_checkpoint_policy_refine.sql'), 'utf8')
const invokerFix = await readFile(resolve(root, 'supabase/migrations/20261217143745_quran_ws_student_rls_invoker_fix.sql'), 'utf8')
const wordRangeFix = await readFile(resolve(root, 'supabase/migrations/20261217144208_quran_ws_word_id_range_fix.sql'), 'utf8')
const sqlTest = await readFile(resolve(root, 'supabase/tests/wird_090_quran_ws_reader_rls.sql'), 'utf8')
const sync = await readFile(resolve(root, 'apps/web/src/lib/sync.tsx'), 'utf8')
const reader = await readFile(resolve(root, 'apps/web/src/LiveMushafPanel.tsx'), 'utf8')

test('private channel read is limited to the session student and assigned teacher', () => {
  assert.match(migration, /wird_quran_mushaf_channel_read[\s\S]*?for select to authenticated/)
  assert.match(migration, /private\.quran_mushaf_topic_access\(\(select realtime\.topic\(\)\), false\)/)
  assert.match(migration, /s\.id::text = split_part\(target_topic, ':', 2\)/)
  assert.match(invokerFix, /from quran_academy\.students st/)
  assert.match(invokerFix, /m\.role = 'student'/)
  assert.match(invokerFix, /m\.role = 'teacher'/)
  assert.match(invokerFix, /not allow_publish or s\.status in \('planned', 'active'\)/)
  assert.match(migration, /m\.user_id = \(select auth\.uid\(\)\)/)
})

test('only the assigned teacher can publish; student publishing and cross-student channels are denied', () => {
  assert.match(migration, /wird_quran_mushaf_channel_teacher_publish[\s\S]*?for insert to authenticated/)
  assert.match(migration, /private\.quran_mushaf_topic_access\(\(select realtime\.topic\(\)\), true\)/)
  assert.match(invokerFix, /from quran_academy\.students st/)
  assert.match(invokerFix, /m\.role = 'student'/)
  assert.match(invokerFix, /m\.role = 'teacher'/)
  assert.match(invokerFix, /not allow_publish or s\.status in \('planned', 'active'\)/)
  assert.match(migration, /not allow_publish/)
  assert.match(migration, /or exists \(/)
  assert.match(sqlTest, /student A read student B checkpoint/)
  assert.match(sqlTest, /student B read student A checkpoint/)
  assert.match(sqlTest, /guardian read student A checkpoint/)
  assert.match(sqlTest, /guardian read student B checkpoint/)
  assert.match(sqlTest, /student A inserted a teacher-owned checkpoint/)
  assert.match(sqlTest, /student B modified a teacher-owned checkpoint/)
  assert.match(sqlTest, /teacher A cannot update own checkpoint/)
  assert.match(sqlTest, /teacher B cannot update own checkpoint/)
  assert.match(sqlTest, /student B modified a teacher-owned checkpoint/)
  assert.match(sqlTest, /teacher A modified student B checkpoint/)
  assert.match(sqlTest, /teacher B read student A checkpoint/)
  assert.match(sqlTest, /private Realtime read policy is missing/)
  assert.match(sqlTest, /teacher-only Realtime publish policy is missing/)
  assert.doesNotMatch(sqlTest, /private\.quran_mushaf_topic_access\(/)
})

test('Hafs word references accept only the 114 real surahs in both UI and database', () => {
  const readerPattern = reader.match(/const validWordId = \(wordId: string\) => \/(.+?)\/\.test\(wordId\)/)?.[1]
  const syncPattern = sync.match(/input\.wordId!==undefined&&!\/(.+?)\/\.test\(input\.wordId\)/)?.[1]
  assert.ok(readerPattern, 'reader word validator is present')
  assert.ok(syncPattern, 'checkpoint word validator is present')
  for (const pattern of [readerPattern, syncPattern]) {
    const validator = new RegExp(pattern)
    assert.ok(validator.test('hafs:1:1:1'))
    assert.ok(validator.test('hafs:114:286:6'))
    assert.ok(!validator.test('hafs:115:1:1'))
    assert.ok(!validator.test('hafs:0:1:1'))
  }
  assert.match(wordRangeFix, /10\[0-9\]\|11\[0-4\]/)
  assert.match(wordRangeFix, /mushaf_position_word_id_check/)
})

test('checkpoint RLS and payload persistence remain session-scoped and word/page-aware', () => {
  assert.match(migration, /add column if not exists page_number smallint/)
  assert.match(migration, /add column if not exists word_id text/)
  assert.match(migration, /add column if not exists riwayah_code text not null default 'hafs'/)
  assert.match(migration, /wird_mushaf_checkpoint_read[\s\S]*?private\.quran_mushaf_topic_access/)
  assert.match(refinement, /wird_mushaf_checkpoint_teacher_insert[\s\S]*?for insert to authenticated/)
  assert.match(refinement, /wird_mushaf_checkpoint_teacher_update[\s\S]*?for update to authenticated/)
  assert.doesNotMatch(refinement, /for all to authenticated/)
  assert.match(refinement, /private\.quran_mushaf_topic_access\([^;]*?true\)/)
  assert.match(refinement, /not allow_publish or s\.status in \('planned', 'active'\)/)
  assert.match(invokerFix, /security invoker/)
  assert.match(invokerFix, /from quran_academy\.students st/)
  assert.doesNotMatch(invokerFix, /private\.is_student_self|grant usage on schema private/i)
  assert.doesNotMatch(refinement, /for delete to authenticated|for all to authenticated/)
  assert.match(sync, /word_id:input\.wordId\?\?null/)
  assert.match(sync, /page_number:input\.pageNumber\?\?null/)
  assert.match(reader, /await saveMushafPositionCheckpoint/)
  assert.match(reader, /await broadcastAcademyQuranPosition\(position\)/)
})
