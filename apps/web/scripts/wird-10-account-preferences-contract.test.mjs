import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import ts from 'typescript'

const read=path=>readFileSync(new URL(path,import.meta.url),'utf8')
const compile=async(source)=>{
 const js=ts.transpile(source,{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext})
 return import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))
}
const preferences=await compile(read('../src/lib/account-preferences.ts'))
const app=read('../src/App.tsx')

function memoryStorage(seed={}) {
 const values=new Map(Object.entries(seed))
 return {
  getItem:key=>values.has(key)?values.get(key):null,
  setItem:(key,value)=>values.set(key,String(value)),
  values
 }
}

test('WIRD-10 preferences use separate versioned keys per stable account identity',()=>{
 const student=preferences.accountPreferenceKey('auth:user-a','theme')
 const teacher=preferences.accountPreferenceKey('auth:user-b','theme')
 const sameAccount=preferences.accountPreferenceKey('auth:user-a','theme')
 const reminders=preferences.accountPreferenceKey('auth:user-a','reminders')
 assert.equal(student,sameAccount)
 assert.notEqual(student,teacher)
 assert.notEqual(student,reminders)
 assert.match(student,/^ward-account-v2:/)
})

test('WIRD-10 preferences round-trip independently without crossing accounts',()=>{
 const storage=memoryStorage()
 const aTheme=preferences.accountPreferenceKey('auth:student-a','theme')
 const bTheme=preferences.accountPreferenceKey('auth:teacher-b','theme')
 const aReminders=preferences.accountPreferenceKey('auth:student-a','reminders')
 preferences.writeAccountPreference(aTheme,'dark',storage)
 preferences.writeAccountPreference(aReminders,'enabled',storage)
 assert.equal(preferences.readAccountPreference(aTheme,'light',storage),'dark')
 assert.equal(preferences.readAccountPreference(aReminders,'disabled',storage),'enabled')
 assert.equal(preferences.readAccountPreference(bTheme,'light',storage),'light')
 assert.equal(preferences.readAccountPreference(bTheme,'light',storage),'light')
})

test('WIRD-10 fallback identities are deterministic and normalized before key encoding',()=>{
 assert.equal(preferences.accountPreferenceKey('academy:student-7','theme'),preferences.accountPreferenceKey('academy:student-7','theme'))
 assert.equal(preferences.accountPreferenceKey(' email:USER@EXAMPLE.COM ','theme'),preferences.accountPreferenceKey('email:USER@EXAMPLE.COM','theme'))
 assert.notEqual(preferences.accountPreferenceKey('academy:student-7','theme'),preferences.accountPreferenceKey('academy:teacher-7','theme'))
})

test('WIRD-10 blocked storage safely returns defaults and never throws on writes',()=>{
 const broken={getItem(){throw new Error('blocked')},setItem(){throw new Error('blocked')}}
 assert.equal(preferences.readAccountPreference('theme','light',broken),'light')
 assert.doesNotThrow(()=>preferences.writeAccountPreference('theme','dark',broken))
 assert.equal(preferences.readAccountPreference('theme','fallback',null),'fallback')
 assert.doesNotThrow(()=>preferences.writeAccountPreference('theme','dark',null))
})

test('WIRD-10 shell keys preferences by authenticated account and does not use legacy global keys',()=>{
 assert.match(app,/user\.authUserId\s*\?\s*`auth:\$\{user\.authUserId\}`/)
 assert.match(app,/accountPreferenceKey\(preferenceAccountIdentity,'theme'\)/)
 assert.match(app,/accountPreferenceKey\(preferenceAccountIdentity,'reminders'\)/)
 assert.match(app,/writeAccountPreference\(themePreferenceKey/)
 assert.match(app,/writeAccountPreference\(remindersPreferenceKey/)
 assert.doesNotMatch(app,/ward-theme-v1|ward-reminders-v1/)
})

test('WIRD-10 student, teacher and admin share the accessible Nusuk-aligned drawer preference controls',()=>{
 assert.match(app,/roleNavigation\[user\.role\]/)
 assert.match(app,/drawer-section-label">\{t\('common\.preferences'\)\}/)
 assert.match(app,/role="switch" aria-checked=\{darkMode\}/)
 assert.match(app,/onClick=\{toggleReminders\}/)
 assert.match(app,/aria-label=\{t\('theme\.dark'\)\}/)
})
