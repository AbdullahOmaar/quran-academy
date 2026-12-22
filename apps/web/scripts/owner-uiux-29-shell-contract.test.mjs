import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const app = read('../src/App.tsx')
const shell = read('../src/styles/02-role-overviews-and-shell.css')
const overlays = read('../src/styles/04-social-learning-and-bottom-sheets.css')
const release = read('../src/components/ReleaseHealth.tsx')
const brand = read('../src/components/InternalBrand.tsx')
const languagePicker = read('../src/components/LanguagePicker.tsx')
test('internal app bar carries the Wird brand and keeps the three approved controls',()=>{
 assert.match(app,/className="app-topbar"><Link to=\{roleHomes\[user\.role\]\} className="brand app-topbar-brand"/)
 assert.match(app,/className="top-avatar top-avatar-button"/)
 assert.match(app,/className="notification-wrap"/)
 assert.match(app,/className="top-translate-toggle"/)
 assert.doesNotMatch(app,/top-date|topbar-greeting/)
})
test('language control opens an explicit Arabic/English choice instead of toggling on click',()=>{
 assert.match(app,/className="notification-popover language-popover"/)
 assert.match(app,/setLanguage\('ar'\)/)
 assert.match(app,/setLanguage\('en'\)/)
 assert.match(app,/aria-pressed=\{language==='ar'\}/)
})
test('admin drawer keeps a public-safe static status without version or diagnostic details',()=>{\n assert.match(app,/<ReleaseHealth enabled=\\{user\\.role==='admin'\\}\\/>/)\n assert.match(release,/className=\\"drawer-release-status\\"/)\n assert.match(release,/position:'static'/)\n assert.doesNotMatch(release,/version\\.json|release\\.version|release\\.sha|Supabase|backend|unknown/)\n})
test('notification surface stays compact and anchored instead of covering the full mobile width',()=>{
 assert.match(overlays,/\.app-shell \.notification-popover/)
 assert.match(shell,/\.app-topbar-brand/)
})
test('role-specific quick access remains available on login',()=>{
 for(const label of ['دخول سريع كـ الطالب','دخول سريع كـ المعلم','دخول سريع كـ الأدمن'])assert.ok(app.includes(label))
})
