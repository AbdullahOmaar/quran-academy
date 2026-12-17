import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
const publicSections = readFileSync(new URL('../src/PublicSiteSections.tsx', import.meta.url), 'utf8')
const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))

test('public FAQ, inquiry and plans are split into a lazy public-only chunk', () => {
  for (const component of ['PublicFaq', 'PublicInquirySection', 'PublicPlans']) {
    assert.match(app, new RegExp(`const ${component} = lazy\\(\\(\\) => import\\('./PublicSiteSections'\\)`))
  }
  assert.doesNotMatch(app, /import\\s+\\{[^}]*Public(?:Faq|Plans|InquirySection)[^}]*\\}\\s+from\\s+['"]\\.\\/PublicSiteSections['"]/)
  assert.match(publicSections, /loadAcademyPlans\\(true\\)/)
  assert.match(publicSections, /Plans and prices are managed directly by the academy/)
  assert.match(packageJson.scripts.check, /node --test scripts\\/bundle-splitting-contract\\.test\\.mjs/)
})

test('lazy public module is not eagerly imported by the application shell', () => {
  const staticImports = app.split('\\n').filter(line => /^import\\s/.test(line))
  assert.equal(staticImports.some(line => line.includes('PublicSiteSections')), false)
  assert.match(app, /<Suspense[\\s\\S]*<PublicPlans\\s*\\/>/)
})
