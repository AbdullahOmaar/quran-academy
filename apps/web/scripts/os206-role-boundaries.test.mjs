import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
const provisioning = readFileSync(new URL('../../../supabase/functions/admin-create-member/index.ts', import.meta.url), 'utf8')

test('the app surface exposes only student, teacher, and admin role journeys', () => {
  assert.match(app, /user\.role==='student'/)
  assert.match(app, /user\.role==='teacher'/)
  assert.match(app, /user\.role==='admin'/)
  assert.doesNotMatch(app, /guardian|ولي الأمر|أولياء الأمور/i)
  assert.match(provisioning, /role !== "student" && role !== "teacher"/)
  assert.match(provisioning, /Unsupported account role\./)
})

test('student dashboard records and metrics are derived from the signed-in student identity', () => {
  assert.match(app, /const mySessions=sessions\.filter\(s=>personReferenceMatches\(s\.student,s\.studentId,user\.id,'طالب',people\)/)
  assert.match(app, /const myAssessments=assessments\.filter\(a=>personReferenceMatches\(a\.student,a\.studentId,user\.id,'طالب',people\)\)/)
  assert.match(app, /const myWirdEntries=wirdEntries\.filter\(entry=>personReferenceMatches\(entry\.student,entry\.studentId,user\.id,'طالب',people\)\)/)
  assert.match(app, /const myAttendance=attendance\.filter\(a=>personReferenceMatches\(a\.student,a\.studentId,user\.id,'طالب',people\)\)/)
  assert.match(app, /formatLocaleDigits\(attendanceRate\)/)
})

test('teacher roster, metrics, and chat contacts are limited to assigned students', () => {
  assert.match(app, /const mySessions=sessions\.filter\(s=>personReferenceMatches\(s\.teacher,s\.teacherId,user\.id,'معلم',people\)\)/)
  assert.match(app, /const chatSessions=mySessions\.filter\(session=>session\.status!=='cancelled'\)/)
  assert.match(app, /const myStudents=Array\.from\(new Map\(chatSessions\.flatMap\(session=>sessionStudentPeople\(session,people\)\)/)
  assert.match(app, /const chatSessions=mySessions\.filter\(session=>session\.status!=='cancelled'\)/)
  assert.match(app, /const myStudents=Array\.from\(new Map\(chatSessions\.flatMap\(session=>sessionStudentPeople\(session,people\)\)/)
  assert.match(app, /contactName=\{chatTeacher\?\.name\|\|'المعلم المسؤول'\}/)
  assert.match(app, /const activeChatStudent=myStudents\.find\(p=>p\.id===selectedChatStudentId\)\|\|myStudents\[0\]/)
  assert.match(app, /\{myStudents\.map\(p=><option key=\{p\.id\} value=\{p\.id\}>\{p\.name\}<\/option>\)\}/)
  assert.match(app, /formatLocaleDigits\(myStudents\.length\)/)
})

test('chat composer stays directly available and authenticated chat cache is account-scoped', () => {
  assert.match(app, /<form className="chat-compose"/)
  assert.match(app, /authConfigured&&!demoUser\?\`ward-chat-threads-auth-\$\{authScope\}\`:'ward-chat-threads-v1'/)
  assert.doesNotMatch(app, /details\.form-disclosure[^\n]*chat-compose/)
})

test('admin dashboard and conversation inspection remain a separate admin-only surface', () => {
  assert.match(app, /function AdminPage\(/)
  assert.match(app, /admin-overview/)
  assert.match(app, /tab==='chats'/)
  assert.match(app, /admin-chat-preview/)
})
