import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import test from 'node:test'
import { DEFAULTS, QvpEngine, wasmUrl } from '@quran.ws/engine'

const dataDir = resolve(process.cwd(), 'public/quran/hafs')
const engine = await QvpEngine.init(new Uint8Array(await readFile(wasmUrl)))
const validHafsWordId = /^hafs:(?:[1-9]|[1-9]\d|10\d|11[0-4]):[1-9]\d{0,2}:[1-9]\d{0,2}$/

test('the pinned Quran.ws engine initializes at the exact installed version', () => {
  assert.equal(engine.version(), '0.11.0')
})

test('all 604 same-origin Hafs page vectors and word sidecars are present', async () => {
  const files = await readdir(dataDir)
  assert.equal(files.filter(name => /^\d{3}\.qvp$/.test(name)).length, 604)
  assert.equal(files.filter(name => /^\d{3}\.words\.json$/.test(name)).length, 604)
  const version = JSON.parse(await readFile(resolve(dataDir, 'VERSION.json'), 'utf8'))
  assert.equal(version.version, '0.8.0')
  assert.equal(version.archive_sha256, '025b4b5dd008b35e23e1f409482283068783eb4e40909ea748770b3c28a79b3e')
  assert.equal(version.pages, 604)
})

test('all 604 Hafs pages expose exact word keys and matching Arabic sidecar text', async () => {
  for (let pageNo = 1; pageNo <= 604; pageNo++) {
    const file = String(pageNo).padStart(3, '0')
    const page = engine.loadPage(new Uint8Array(await readFile(resolve(dataDir, `${file}.qvp`))))
    try {
      const words = JSON.parse(await readFile(resolve(dataDir, `${file}.words.json`), 'utf8'))
      assert.equal(page.nWords, Object.keys(words).length, `page ${pageNo} word count`)
      for (let index = 0; index < page.nWords; index++) {
        const key = page.wordKey(index)
        assert.match(key, /^\d{1,3}:\d{1,3}:\d{1,3}$/)
        assert.match(`hafs:${key}`, validHafsWordId)
        assert.ok(words[key]?.rasm_uthmani?.trim(), `page ${pageNo} word ${key} must map to actual Quran text`)
        assert.match(words[key].rasm_uthmani, /[\u0600-\u06FF]/, `page ${pageNo} word ${key} must contain Arabic text`)
      }
    } finally { page.free() }
  }
})


test('390px viewport word hit-testing returns the exact tapped Quran word', async () => {
  const page = engine.loadPage(new Uint8Array(await readFile(resolve(dataDir, '001.qvp'))))
  try {
    page.layout({ viewportW: 390, viewportH: 480, padTop: 12, padBottom: 12, padLeft: 8, padRight: 8, lineSpacing: 1, fillHeight: false, surahFrames: true, maxAspectSlack: DEFAULTS.ASPECT_SLACK, reflow: null })
    const bounds = page.wordBoundsView(0)
    const hit = page.hitTestView((bounds.x0 + bounds.x1) / 2, (bounds.y0 + bounds.y1) / 2, { maxDistance: 7 })
    assert.equal(hit?.word, 0)
    assert.equal(hit?.wordKey, page.wordKey(0))
  } finally { page.free() }
})
