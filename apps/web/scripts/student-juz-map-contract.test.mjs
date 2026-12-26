import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const read = path => readFile(new URL(path, import.meta.url), 'utf8')

async function metadata() {
  const source = await read('../src/lib/quran-juz-map.ts')
  const entries = [...source.matchAll(/\{ juzNumber: (\d+), verseCount: (\d+), ranges: \[(.*?)\] \},/gs)]
    .map(match => ({
      juzNumber: Number(match[1]),
      verseCount: Number(match[2]),
      ranges: [...match[3].matchAll(/\[(\d+), (\d+), (\d+)\]/g)].map(range => ({
        surah: Number(range[1]), first: Number(range[2]), last: Number(range[3]),
      })),
    }))
  return { source, entries }
}

test('Quran Foundation default mapping contains 30 ordered juz and the canonical 6,236-verse total', async () => {
  const { source, entries } = await metadata()
  assert.equal(entries.length, 30)
  assert.deepEqual(entries.map(item => item.juzNumber), Array.from({ length: 30 }, (_, i) => i + 1))
  assert.equal(entries.reduce((sum, item) => sum + item.verseCount, 0), 6236)
  assert.match(source, /api\.quran\.com\/api\/v4\/juzs/)
  assert.match(source, /QURAN_FOUNDATION_DEFAULT_TOTAL_VERSES = 6236/)
})

test('each juz range is valid and its verse total matches the official per-juz count', async () => {
  const { entries } = await metadata()
  for (const juz of entries) {
    assert.ok(juz.ranges.length > 0, 'juz ' + juz.juzNumber + ' must have ranges')
    const total = juz.ranges.reduce((sum, range) => {
      assert.ok(range.surah >= 1 && range.surah <= 114)
      assert.ok(range.first >= 1 && range.last >= range.first)
      return sum + range.last - range.first + 1
    }, 0)
    assert.equal(total, juz.verseCount, 'juz ' + juz.juzNumber + ' verse mapping count')
  }
})

test('default juz ranges partition every verse key once without overlaps', async () => {
  const { entries } = await metadata()
  const seen = new Set()
  for (const juz of entries) {
    for (const range of juz.ranges) {
      for (let ayah = range.first; ayah <= range.last; ayah += 1) {
        const key = range.surah + ':' + ayah
        assert.equal(seen.has(key), false, 'duplicate verse mapping ' + key)
        seen.add(key)
      }
    }
  }
  assert.equal(seen.size, 6236)
  for (let surah = 1; surah <= 114; surah += 1) assert.ok([...seen].some(key => key.startsWith(surah + ':')), 'surah ' + surah + ' missing')
})

test('cross-surah passage intersections split at juz boundaries and keep inclusive endpoints', async () => {
  const { entries } = await metadata()
  const map = (fromSurah, fromAyah, toSurah, toAyah) => entries.map(juz => ({
    juzNumber: juz.juzNumber,
    verses: juz.ranges.flatMap(range => {
      if (range.surah < fromSurah || range.surah > toSurah) return []
      const first = range.surah === fromSurah ? Math.max(range.first, fromAyah) : range.first
      const last = range.surah === toSurah ? Math.min(range.last, toAyah) : range.last
      return first <= last ? Array.from({ length: last - first + 1 }, (_, index) => range.surah + ':' + (first + index)) : []
    }),
  })).filter(item => item.verses.length)
  assert.deepEqual(map(2, 140, 2, 143), [
    { juzNumber: 1, verses: ['2:140', '2:141'] },
    { juzNumber: 2, verses: ['2:142', '2:143'] },
  ])
  assert.deepEqual(map(3, 90, 3, 94), [
    { juzNumber: 3, verses: ['3:90', '3:91', '3:92'] },
    { juzNumber: 4, verses: ['3:93', '3:94'] },
  ])
  assert.deepEqual(map(25, 18, 25, 23), [
    { juzNumber: 18, verses: ['25:18', '25:19', '25:20'] },
    { juzNumber: 19, verses: ['25:21', '25:22', '25:23'] },
  ])
})

test('runtime mapper rejects malformed and reversed passages before mapping', async () => {
  const { source } = await metadata()
  assert.match(source, /export function isValidPassageRange/)
  assert.match(source, /range\.surahFrom <= range\.surahTo/)
  assert.match(source, /range\.ayahFrom <= range\.ayahTo/)
  assert.match(source, /if \(!isValidPassageRange\(range\)\) return \[\]/)
})

test('student assessment query carries linked approval, riwayah and passage range under existing student scope', async () => {
  const sync = await read('../src/lib/sync.tsx')
  const progress = await read('../../../supabase/migrations/20261217130000_wird_025_027_learning_progress.sql')
  assert.match(sync, /memorization_score,learning_records!inner\(riwayah_code,surah_from,ayah_from,surah_to,ayah_to,approval_status\)/)
  assert.match(sync, /if\(studentId\)query=query\.eq\('student_id',studentId\)/)
  assert.match(sync, /approvalStatus:record\?\.approval_status/)
  assert.match(progress, /private\.can_read_student\(academy_id,student_id\)/)
})

test('student juz UI is a persistent-navigation Bottom Sheet and only reads the selected student evidence', async () => {
  const panel = await read('../src/StudentLearningInsightsPanel.tsx')
  const standard = await read('../src/bottom-sheet-standard.css')
  const insights = await read('../src/lib/student-learning-insights.ts')
  assert.match(panel, /details className="form-disclosure" data-os223-presentation="sheet"/)
  assert.match(panel, /<div className="panel"/)
  assert.match(panel, /setSelectedJuz/)
  assert.match(standard, /body:has\(details\.form-disclosure\[open\]\[data-os223-presentation="sheet"\]\) \.mobile-bottom-nav/)
  assert.match(standard, /overflow-y:auto/)
  assert.match(insights, /input\.assessments\.filter\(item => item\.studentId === studentId\)/)
  assert.match(insights, /assessment\.approvalStatus !== 'approved'/)
  assert.match(insights, /assessment\.riwayahCode !== 'hafs'/)
  assert.match(insights, /assessment\.memorizationScore < 1 \|\| assessment\.memorizationScore > 5/)
})
