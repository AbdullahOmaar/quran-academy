import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const app=readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8')

test('WIRD-10 theme and reminder storage keys are namespaced by authenticated account identity',()=>{
 assert.ok(app.includes("ward-account-v2:${encodeURIComponent(user.authUserId||user.id||user.email.trim().toLowerCase())}"))
 assert.match(app,/\x60\$\{preferenceStorageKey\}:theme\x60/)
 assert.match(app,/\x60\$\{preferenceStorageKey\}:reminders\x60/)
 assert.doesNotMatch(app,/ward-theme-v1|ward-reminders-v1/)
})

test('WIRD-10 authenticated account changes remount the shared role shell',()=>{
 assert.match(app,/<RoleRoute key=\{user\?\.id\|\|'anonymous'\} user=\{user\} role="student"/)
 assert.match(app,/<RoleRoute key=\{user\?\.id\|\|'anonymous'\} user=\{user\} role="teacher"/)
 assert.match(app,/<RoleRoute key=\{user\?\.id\|\|'anonymous'\} user=\{user\} role="admin"/)
})

test('WIRD-10 student, teacher and admin retain the shared accessible Nusuk-aligned preference controls',()=>{
 assert.match(app,/roleNavigation\[user\.role\]/)
 assert.match(app,/drawer-section-label">\{t\('common\.preferences'\)\}/)
 assert.match(app,/role="switch" aria-checked=\{darkMode\}/)
 assert.match(app,/onClick=\{toggleReminders\}/)
 assert.match(app,/aria-label=\{t\('theme\.dark'\)\}/)
})

test('WIRD-10 live Nusuk theme matrix applies account-scoped theme through the authenticated drawer without resetting the session',()=>{
 const matrix=readFileSync(new URL('./live-nusuk-theme-matrix.mjs',import.meta.url),'utf8')
 assert.ok(matrix.includes("'ward-account-v2:'+encodeURIComponent(auth.userId)+':theme'"))
 assert.ok(matrix.includes("if(site.key==='baseline'){"))
 assert.ok(matrix.includes("if(site.key==='candidate'){"))
 assert.equal((matrix.match(/drawer\.locator\('\.theme-mode-control'\)/g)||[]).length,2)
 assert.ok(matrix.includes('localStorage.getItem(key)===expected'))
 assert.doesNotMatch(matrix,/localStorage\.setItem\(key,value\)|page\.reload\(/)
 assert.doesNotMatch(matrix,/ward-theme-v1|ward-reminders-v1/)
})

test('WIRD-10 preferences remain browser-local and safely default when storage is unavailable',()=>{
 assert.match(app,/useState\(\(\)=>\{try\{return localStorage\.getItem\(\x60\$\{preferenceStorageKey\}:theme\x60\)==='dark'\}catch\{return false\}\}\)/)
 assert.match(app,/useState\(\(\)=>\{try\{return localStorage\.getItem\(\x60\$\{preferenceStorageKey\}:reminders\x60\)==='enabled'\}catch\{return false\}\}\)/)
 assert.match(app,/localStorage\.setItem\(\x60\$\{preferenceStorageKey\}:theme\x60/)
 assert.match(app,/localStorage\.setItem\(\x60\$\{preferenceStorageKey\}:reminders\x60/)
})
