import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
const live = readFileSync(new URL('./live-production-readiness.mjs', import.meta.url), 'utf8')
const devFixture = readFileSync(new URL('./wird-091-quick-access-390.mjs', import.meta.url), 'utf8')

test('quick-access demo accounts are only rendered in Vite development mode', () => {
  assert.match(app, /import\.meta\.env\.DEV\s*&&\s*demoMode\s*&&\s*import\.meta\.env\.VITE_ACADEMY_DEMO_ACCESS\?\.trim\(\)\s*===\s*'true'/)
})

test('production readiness fails if any quick-access account leaks onto login', () => {
  assert.match(live, /loginQuickAccessCount = await page\.locator\('\.demo-access'\)\.count\(\)/)
  assert.match(live, /process\.env\.LIVE_EXPECT_NO_DEMO_ACCESS === 'true' && loginQuickAccessCount !== 0/)
  assert.match(live, /visible: loginQuickAccessCount > 0/)
})

test('production login visual proof asserts hidden demo access and retained authentication', () => {
  assert.match(devFixture, /page\.locator\('\.demo-access'\)/)
  assert.match(devFixture, /quickAccessVisible/)
  assert.match(devFixture, /quickAccessButtons!==0/)
  assert.match(devFixture, /page\.locator\('form\.login-card'\)/)
  assert.match(devFixture, /production login isolation; demo quick access hidden/)
  assert.doesNotMatch(devFixture, /Expected exactly three quick-access role buttons/)
  assert.doesNotMatch(devFixture, /document\.querySelector\('\.login-card form'\)/)
})


test('PR preview and post-merge production each verify hidden demo accounts at both widths', () => {
  const preview = readFileSync(new URL('./login-production-privacy-390-1440.mjs', import.meta.url), 'utf8')
  const workflow = readFileSync(new URL('../../../.github/workflows/live-production-role-mushaf.yml', import.meta.url), 'utf8')
  assert.match(preview, /demoAccessCount !== 0/)
  assert.match(preview, /\{ width: 390, height: 844 \}/)
  assert.match(preview, /\{ width: 1440, height: 1000 \}/)
  assert.match(workflow, /Verify PR preview login hides development accounts/)
  assert.match(workflow, /LIVE_EXPECT_NO_DEMO_ACCESS: \$\{\{ github\.event_name == 'workflow_run' \}\}/)
})
