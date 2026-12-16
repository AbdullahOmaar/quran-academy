import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { inspectI18nSource, validateLocaleKeys } from './i18n-key-parity.mjs'

const source=fs.readFileSync(new URL('../src/i18n.ts',import.meta.url),'utf8')

test('Arabic and English dictionaries exactly match the typed translation-key union',()=>{
  const result=inspectI18nSource(source)
  assert.equal(validateLocaleKeys(result),true)
  assert.ok(result.keys.length>50)
})

test('missing and extra locale keys fail the CI parity validator',()=>{
  const base={keys:['nav.home','nav.profile'],locales:{ar:['nav.home','nav.profile'],en:['nav.home','nav.profile']}}
  assert.equal(validateLocaleKeys(base),true)
  assert.throws(()=>validateLocaleKeys({...base,locales:{...base.locales,en:['nav.home']}}),/en missing: nav.profile/)
  assert.throws(()=>validateLocaleKeys({...base,locales:{...base.locales,ar:['nav.home','nav.profile','nav.legacy']}}),/ar extra: nav.legacy/)
})

test('test-only pseudo locale can be generated from keys without adding production UI components',()=>{
  const {keys}=inspectI18nSource(source)
  const qps=Object.fromEntries(keys.map(key=>[key,'⟦'+key+'⟧']))
  assert.deepEqual(Object.keys(qps).sort(),[...keys].sort())
  assert.equal(qps['nav.overview'],'⟦nav.overview⟧')
})
