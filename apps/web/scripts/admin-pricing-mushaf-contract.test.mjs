import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const plans = readFileSync(new URL('../src/PlansAdmin.tsx', import.meta.url), 'utf8')
const mushaf = readFileSync(new URL('../src/LiveMushafPanel.tsx', import.meta.url), 'utf8')
const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')

test('new admin packages are drafts and the editor cannot activate public prices', () => {
  assert.match(plans, /isActive:false/)
  assert.match(plans, /isActive:draft\.id\?draft\.isActive:false/)
  assert.match(plans, /checked=\{draft\.isActive\} disabled/)
  assert.match(plans, /اعتماد المالك/)
  assert.doesNotMatch(plans, /onChange=\{e=>set\('isActive',e\.target\.checked\)\}/)
  assert.match(plans, /saveAcademyPlan/)
  assert.match(plans, /loadAcademyPlans/)
})

test('lesson reader remains corpus-gated and never invents Quran text or word segmentation', () => {
  assert.match(mushaf, /corpus\?\.approved/)
  assert.match(mushaf, /sourceName/)
  assert.match(mushaf, /sourceVersion/)
  assert.match(mushaf, /checksum/)
  assert.match(mushaf, /license/)
  assert.match(mushaf, /\^\[a-f0-9\]\{64\}\$/)
  assert.match(mushaf, /words\.length/)
  assert.match(mushaf, /قريبًا/)
  assert.match(mushaf, /No placeholder Quran text/)
  assert.doesNotMatch(mushaf, /split\(\s*['"]\s*['"]\s*\)/)
})

test('approved word selection exposes accessible highlight metadata and role-aware live sync', () => {
  assert.match(mushaf, /aria-pressed=\{selectedId === word\.id\}/)
  assert.match(mushaf, /aria-current=\{selectedId === word\.id \? 'true' : undefined\}/)
  assert.match(mushaf, /data-word-id=\{word\.id\}/)
  assert.match(mushaf, /data-surah-id=\{word\.surahId\}/)
  assert.match(mushaf, /data-ayah-number=\{word\.ayahNumber\}/)
  assert.match(mushaf, /broadcastAcademyQuranPosition/)
  assert.match(mushaf, /subscribeAcademyQuranPosition/)
  assert.match(app, /<LiveMushafPanel sessionId=\{session\.id\} role=\{isTeacher\?'teacher':'student'\} words=\{\[\]\} \/>/)
})
