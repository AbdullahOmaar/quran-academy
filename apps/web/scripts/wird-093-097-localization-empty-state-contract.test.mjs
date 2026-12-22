import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const matrix = readFileSync(new URL('./localization-matrix.mjs', import.meta.url), 'utf8')
const allowlist = JSON.parse(readFileSync(new URL('./localization-visible-english-allowlist.json', import.meta.url), 'utf8'))
const languageDirection = readFileSync(new URL('./language-direction.test.mjs', import.meta.url), 'utf8')
const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8') + '\n' + readFileSync(new URL('../src/WirdEmpty.tsx', import.meta.url), 'utf8')
const releaseHealth = readFileSync(new URL('../src/components/ReleaseHealth.tsx', import.meta.url), 'utf8')
const i18n = readFileSync(new URL('../src/i18n.ts', import.meta.url), 'utf8')

test('WIRD-093 extracts visible Latin-script text from Arabic routes without hiding user content', () => {
  assert.match(matrix, /const visibleEnglish=async\(\)=>page\.evaluate/)
  assert.match(matrix, /if\(\/\[A-Za-z\]\{2,\}\/u\.test\(text\)&&!\/\^\(\?=.*\[A-Za-z\]\)\(\?=.*\[0-9٠-٩\]\)\[A-Za-z0-9٠-٩\]\{8,\}\$\/u\.test\(text\)\)values\.push/)
  const opaqueIdentifier = /^(?=.*[A-Za-z])(?=.*[0-9٠-٩])[A-Za-z0-9٠-٩]{8,}$/u
  assert.equal(opaqueIdentifier.test('٦٩٨٩aa٩f'), true)
  assert.equal(opaqueIdentifier.test('Save'), false)
  assert.equal(opaqueIdentifier.test('admin@ward.demo'), false)
  assert.match(matrix, /visibleEnglish:english/)
  assert.match(matrix, /visibleEnglishOnArabic/)
  assert.match(matrix, /unclassifiedEnglish=english\.filter/)
  assert.match(matrix, /topbar-username,\.drawer-username,\.topbar-greeting-name/)
  const englishScanner = matrix.split('const visibleEnglish=async()=>page.evaluate(()=>{')[1].split('const visibleStateAudit=async()=>page.evaluate(()=>{')[0]
  assert.match(englishScanner, /topbar-username,\.drawer-username,\.topbar-greeting-name/)
  assert.doesNotMatch(englishScanner, /student-profile-view-head h1/)
  assert.match(englishScanner, /fb-name-line/)
  assert.match(englishScanner, /fb-identity-main \.fb-name-line h2/)
  assert.match(englishScanner, /fb-identity-main \.profile-username/)
  assert.match(englishScanner, /Opaque IDs may mix Arabic-Indic digits and Latin hex/)
  assert.match(englishScanner, /\[A-Za-z0-9٠-٩\]\{8,\}/)
  const arabicScanner = matrix.split('const visibleArabic=async()=>page.evaluate((classification)=>{')[1].split('const visibleEnglish=async()=>page.evaluate(()=>{')[0]
  assert.match(arabicScanner, /classification\[text\]/)
  assert.match(matrix, /\},arabicClassification\);/)
  assert.doesNotMatch(arabicScanner, /topbar-greeting-name|student-profile-view-head h1/)
  assert.match(matrix, /englishClassification\[value\]/)
  assert.match(matrix, /WIRD-\[0-9٠-٩\]\+/)
  assert.match(matrix, /\[0-9٠-٩a-f\]\{8,\}/)
  assert.deepEqual(Object.keys(allowlist.classifications).sort(), ['Google Meet', 'Supabase', 'Zoom'])
  assert.deepEqual(Object.values(allowlist.classifications), ['brand_name', 'brand_name', 'brand_name'])
  assert.match(allowlist.purpose, /static interface labels must be translated/)
})

test('WIRD-094 verifies language preference after route navigation and full reload', () => {
  assert.match(matrix, /locale must survive navigation and a full document reload/)
  assert.match(matrix, /page\.goto\(origin\+role\.home\+'\?tab=calendar'/)
  assert.match(matrix, /page\.reload\(\{waitUntil:'domcontentloaded'\}\)/)
  assert.match(matrix, /localeAfterReload:after/)
  assert.match(i18n, /localStorage\.getItem\('ward-language-v1'\)/)
  assert.match(app, /document\.documentElement\.lang=language/)
  assert.match(app, /document\.body\.dir=direction/)
})

test('WIRD-095 empty states are named, described, accessible, and translated in both languages', () => {
  assert.match(matrix, /const visibleStateAudit=async\(\)=>page\.evaluate/)
  assert.match(matrix, /item\.role!=='status'\|\|!item\.title\|\|!item\.description/)
  assert.match(app, /function WirdEmpty\(\{title,desc\}/)
  assert.match(app, /localizeEmptyText\(language,title\)/)
  assert.match(i18n, /const emptyStateEnglish: Record<string, string>/)
  assert.match(languageDirection, /every literal Arabic Empty title and description has an English pair/)
})

test('WIRD-096 rejects raw backend/runtime errors and requires designed Coming soon copy', () => {
  assert.match(matrix, /const rawError=/)
  assert.match(matrix, /raw technical error/)
  assert.match(matrix, /feature-coming-soon/)
  assert.match(matrix, /Coming soon copy/)
  assert.match(app, /friendlyUiError/)
  assert.match(releaseHealth, /en\?'Static app OK':'الواجهة سليمة'/)
  assert.doesNotMatch(releaseHealth, /Supabase Functions: BLOCKED-OWNER|Supabase\/الوظائف: بانتظار قرار المالك/)
})

test('WIRD-097 preserves the existing 390px role, theme, drawer, and shell acceptance matrix', () => {
  assert.match(matrix, /width:390/)
  assert.match(matrix, /documentWidth>390/)
  assert.match(matrix, /openForms/)
  assert.match(matrix, /captureDrawer\(role\.key,lang,theme\)/)
  assert.match(matrix, /assertShell\(role\.key\+'\/calendar\/reload\/'/)
  assert.match(matrix, /emptyStateCount/)
})
