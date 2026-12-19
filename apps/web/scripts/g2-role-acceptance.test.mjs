import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
const sync = readFileSync(new URL('../src/lib/sync.tsx', import.meta.url), 'utf8')
const operations = readFileSync(new URL('../src/lib/operations.d.ts', import.meta.url), 'utf8')
const provision = readFileSync(new URL('../../../supabase/functions/admin-create-member/index.ts', import.meta.url), 'utf8')
const roleSql = readFileSync(new URL('../../../supabase/tests/os206_rls_contract.sql', import.meta.url), 'utf8')
const operationSql = readFileSync(new URL('../../../supabase/tests/os207_operation_authorization.sql', import.meta.url), 'utf8')

test('G2 exposes only the three supported authenticated role routes', () => {
  for (const role of ['student', 'teacher', 'admin']) {
    const start = app.indexOf('<Route path="/' + role + '"')
    const end = start < 0 ? -1 : app.indexOf('</Route>', start)
    const layout = start < 0 || end < 0 ? '' : app.slice(start, end)
    assert.ok(layout.includes('role="' + role + '"') && ((layout.includes('<Outlet/>') || layout.includes('<Outlet context={authenticatedUser}/>')) || layout.includes('<Outlet context={authenticatedUser}/>')), 'Missing authenticated parent route and nested outlet for ' + role)
  }
  assert.ok(sync.includes("role: 'student' | 'teacher' | 'admin'"))
  assert.doesNotMatch(app, /guardian|ولي الأمر|أولياء الأمور/i)
  assert.match(provision, /role !== "student" && role !== "teacher"/)
  assert.match(provision, /Unsupported account role\./)
  assert.doesNotMatch(operations, /'guardian'|"guardian"/)
})

test('G2 student overview data is scoped to the signed-in student identity', () => {
  for (const token of [
    "const mySessions=sessions.filter(s=>personReferenceMatches(s.student,s.studentId,user.id,'طالب',people)",
    "const myAssessments=assessments.filter(a=>a.studentId===user.id&&mySessions.some(session=>session.id===a.sessionId)",
    "const myWirdEntries=wirdEntries.filter(entry=>personReferenceMatches(entry.student,entry.studentId,user.id,'طالب',people)",
    "const myAttendance=attendance.filter(a=>a.studentId===user.id&&mySessions.some(session=>session.id===a.sessionId)",
  ]) assert.ok(app.includes(token), 'Student dashboard must derive metrics from own records: '+token)
})

test('G2 teacher roster, sessions and student chat contacts follow assignment scope', () => {
  assert.ok(app.includes("const mySessions=sessions.filter(s=>personReferenceMatches(s.teacher,s.teacherId,user.id,'معلم',people)"), 'Teacher sessions must be assigned to the signed-in teacher')
  assert.ok(app.includes("const chatSessions=mySessions.filter(session=>session.status!=='cancelled')"), 'Chat contacts must derive from non-cancelled assigned sessions')
  assert.ok(app.includes('sessionStudentPeople(session,people)'), 'Teacher chat roster must resolve only assigned session students')
})

test('G2 chat is available to student and teacher, with admin supervision surface', () => {
  assert.ok(app.includes('chat-compose'), 'Chat composer must remain directly available')
  assert.ok(app.includes("tab==='chats'"), 'Admin conversation inspection tab must exist')
  assert.ok(app.includes('admin-chat-preview'), 'Admin conversation preview surface must exist')
  for (const token of ['loadAcademyChatMessages','sendAcademyChatMessage','getAcademyChatContext']) assert.ok(sync.includes(token), 'Missing chat operation '+token)
  assert.ok(sync.includes(".eq('student_id', studentId).eq('teacher_id', teacherId)"), 'Chat lookup must bind a student/teacher pair')
})

test('G2 server policy contracts retain student, teacher and conversation boundaries', () => {
  for (const token of ['scoped read students','scoped read sessions','scoped read conversations','scoped read messages']) assert.ok(roleSql.includes(token), 'Missing RLS policy contract '+token)
  for (const token of ['is_student_self','is_teacher_assigned']) assert.ok(roleSql.includes(token), 'Missing role predicate '+token)
  assert.ok(operationSql.includes('Teacher one must read only their own conversation'), 'Teacher conversation isolation must be tested under authenticated role')
  assert.ok(operationSql.includes('Teacher one must read only their own conversation messages'), 'Message isolation must be tested under authenticated role')
})

test('G2 dashboard summaries use role-scoped source records and keep the compact admin overview useful', () => {
  const adminStart=app.indexOf('admin-next-session')
  const adminEnd=app.indexOf("{tab==='people'&&",adminStart)
  const adminOverview=app.slice(adminStart,adminEnd)
  assert.ok(adminStart>=0&&adminEnd>adminStart&&adminOverview.includes('compact-stats'), 'Admin compact data-backed overview is missing')
  for (const token of ['people.length','upcomingAdminSessions.length',"uniquePostponements.filter(r=>r.status==='pending')"]) assert.ok(adminOverview.includes(token), 'Admin compact summary must derive from live records: '+token)
  assert.ok(adminOverview.indexOf('admin-next-session')<adminOverview.indexOf('compact-stats'), 'The next class must lead the compact admin overview')
  assert.ok(app.includes('overview-dashboard-grid'), 'Student/teacher role dashboard metrics remain available')
  assert.ok(app.includes('admin-overview'), 'Admin overview route surface is missing')
})
