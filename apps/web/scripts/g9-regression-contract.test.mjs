import test from 'node:test'
import { readStyleSource } from './style-source.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const app = readFileSync('src/App.tsx', 'utf8') + '\n' + readFileSync('src/lib/academy-model.ts', 'utf8')
const plansAdmin = readFileSync('src/PlansAdmin.tsx', 'utf8')
const languagePicker = readFileSync('src/components/LanguagePicker.tsx', 'utf8')
const styles = readFileSync('src/design-system.css', 'utf8') + '\n' + readStyleSource()
const operations = readFileSync('src/lib/operations.d.ts', 'utf8')

test('G9: shared app bar keeps profile, notifications, language order', () => {
  const topbar = app.slice(app.indexOf('<header className="app-topbar">'), app.indexOf('</header>', app.indexOf('<header className="app-topbar">')))
  const profile = topbar.indexOf('top-avatar-button')
  const notifications = topbar.indexOf('notification-wrap')
  const language = topbar.indexOf('<LanguagePicker')
  assert.ok(profile >= 0 && notifications > profile && language > notifications && languagePicker.includes('className="top-translate-toggle"'), 'App bar order must be profile photo, notifications, language')
})

test('G9: app-bar avatar controls the drawer and it starts closed', () => {
  assert.ok(app.includes('id="academy-drawer"') && app.includes('className={mobile?\'sidebar open\':\'sidebar\'}'), 'Drawer must only open from its explicit state')
  assert.ok(app.includes('className="top-avatar top-avatar-button"') && app.includes('aria-controls="academy-drawer"') && app.includes('setMobile(value=>!value)') && app.includes('ward-close-language-picker'), 'App-bar avatar must be the named drawer trigger')
  assert.ok(!app.includes('screen-menu-toggle'), 'Duplicate in-content menu trigger must remain absent')
  assert.ok(styles.includes('#academy-drawer.sidebar{') && styles.includes('visibility:hidden!important') && styles.includes('#academy-drawer.sidebar.open{'), 'Closed drawer must remain hidden until opened')
})

test('G9: drawer identity card opens profile and dashboard values are data-backed', () => {
  assert.ok(!app.includes('overview-profile-card') && app.includes('drawer-profile-link') && app.includes('roleHomes[user.role]}?tab=profile'), 'Drawer identity card must open the profile; duplicate overview card must remain absent')
  assert.ok(app.includes('compact-stats') && app.includes('compact-focus') && !app.includes('compact-links'), 'Dashboard must prioritize next-item and statistics without duplicate shortcut sections')
  assert.ok(app.includes('myWirdEntries.length') && app.includes('myAssessments[0].note'), 'Student progress and assessment summary must come from saved records')
  assert.ok(!app.includes('42% من الخطة') && !app.includes('18 طالبًا نشطًا'), 'Dashboard must not regress to fabricated metrics')
})

test('G9: non-login forms remain disclosure-closed by default', () => {
  assert.ok(app.includes('<details className="form-disclosure"><summary>'), 'Named form disclosures must be used')
  const mountedOpenSheets = [...app.matchAll(/<details[^>]*\sopen(?:\s|>)/g)]
  assert.ok(mountedOpenSheets.length === 1 && app.includes('assessment-sheet-form" data-os223-force-sheet="true"') && !app.includes('assessment-editor-page') && plansAdmin.includes('data-os223-presentation="sheet"') && plansAdmin.includes('data-os223-force-sheet="true"') && !plansAdmin.includes('plan-editor-page'), 'Teacher assessment and admin plan editing mount only as Bottom Sheets on demand; other form disclosures remain closed by default')
  assert.ok(app.includes('<form className="login-card"') || app.includes('className="login-card"'), 'Login remains the explicit always-visible form')
  assert.ok(app.includes('student-chat-input') || app.includes('chat-composer') || app.includes('textarea'), 'Chat text entry remains available outside closed form disclosures')
})

test('G9: avatar drawer and profile editor retain lightweight CSS transitions', () => {
  assert.ok(app.includes('<aside id="academy-drawer"') && app.includes("className={mobile?'sidebar open':'sidebar'}") && styles.includes('#academy-drawer.sidebar.open') && styles.includes('transition:transform'), 'Avatar drawer must retain its CSS slide transition')
  assert.ok(app.includes('<section className="profile-edit-bottom-sheet"') && styles.includes('.profile-edit-bottom-sheet{animation:os223-sheet-rise') && styles.includes('.profile-sheet-backdrop{animation:os223-backdrop-in'), 'Profile editor must remain a full-width animated bottom sheet')
  assert.ok(!app.includes('{editing&&<details'), 'Profile editor must not regress to an accordion')
  assert.ok(app.includes('route-transition') && styles.includes('@keyframes ward-route-enter'), 'Route transitions must retain the shared CSS entrance animation')
  assert.ok(!app.includes('framer-motion') && !app.includes('AnimatePresence') && !app.includes('motion.'), 'The initial app bundle must not eagerly import the general motion runtime')
  assert.ok(styles.includes('prefers-reduced-motion:reduce'), 'All motion must respect reduced-motion preferences')
})

test('G9: removed guardian role and paused filter UI stay absent', () => {
  assert.ok(!/guardian|parent\s+role|ولي\s+الأمر/i.test(app), 'Guardian role and guardian-facing UI must remain removed')
  assert.ok(!/filter-panel|filters-toolbar|filter-drawer|زر\s+الفلاتر/i.test(app), 'Paused filter surfaces must not return')
})


test('Fast QA: admin chat contacts use an illustrated icon instead of name initials', () => {
  assert.ok(app.includes('className="user-avatar chat-contact-avatar"') && app.includes('<UserRound size={20}/>'), 'Admin chat contacts must render a neutral person icon');
  assert.ok(!app.includes('className="user-avatar">{c.name.slice(0,1)}</div>'), 'Admin chat contacts must not fall back to the first name letter');
})

test('Fast QA: certificate-only print visibility stays inside the print media rule', () => {
  const printAt = styles.indexOf('@media print')
  const nightAt = styles.indexOf('/* Nusuk-inspired night palette', printAt)
  assert.ok(printAt >= 0 && nightAt > printAt, 'Certificate print media rule must exist before theme styles')
  const printSection = styles.slice(printAt, nightAt)
  assert.ok(printSection.includes('body *{visibility:hidden!important}') && printSection.includes('.certificate-card,.certificate-card *{visibility:visible!important}'), 'Only certificate content should be revealed for printing')
  const afterPrint = styles.slice(nightAt)
  assert.ok(!afterPrint.includes('.certificate-card,.certificate-card *{visibility:visible!important}') && !afterPrint.includes('.certificate-card{position:absolute;inset:0;width:100%;min-height:90vh'), 'Print-only visibility and positioning must not leak into normal screens')
})


test('Fast QA: seeded sessions follow runtime today and operation roles exclude guardian', () => {
  assert.ok(app.includes("timeZone:'Africa/Cairo'") && app.includes('export const seedDate=(offset:number)=>{const parts=new Intl.DateTimeFormat'), 'Demo session seed dates must follow the current Cairo calendar date');
  assert.ok(!/guardian|parent\\s+role|ولي\\s+الأمر/i.test(operations), 'Typed operations must not reintroduce a guardian role');
})

test('Academic profile uses an academy identity and keeps academic sections', () => {
  assert.ok(app.includes('function AcademicProfile('), 'Profiles must use the academic profile component');
  assert.ok(app.includes('academic-profile-banner') && app.includes('Academic profile sections'), 'Profile must present academy-focused identity and sections');
  assert.ok(!app.includes('function FacebookProfile(') && !app.includes('fb-cover-edit'), 'Legacy social profile/cover edit must not return');
  assert.ok(app.includes('السجل الأكاديمي') && app.includes('الحضور') && app.includes('الإنجازات'), 'Academic sections must remain available');
})

test('Admin global search covers academy records and navigates to owning sections', () => {
  assert.ok(app.includes('admin-global-search-input') && app.includes('Search size={18}'), 'Admin overview must expose global search');
  for (const category of ['people.filter','groups.filter','sessions.filter','invoices.filter','postponements.filter']) assert.ok(app.includes(category), 'Search must include '+category);
  for (const section of ["tab:'people'","tab:'groups'","tab:'sessions'","tab:'payments'","tab:'postponements'"]) assert.ok(app.includes(section), 'Search must navigate to '+section);
})
