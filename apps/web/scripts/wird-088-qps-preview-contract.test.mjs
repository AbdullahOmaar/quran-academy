import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
const i18n = read('../src/i18n.ts')
const app = read('../src/App.tsx')
const main = read('../src/main.tsx')
const previewHtml = read('../qps-preview.html')
const preview = read('../src/qps-preview.tsx')
const browser = read('./qps-locale-browser.mjs')
const workflow = read('../../../.github/workflows/typescript-build.yml')
const packageJson = JSON.parse(read('../package.json'))
const vite = read('../vite.config.ts')

test('production language remains strictly Arabic and English', () => {
  assert.match(i18n, /export type Language\s*=\s*'ar'\s*\|\s*'en'/)
  assert.match(i18n, /export type TestLanguage\s*=\s*Language\s*\|\s*'qps'/)
  assert.match(i18n, /translateTestLocale\('qps'|language!=='qps'/)
  assert.doesNotMatch(app, /qps|TestLanguage|translateTestLocale/)
  assert.doesNotMatch(main, /qps-preview|TestLanguage|translateTestLocale/)
})

test('the isolated browser entry renders the complete typed dictionary through the test-only helper', () => {
  assert.match(previewHtml, /noindex,nofollow/)
  assert.match(previewHtml, /src="\/src\/qps-preview\.tsx"/)
  assert.match(preview, /Object\.keys\(translations\.en\)\s+as TranslationKey\[\]/)
  assert.match(preview, /translateTestLocale\('qps', key\)/)
  assert.match(preview, /data-qps-entry="true"/)
  assert.match(preview, /data-qps-value="true"/)
  assert.doesNotMatch(previewHtml + preview, /localStorage|sessionStorage|ward-language-v1|setItem\(/)
})

test('the browser proof checks every key, bracketed output, both viewports and production-build exclusion', () => {
  assert.match(browser, /widths\s*=\s*\[390,\s*1440\]/)
  assert.match(browser, /data-qps-entry/)
  assert.match(browser, /data-qps-total/)
  assert.match(browser, /startsWith\('［'\)/)
  assert.match(browser, /endsWith\('］'\)/)
  assert.match(browser, /scrollWidth/)
  assert.match(browser, /qps-preview\.html/)
  assert.match(browser, /pageerror/)
  assert.match(browser, /qps-locale-browser\.json/)
})

test('exact-head CI runs the qps browser proof and uploads its evidence', () => {
  assert.match(packageJson.scripts.check, /wird-088-qps-preview-contract\.test\.mjs/)
  assert.match(workflow, /node --check scripts\/qps-locale-browser\.mjs/)
  assert.match(workflow, /node scripts\/qps-locale-browser\.mjs/)
  assert.match(workflow, /apps\/web\/artifacts\/qps-locale-browser\//)
  assert.doesNotMatch(vite, /qps-preview/)
})
