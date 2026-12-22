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
const theme = read('../public/internal-nusuk-theme.css')
const notifications = read('../src/components/NotificationPopover.tsx')

test('internal app bar carries the Wird brand and keeps the three approved controls',()=>{
 assert.match(app,/<InternalBrand to=\{roleHomes\[user\.role\]\}/)
 assert.match(brand,/className="brand app-topbar-brand"/)\n assert.match(brand,/aria-label=\{`وِرد أكاديمي \$\{label\}`\}/)
 assert.match(brand,/aria-label=\{\x60وِرد أكاديمي — \$\{label\}\x60\}/)
 assert.match(theme,/#root \.app-shell \.app-topbar \.app-topbar-brand b\{color:#f8f6f0!important\}/)
 assert.match(app,/className="top-avatar top-avatar-button"/)
 assert.match(app,/className="notification-wrap"/)
 assert.match(languagePicker,/className="top-translate-toggle"/)
 assert.doesNotMatch(app,/top-date|topbar-greeting/)
})
test('language control opens an explicit Arabic/English choice instead of toggling on click',()=>{
 assert.match(app,/LanguagePicker language=\{language\} setLanguage=\{setLanguage\}/)
 assert.match(languagePicker,/className="notification-popover language-popover"/)
 assert.match(languagePicker,/setLanguage\('ar'\)/)
 assert.match(languagePicker,/setLanguage\('en'\)/)
 assert.match(languagePicker,/aria-pressed=\{language==='ar'\}/)
 assert.match(languagePicker,/aria-pressed=\{language==='en'\}/)
})
test('admin drawer keeps a public-safe static status without version or diagnostic details',()=>{
 assert.match(app,/<ReleaseHealth enabled=\{user\.role==='admin'\}\/>/)
 assert.match(release,/className="drawer-release-status"/)
 assert.match(release,/position:'static'/)
 assert.doesNotMatch(release,/version\.json|release\.version|release\.sha|Supabase|backend|unknown/)
})
test('notification surface stays compact and anchored instead of covering the full mobile width',()=>{
 assert.match(notifications,/createPortal\(/)
 assert.match(notifications,/getBoundingClientRect\(\)/)
 assert.match(notifications,/position:'fixed'/)
 assert.match(notifications,/window\.innerWidth-width-12/)
})
test('role-specific quick access remains available on login',()=>{
 for(const label of ['دخول سريع كـ الطالب','دخول سريع كـ المعلم','دخول سريع كـ الأدمن'])assert.ok(app.includes(label))
})
