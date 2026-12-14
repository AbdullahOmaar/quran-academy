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
  assert.ok(styles.includes(':root[dir="ltr"] #academy-drawer.sidebar{'))
  assert.ok(styles.includes(':root[dir="ltr"] .app-main{'))
  assert.ok(styles.includes(':root[dir="ltr"] .app-topbar>.top-actions{'))
  assert.match(app, /className="top-actions"><Link/)
})

test('the language control switches both ways without a route reload', () => {
  assert.match(app, /setLanguage\(value=>value==='ar'\?'en':'ar'\)/)
  assert.match(app, /className="top-translate-toggle"/)
})

test('English LTR anchors the desktop drawer to the left and slides it in from the left on mobile', () => {
  assert.ok(styles.includes(':root[dir="ltr"] #academy-drawer.sidebar{'))
  assert.ok(styles.includes('left:0!important;'))
  assert.ok(styles.includes('transform:translate3d(-110%,0,0)!important;'))
  assert.ok(styles.includes(':root[dir="ltr"] .app-main{margin-right:0!important;margin-left:255px!important;'))
})

test('English app shell translates shared drawer and greeting labels', () => {
  assert.match(app, /t\('common\.mainMenu'\)/)
  assert.match(app, /t\('common\.preferences'\)/)
  assert.match(app, /t\('common\.profile'\)/)
  assert.match(app, /t\('common\.welcome'\)/)
})


test('calendar controls, dates, and weekday labels follow the selected language', () => {
  const calendar = app.slice(app.indexOf('function CalendarView('), app.indexOf('\nfunction Journal(', app.indexOf('function CalendarView(')))
  assert.match(calendar, /const locale=language==='en'\?'en-US':'ar-EG'/)
  assert.match(calendar, /localizedDays=language==='en'\?\['Sun','Mon','Tue','Wed','Thu','Fri','Sat'\]:weekDays/)
  assert.match(calendar, /tr\('تقويم','Calendar'\)/)
  assert.match(calendar, /tr\('اليوم','Today'\)/)
  assert.match(calendar, /formatCalendarDate\(selected,\{month:'long',year:'numeric'\}\)/)
  assert.doesNotMatch(calendar, /toLocaleDateString\('ar-EG'/)
})

test('calendar localizes numeric time and date output while retaining 24-hour time values', () => {
  const calendar = app.slice(app.indexOf('function CalendarView('), app.indexOf('\nfunction Journal(', app.indexOf('function CalendarView(')))
  assert.match(calendar, /digits\(s\.time\)/)
  assert.match(calendar, /language==='en'\?String\(value\):formatDigits\(value\)/)
  assert.match(calendar, /formatCalendarSessionDate/)
})

test('Zoom join controls never expose an invalid URL and explain availability separately', () => {
  const calendar = app.slice(app.indexOf('function CalendarView('), app.indexOf('\nfunction Journal(', app.indexOf('function CalendarView(')))
  assert.match(calendar, /isValidZoomUrl\(s\.meetingUrl\)/)
  assert.match(calendar, /canJoinSession\(s\)/)
  assert.match(calendar, /A valid Zoom link has not been set for this class\./)
  assert.match(calendar, /The Zoom link becomes available 15 minutes before class/)
  assert.match(calendar, /rel="noopener noreferrer"/)
})


test('every literal Arabic Empty title and description has an English pair', () => {
  const emptyBlock = i18n.match(/const emptyStateEnglish: Record<string, string> = \{([\s\S]*?)\n\}/)?.[1] ?? ''
  const translated = new Set([...emptyBlock.matchAll(/^\s*'((?:\\.|[^'])*)'\s*:/gm)].map(match => match[1]))
  const emptyProps = [...app.matchAll(/<Empty\b([^>]*)\/?>/g)].map(match => match[1])
  const arabicLiterals = emptyProps.flatMap(props => [...props.matchAll(/\b(?:title|desc)="([^"]+)"/g)].map(match => match[1])).filter(value => /[\u0600-\u06ff]/.test(value))
  assert.ok(arabicLiterals.length > 0, 'Expected role empty-state copy to be audited')
  assert.deepEqual([...new Set(arabicLiterals.filter(value => !translated.has(value)))], [])
})

test('Empty renders copy from the active language and preserves Arabic as the source language', () => {
  assert.match(app, /function Empty\(\{title,desc\}:[^}]+\}\)\{const \{language\}=useAcademyLanguage\(\);return/)
  assert.match(app, /localizeEmptyText\(language,title\)/)
  assert.match(app, /localizeEmptyText\(language,desc\)/)
  assert.match(i18n, /language === 'en' \? \(emptyStateEnglish\[value\] \?\? value\) : value/)
})


test('student, teacher, and admin overview dashboards localize visible copy in English', () => {
  assert.match(app, /function StudentPage\([\s\S]*?const \{language\}=useAcademyLanguage\(\);const tr=/)
  assert.match(app, /function TeacherPage\([\s\S]*?const \{language\}=useAcademyLanguage\(\);const tr=/)
  assert.match(app, /function AdminPage\([\s\S]*?const \{language\}=useAcademyLanguage\(\);const tr=/)
  for (const pair of [
    ["مساحة الطالب","Student space"], ["ملخص رحلتك التعليمية.","A summary of your learning journey."],
    ["الحصص القادمة","Upcoming classes"], ["نسبة الحضور","Attendance rate"],
    ["مساحة المعلم","Teacher space"], ["طلابك المرتبطون بحصص","Students assigned to your classes"],
    ["إدارة الأكاديمية","Academy administration"], ["نظرة عامة","Overview"],
    ["الفواتير غير المسددة","Unpaid invoices"], ["يحتاج متابعة","Needs attention"]
  ]) {
    assert.ok(app.includes("tr('" + pair[0] + "','" + pair[1] + "')"), "Missing dashboard translation pair: " + pair.join(" / "))
  }
})


test('persisted language is applied before the application module mounts', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  assert.match(html, /localStorage\.getItem\('ward-language-v1'\)/)
  assert.match(html, /document\.documentElement\.lang = language/)
  assert.match(html, /document\.documentElement\.dir = direction/)
  assert.ok(html.indexOf('localStorage.getItem') < html.indexOf('src="\/src\/main.tsx"'))
})


test('session status and delivery mode labels follow the active language', () => {
  assert.match(app, /function sessionStatusLabel\(status:SessionRecord\['status'\]\)\{const labels=readLanguage\(\)==='en'\?\{planned:'Scheduled',active:'In progress',completed:'Completed',cancelled:'Cancelled'\}/)
  assert.match(app, /function sessionModeLabel\(mode:SessionRecord\['mode'\]\)\{const labels=readLanguage\(\)==='en'\?\{online:'Online',hybrid:'Hybrid',in_person:'In person'\}/)
  assert.match(app, /function sessionDateLabel\(date:string\)\{return new Date\(date\+'T12:00:00'\)\.toLocaleDateString\(readLanguage\(\)==='en'\?'en-US':'ar-EG'/)
})
