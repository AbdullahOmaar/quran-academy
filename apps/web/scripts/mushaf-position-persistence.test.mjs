import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { readLocalMushafPosition, restoreMushafPosition, writeLocalMushafPosition } from '../src/lib/mushaf-position-persistence.mjs'

function memoryStorage() {
  const values = new Map()
  return {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key),
  }
}

const validWord = 'hafs:2:4:7'

test('remote checkpoint restores the same word after local cache is removed and page is reloaded', async () => {
  const storage = memoryStorage()
  assert.equal(writeLocalMushafPosition(storage, 'session-a', { pageNumber: 22, wordId: validWord }), true)
  storage.removeItem('wird-mushaf-position-v2:session-a')
  let remoteReads = 0
  const restored = await restoreMushafPosition('session-a', storage, async sessionId => {
    remoteReads++
    assert.equal(sessionId, 'session-a')
    return { pageNumber: 22, wordId: validWord, sequence: 9, isVisible: true }
  })
  assert.equal(remoteReads, 1)
  assert.deepEqual(restored, { pageNumber: 22, wordId: validWord, sequence: 9, isVisible: true, source: 'remote' })
})

test('remote checkpoint is authoritative over a stale local page and word', async () => {
  const storage = memoryStorage()
  writeLocalMushafPosition(storage, 'session-a', { pageNumber: 22, wordId: validWord })
  const restored = await restoreMushafPosition('session-a', storage, async () => ({
    pageNumber: 23, wordId: 'hafs:3:1:2', sequence: 10, isVisible: true,
  }))
  assert.equal(restored.source, 'remote')
  assert.equal(restored.pageNumber, 23)
  assert.equal(restored.wordId, 'hafs:3:1:2')
})

test('local position is only an offline fallback when remote read fails or has no row', async () => {
  const storage = memoryStorage()
  writeLocalMushafPosition(storage, 'session-a', { pageNumber: 22, wordId: validWord })
  const failed = await restoreMushafPosition('session-a', storage, async () => { throw new Error('offline') })
  const empty = await restoreMushafPosition('session-a', storage, async () => null)
  assert.equal(failed.source, 'local')
  assert.equal(empty.source, 'local')
  assert.equal(failed.wordId, validWord)
  assert.equal(empty.pageNumber, 22)
})

test('invalid pages and word IDs are ignored; local positions are session-scoped', async () => {
  const storage = memoryStorage()
  assert.equal(writeLocalMushafPosition(storage, 'session-a', { pageNumber: 605, wordId: validWord }), false)
  assert.equal(writeLocalMushafPosition(storage, 'session-a', { pageNumber: 22, wordId: 'fake:2:4:7' }), false)
  storage.setItem('wird-mushaf-position-v2:session-a', JSON.stringify({ pageNumber: 0, wordId: validWord }))
  assert.equal(readLocalMushafPosition(storage, 'session-a'), null)
  writeLocalMushafPosition(storage, 'session-a', { pageNumber: 22, wordId: validWord })
  assert.equal(readLocalMushafPosition(storage, 'session-b'), null)
  const invalidRemote = await restoreMushafPosition('session-a', storage, async () => ({
    pageNumber: 700, wordId: 'fake:2:4:7', sequence: 3, isVisible: true,
  }))
  assert.equal(invalidRemote.source, 'local')
  assert.equal(invalidRemote.pageNumber, 22)
})

test('component uses the tested restore path and persists locally only after cloud acknowledgement', () => {
  const component = readFileSync(new URL('../src/LiveMushafPanel.tsx', import.meta.url), 'utf8')
  assert.match(component, /await saveMushafPositionCheckpoint/)
  assert.match(component, /restoreMushafPosition\(sessionId, localStorage, loadMushafPositionCheckpoint\)/)
  assert.match(component, /writeLocalMushafPosition\(localStorage, sessionId/)
})
