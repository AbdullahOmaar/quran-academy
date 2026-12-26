import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const register = readFileSync(new URL('../../../docs/research/open-quran-view-license-register-2026-12-17.md', import.meta.url), 'utf8')
const reader = readFileSync(new URL('../src/LiveMushafPanel.tsx', import.meta.url), 'utf8')
const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
const sync = readFileSync(new URL('../src/lib/sync.tsx', import.meta.url), 'utf8')
const dataScript = readFileSync(new URL('../scripts/sync-quran-ws-data.mjs', import.meta.url), 'utf8')
const migration = readFileSync(new URL('../../../supabase/migrations/20261217142442_quran_ws_embedded_mushaf.sql', import.meta.url), 'utf8')

test('the former open-quran-view data packs remain excluded and are not inferred to be MIT', () => {
  assert.ok(register.includes('previous `open-quran-view` package and its data packs remain excluded'))
  assert.ok(register.includes('CC BY 3.0 plus Tanzil terms'))
  assert.ok(register.includes('BLOCKED-SOURCE-LICENSE'))
  assert.ok(register.includes('KFGQPC Hafs V30 TTF'))
})

test('the exact Quran.ws npm engine and Hafs archive versions, rights and hashes are registered', () => {
  assert.ok(register.includes('@quran.ws/engine@0.11.0'))
  assert.ok(register.includes('3b65c408c4e97c8ad852379669a29c41fb121503'))
  assert.ok(register.includes('sha512-qwMN/7TnX4ZVFY1UB/sNpn1eWrhZqR7sGPTyQxm4my7g7xdbLavLr7p9kDn4bT4ozfkEu6sN1HYCgMRN2eJnKw=='))
  assert.ok(register.includes('quran-engine-pages-hafs-kfgqpc@0.8.0'))
  assert.ok(register.includes('025b4b5dd008b35e23e1f409482283068783eb4e40909ea748770b3c28a79b3e'))
  assert.ok(register.includes('attribution waiver inside a product'))
  assert.ok(register.includes('websites and software worldwide'))
  assert.ok(register.includes('`.qvp` page vectors, `.words.json` sidecars, `atlas.qva`'))
})

test('build verifies archive and every included asset before copying only approved data and licence notices', () => {
  assert.match(dataScript, /ARCHIVE_SHA256/)
  assert.match(dataScript, /archiveHash !== ARCHIVE_SHA256/)
  assert.match(dataScript, /manifest\.source_version !== 'v2\.0\.1'/)
  assert.match(dataScript, /pages\.length !== 604 \|\| words\.length !== 604/)
  assert.match(dataScript, /per-file digest mismatch/)
  assert.match(dataScript, /quran-ws-engine-0\.11\.0-LICENSE\.txt/)
  assert.match(dataScript, /quran-ws-CC-BY-4\.0\.txt/)
  assert.match(reader, /fetch\(`\/quran\/hafs\/\$\{file\}\.qvp`/)
  assert.match(reader, /fetch\(`\/quran\/hafs\/\$\{file\}\.words\.json`/)
  assert.doesNotMatch(reader, /cdn\.quran\.ws|quran\.ws\/api/)
})

test('teacher/student transport is private, authenticated, session-scoped and role-restricted', () => {
  assert.match(sync, /supabase\.auth\.getUser\(\)/)
  assert.match(sync, /config: \{ private: true, broadcast: \{ ack: true, self: false \} \}/)
  assert.match(sync, /payload\.sessionId !== sessionId/)
  assert.match(sync, /if \(result === 'ok'\) resolve\(\)/)
  assert.match(reader, /role !== 'teacher'/)
  assert.match(reader, /position\.sequence <= latestSequenceRef\.current/)
  assert.match(migration, /wird_quran_mushaf_channel_read/)
  assert.match(migration, /wird_quran_mushaf_channel_teacher_publish/)
  assert.match(migration, /private\.quran_mushaf_topic_access/)
  assert.match(app, /<LiveMushafPanel user=\{user\} session=\{session\}\/>/)
  assert.match(reader, /const \{ id: sessionId, teacherId, status: sessionStatus \} = session/)
})

test('the Quran.ws engine maps actual sidecar words to stable page-local word keys', () => {
  assert.match(reader, /page\.wordKey\(index\)/)
  assert.match(reader, /words\[key\]\?\.rasm_uthmani/)
  assert.match(reader, /validWordId/)
  assert.match(reader, /hafs:\$\{key\}/)
})
