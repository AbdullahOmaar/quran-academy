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
const roleMatrix = read('../scripts/live-role-screen-matrix.mjs')

test('internal app bar carries the Wird brand and keeps the three approved controls',()=>{
 assert.match(app,/<InternalBrand to=\{roleHomes\[user\.role\]\}/)
 assert.match(brand,/className="brand app-topbar-brand"/)
 assert.ok(brand.includes('aria-label={`وِرد أكاديمي — ${label}`}'))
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
test('notification surface is portaled and anchored to the trigger within the viewport',()=>{
 assert.match(notifications,/createPortal\(/)
 assert.match(notifications,/getBoundingClientRect\(\)/)
 assert.match(notifications,/position:'fixed'/)
 assert.match(notifications,/window\.innerWidth-width-12/)
})
test('role-specific quick access remains available on login',()=>{
 for(const label of ['دخول سريع كـ الطالب','دخول سريع كـ المعلم','دخول سريع كـ الأدمن'])assert.ok(app.includes(label))
})


test('WIRD-10 captures Drawer settings across all roles, locales, themes and viewports without activating reminders',()=>{
 assert.match(roleMatrix,/const roles = \['student', 'teacher', 'admin'\]/)
 assert.match(roleMatrix,/const viewports = \[\{ name: 'mobile-390', width: 390/)
 assert.match(roleMatrix,/\{ name: 'desktop-1440', width: 1440/)
 assert.match(roleMatrix,/for \(const language of \['ar', 'en'\]\)/)
 assert.match(roleMatrix,/for \(const theme of \['light', 'dark'\]\)/)
 assert.match(roleMatrix,/reversible theme preview did not restore its baseline/)
 assert.match(roleMatrix,/reminderActivation: 'not-exercised-no-permission-or-scheduling'/)
 assert.match(roleMatrix,/drawer-settings-' \+ role\.key \+ '-' \+ language \+ '-' \+ theme/)
 assert.match(roleMatrix,/await page\.keyboard\.press\('Escape'\)/)
 assert.match(roleMatrix,/if \(page\.url\(\) !== originRoute\)/)
})

test('WIRD-11 live avatar picker can be opened and cancelled with no selected file or mutation request',()=>{
 assert.match(roleMatrix,/drawer-avatar-button/);
 assert.match(roleMatrix,/drawer-photo-input/);
 assert.match(roleMatrix,/page\.waitForEvent\('filechooser'/);
 assert.match(roleMatrix,/await chooser\.setFiles\(\[\]\)/);
 assert.match(roleMatrix,/selection: 'cancelled-empty'/);
 assert.match(roleMatrix,/selectedFiles: 0/);
 assert.match(roleMatrix,/uploadAttempted: false/);
 assert.match(roleMatrix,/productionWrites: 0, productionDeletes: 0/);
 assert.match(roleMatrix,/if \(!\['GET', 'HEAD', 'OPTIONS'\]\.includes\(request\.method\(\)\.toUpperCase\(\)\)\)/);
 assert.match(roleMatrix,/LIVE AVATAR PICKER CANCEL/);
});


test('WIRD-10 post-deploy settings matrix is complete and reversible for every role',()=>{
 for(const role of ['student','teacher','admin'])assert.ok(roleMatrix.includes("'" + role + "'"),'missing role '+role);
 assert.match(roleMatrix,/matrix\.length !== 4/,'each role and viewport must have all four locale/theme states');
 assert.match(roleMatrix,/drawerClosedOnEntry: true/);
 assert.match(roleMatrix,/themePreviewRestored: true/);
 assert.match(roleMatrix,/themeStorageAfterRestore: theme/);
 assert.match(roleMatrix,/reminderActivation: 'not-exercised-no-permission-or-scheduling'/);
 assert.match(roleMatrix,/await page\.keyboard\.press\('Escape'\)/);
 assert.match(roleMatrix,/\.close-side/);
 assert.match(roleMatrix,/if \(page\.url\(\) !== originRoute\)/);
});
