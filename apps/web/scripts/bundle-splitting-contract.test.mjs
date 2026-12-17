import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
const publicSections = readFileSync(new URL('../src/PublicSiteSections.tsx', import.meta.url), 'utf8')
const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))

test('public FAQ, inquiry and plans are split into a lazy public-only chunk', () => {
  for (const component of ['PublicFaq', 'PublicInquirySection', 'PublicPlans']) {
    assert.ok(app.includes(`const ${component} = lazy(() => import('./PublicSiteSections')`), component + ' must load lazily')
  }
  const staticImports = app.split('\n').filter(line => /^import\s/.test(line))
  assert.equal(staticImports.some(line => line.includes('PublicSiteSections')), false)
  assert.ok(publicSections.includes('loadAcademyPlans(true)'))
  assert.ok(publicSections.includes('Plans and prices are managed directly by the academy'))
  assert.ok(packageJson.scripts.check.includes('scripts/bundle-splitting-contract.test.mjs'))
})

test('lazy public module stays behind the existing Suspense boundary', () => {
  assert.ok(app.includes('<Suspense'))
  assert.ok(app.includes('<PublicPlans/>'))
})
