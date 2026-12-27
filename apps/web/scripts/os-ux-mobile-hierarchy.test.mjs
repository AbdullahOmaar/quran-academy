import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
const profileAcademic = readFileSync(new URL('../src/components/ProfileAcademicPanel.tsx', import.meta.url), 'utf8')
const styles = readFileSync(new URL('../src/styles/05-public-and-admin-states.css', import.meta.url), 'utf8')
const main = readFileSync(new URL('../src/main.tsx', import.meta.url), 'utf8')
const sheets = readFileSync(new URL('../src/bottom-sheet-standard.css', import.meta.url), 'utf8')

function section(source, start, end) {
  const from = source.indexOf(start)
  const to = source.indexOf(end, from + start.length)
  assert.notEqual(from, -1, 'Missing section start: ' + start)
  assert.notEqual(to, -1, 'Missing section end: ' + end)
  return source.slice(from, to)
}

test('mobile typography uses a restrained Nusk scale without global element rules', () => {
  assert.match(styles, /--wird-type-hero:clamp\(1\.85rem/)
  assert.match(styles, /--wird-type-login:clamp\(1\.65rem/)
  assert.match(styles, /--wird-type-page:1\.45rem/)
  assert.match(styles, /\.landing-copy h1\{font-size:var\(--wird-type-hero\)/)
  assert.match(styles, /\.login-decoration h1\{font-size:var\(--wird-type-login\)/)
  assert.doesNotMatch(styles, /(?:^|})\s*(?:h1|h2|h3|\*)\s*\{[^}]*font-size:[^}]*!important/s)
})

test('student first screen leads with next class and puts achievements after learning summary', () => {
  const student = section(app, 'function StudentPage(', 'function ClassRow(')
  const focus = student.indexOf('compact-focus')
  const stats = student.indexOf('compact-stats', focus)
  const progress = student.indexOf('overview-dashboard-grid', stats)
  const achievements = student.indexOf('achievement-section', progress)
  assert.ok(focus >= 0 && stats > focus && progress > stats && achievements > progress,
    'Student order must be next class, quick stats, progress, then achievements')
  assert.ok(student.slice(focus, stats).includes('SessionCountdown'))
  assert.ok(student.slice(focus, stats).includes('MeetingJoinControl'))
})

test('teacher home leads with real today sessions and missing-assessment alert', () => {
  const teacher = section(app, 'function TeacherPage(', 'function StudentRow(')
  const today = teacher.indexOf('teacher-today-card')
  const alert = teacher.indexOf('teacher-assessment-alert', today)
  const metrics = teacher.indexOf('teacher-metrics-grid', alert)
  assert.ok(today >= 0 && alert > today && metrics > alert,
    'Teacher home must show today, missing assessments, then unified metrics')
  assert.ok(teacher.includes("teacherToday=(()=>{try{return teacherTimezone?academyDateKey(new Date(),teacherTimezone):''}catch{return ''}})()") && teacher.includes('todayTeacherSessions=mySessions.filter(session=>Boolean(teacherToday)&&session.date===teacherToday'))
  assert.ok(teacher.slice(today, alert).includes('MeetingJoinControl'))
  const availabilityPage = teacher.indexOf("tab==='availability'")
  const availabilityEditor = teacher.indexOf('<TeacherAvailabilityEditor')
  assert.ok(availabilityPage > today && availabilityEditor > availabilityPage,
    'Weekly availability editor must live only on its dedicated page')
})

test('weekly availability is a dedicated page and assessment entry is a bounded sheet', () => {
  const teacher = section(app, 'function TeacherPage(', 'function StudentRow(')
  assert.ok(teacher.includes("tab==='availability'"))
  assert.ok(teacher.includes('<TeacherAvailabilityEditor enabled={Boolean(user.authUserId)&&isAcademyAuthConfigured()}/>'))
  assert.doesNotMatch(teacher, /TeacherAvailabilityEditor teacherId=\\{user\\.id\\}/, 'availability identity must come from authenticated membership, not the legacy UI person ID')
  assert.ok(teacher.includes('assessment-sheet-form'))
  assert.ok(main.includes("details.dataset.os223Presentation=form.dataset.os223ForceSheet||controls.length<7?'sheet':'page'"),
    'Compact assessment forms use the shared Bottom Sheet policy; crowded editors become dedicated pages')
  assert.ok(sheets.includes('details.form-disclosure[open][data-os223-presentation="sheet"]'))
  assert.ok(sheets.includes('calc(var(--wird-bottom-nav-height) + 2px)') && sheets.includes('max-height:min(80dvh,calc(100dvh - var(--wird-bottom-nav-height) - 12px))'))
  assert.ok(sheets.includes('.mobile-bottom-nav{') && sheets.includes('display:grid!important'))
})

test('teacher and admin member cards open the real read-only profile; assessment stays separate', () => {
  const teacher = section(app, 'function TeacherPage(', 'function StudentRow(')
  const row = section(app, 'function StudentRow(', 'function AdminPage(')
  const admin = section(app, 'function AdminPage(', 'function useAcademyInvoices(')
  assert.ok(row.includes('onClick={onProfile}'))
  assert.ok(row.includes('onClick={onView}'))
  assert.ok(row.includes('Add assessment'))
  assert.ok(teacher.includes('<AcademicProfile role="student"') && teacher.includes('readOnly'))
  assert.ok(teacher.includes('sessionStudentPeople(session,people)') && teacher.includes('attendance.filter(record=>personReferenceMatches'))
  assert.ok(admin.includes('onClick={()=>setSelectedPerson(p)}') && admin.includes('admin-member-profile-back'))
  assert.ok(admin.includes('AcademicProfile role={selectedPerson.role==='))
  assert.ok(app.includes('loadAcademyProfileSocial(accountUserId)') && app.includes('fb-social-playlist'))
  assert.ok(app.includes("lazy(()=>import('./components/ProfileAcademicPanel'))") && profileAcademic.includes('.slice(0,8)') && profileAcademic.includes('.slice(0,12)'))
  assert.ok(teacher.includes('academicData={{sessions:mySessions.filter') && admin.includes('academicData={selectedPerson.role==='))
  assert.doesNotMatch(app, /function StudentProfileView/)
})
