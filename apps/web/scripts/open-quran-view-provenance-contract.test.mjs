import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const register = readFileSync(new URL('../../../docs/research/open-quran-view-license-register-2026-12-17.md', import.meta.url), 'utf8')
const reader = readFileSync(new URL('../src/LiveMushafPanel.tsx', import.meta.url), 'utf8')
const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
const sync = readFileSync(new URL('../src/lib/sync.tsx', import.meta.url), 'utf8')

test('open-quran-view MIT notice is scoped to code and never treated as a data licence', () => {
  assert.match(register, /MIT; retain copyright and permission notice/)
  assert.match(register, /excludes Quran text, page layout/i)
  assert.match(register, /CC BY 3\.0 plus Tanzil terms/)
  assert.match(register, /CC BY 4\.0/)
  assert.match(register, /KFGQPC EULA/)
  assert.match(register, /SIL Open Font License 1\.1/)
  assert.match(register, /Unverified\/all rights reserved/i)
})

test('no restricted or unverified Quran data/font pack is imported by the reader', () => {
  assert.match(register, /Not imported in this batch/)
  assert.match(register, /BLOCKED-SOURCE-LICENSE/)
  assert.match(register, /No Quran text, page map, tajweed annotations, restricted font, or unverified decorative font is introduced/)
  assert.match(reader, /corpus\?\.approved/)
  assert.match(reader, /crypto\.subtle\.digest\('SHA-256'/)
  assert.match(reader, /corpus\.dataChecksum/)
  assert.match(reader, /corpus\.sourceChecksum/)
  assert.match(reader, /corpus\.attribution\.trim\(\)/)
  assert.match(reader, /corpus\.sourceUrl\.startsWith\('https:\/\/'\)/)
  assert.match(app, /<LiveMushafPanel sessionId=\{session\.id\} role=\{isTeacher\?'teacher':'student'\} words=\{\[\]\}\/>/)
})

test('teacher/student transport stays private, authenticated, same-session and acknowledgement based', () => {
  assert.match(sync, /supabase\.auth\.getUser\(\)/)
  assert.match(sync, /config: \{ private: true, broadcast: \{ ack: true, self: false \} \}/)
  assert.match(sync, /payload\.sessionId !== sessionId/)
  assert.match(sync, /if \(result === 'ok'\) resolve\(\)/)
  assert.match(reader, /role !== 'teacher'/)
  assert.match(reader, /position\.sequence <= latestSequence\.current/)
  assert.ok(reader.indexOf('await broadcastAcademyQuranPosition') < reader.indexOf('onSelectWord?.(word)'))
})

test('word-level tajweed ranges are interpreted as codepoint offsets without editing source text', () => {
  assert.match(reader, /const chars = Array\.from\(word\.text\)/)
  assert.match(reader, /chars\.slice\(i, end\)\.join\(''\)/)
  assert.match(reader, /data-tajweed-rule=\{segment\.rule\}/)
})
