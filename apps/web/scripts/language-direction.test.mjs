import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
const styles = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8')
const i18n = readFileSync(new URL('../src/i18n.ts', import.meta.url), 'utf8')

test('language preference is restored and applied to the full document', () => {
  assert.match(app, /useState<Language>\(readLanguage\)/)
  assert.match(app, /document\.documentElement\.lang=language/)
  assert.match(app, /document\.documentElement\.dir=direction/)
  assert.match(app, /document\.body\.dir=direction/)
  assert.match(app, /localStorage\.setItem\('ward-language-v1',language\)/)
  assert.match(i18n, /localStorage\.getItem\('ward-language-v1'\)/)
})

test('English direction overrides the legacy RTL shell rules without changing app-bar control order', () => {
  assert.match(styles, /html\[dir="ltr"\] \.app-shell \.app-main/)
  assert.match(styles, /html\[dir="ltr"\] \.app-shell \.sidebar/)
  assert.match(styles, /html\[dir="ltr"\] \.app-shell \.top-actions \{ flex-direction:row/)
  assert.match(app, /className="top-actions"><Link/)
})

test('the language control switches both ways without a route reload', () => {
  assert.match(app, /setLanguage\(value=>value==='ar'\?'en':'ar'\)/)
  assert.match(app, /className="top-translate-toggle"/)
})

test('English LTR anchors the desktop drawer to the left and slides it in from the left on mobile', () => {
  assert.match(styles, /:root\\[dir="ltr"\\] #academy-drawer\\.sidebar \\{[\\s\\S]*?left:0!important;[\\s\\S]*?right:auto!important;/)
  assert.match(styles, /transform:translate3d\\(-110%,0,0\\)!important/)
  assert.match(styles, /:root\\[dir="ltr"\\] \\.app-main \\{ margin-right:0!important; margin-left:255px!important;/)
})

test('English app shell translates shared drawer and greeting labels', () => {
  assert.match(app, /t\('common\.mainMenu'\)/)
  assert.match(app, /t\('common\.preferences'\)/)
  assert.match(app, /t\('common\.profile'\)/)
  assert.match(app, /t\('common\.welcome'\)/)
})
