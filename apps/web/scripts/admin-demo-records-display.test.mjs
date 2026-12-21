import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const source=fs.readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8');

test('admin shared records hide only explicitly unapproved demo rows',()=>{
  assert.ok(source.includes('function isUnapprovedDemoSessionTitle(title?:string|null)'));
  assert.ok(source.includes('/\\bDEMO\\b/i.test(value)'));
  assert.ok(source.includes('(جلسة عرض|لا تمثل حصة فعلية|demo session|not a real class)'));
  assert.ok(source.includes('const visibleAdminAttendance=attendance.filter(record=>!isUnapprovedDemoSessionTitle(sessions.find(session=>session.id===record.sessionId)?.title))'));
  assert.ok(source.includes('const visibleAdminAssessments=assessments.filter(assessment=>!isUnapprovedDemoAssessment(assessment)&&!isUnapprovedDemoSessionTitle(assessment.sessionTitle))'));
  assert.ok(source.includes('const visibleAdminWirdEntries=wirdEntries.filter(entry=>!isUnapprovedDemoWirdEntry(entry))'));
  assert.ok(source.includes('const visibleAdminTeacherReviews=teacherReviews.filter(review=>!isUnapprovedDemoSessionTitle(review.sessionTitle))'));
  assert.ok(source.includes('(${visibleAdminAttendance.length})'));
  assert.ok(source.includes('(${visibleAdminAssessments.length})'));
  assert.ok(source.includes('(${visibleAdminWirdEntries.length})'));
  assert.ok(source.includes('(${visibleAdminTeacherReviews.length})'));
});
