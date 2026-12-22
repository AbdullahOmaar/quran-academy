import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const source=fs.readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8');
const sessionUtils=fs.readFileSync(new URL('../src/lib/session-utils.ts',import.meta.url),'utf8');

test('unapproved demo session titles cover the explicit Arabic and English variants',()=>{
  assert.ok(sessionUtils.includes('export function isUnapprovedDemoSessionTitle(title?:string|null)'));
  assert.ok(source.includes('isUnapprovedDemoSessionTitle(s.title)'));
  assert.ok(sessionUtils.includes('/\\bDEMO\\b/i.test(value)'));
  assert.ok(sessionUtils.includes('(جلسة عرض|لا تمثل حصة فعلية|حصة تجريبية|demo session|not a real class|practice class|training class)'));
});

test('student and teacher session collections exclude only unapproved demo sessions',()=>{
  assert.ok(source.includes("sessions.filter(s=>personReferenceMatches(s.student,s.studentId,user.id,'طالب',people)||(s.students||[]).some((name,index)=>personReferenceMatches(name,s.studentIds?.[index],user.id,'طالب',people))).filter(s=>!isUnapprovedDemoSessionTitle(s.title))"));
  assert.ok(source.includes("sessions.filter(s=>personReferenceMatches(s.teacher,s.teacherId,user.id,'معلم',people)).filter(s=>!isUnapprovedDemoSessionTitle(s.title))"));
  assert.ok(source.includes('data-session-id={s.id}'));
});

test('admin shared records continue hiding explicitly unapproved demo rows',()=>{
  assert.ok(source.includes('const visibleAdminAttendance=attendance.filter(record=>!isUnapprovedDemoSessionTitle(sessions.find(session=>session.id===record.sessionId)?.title))'));
  assert.ok(source.includes('const visibleAdminAssessments=assessments.filter(assessment=>!isUnapprovedDemoAssessment(assessment)&&!isUnapprovedDemoSessionTitle(assessment.sessionTitle))'));
  assert.ok(source.includes('const visibleAdminWirdEntries=wirdEntries.filter(entry=>!isUnapprovedDemoWirdEntry(entry))'));
  assert.ok(source.includes('const visibleAdminTeacherReviews=teacherReviews.filter(review=>!isUnapprovedDemoSessionTitle(review.sessionTitle))'));
});
