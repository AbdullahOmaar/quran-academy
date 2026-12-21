import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const source=fs.readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8');

test('unapproved DEMO-only assessments are excluded from student, teacher and lesson display selectors',()=>{
  assert.ok(source.includes('function isUnapprovedDemoAssessment(assessment:TeacherAssessment)'));
  assert.ok(source.includes('a.studentId===user.id&&!isUnapprovedDemoAssessment(a)'));
  assert.ok(source.includes("personReferenceMatches(a.teacher,a.teacherId,user.id,'معلم',people)&&!isUnapprovedDemoAssessment(a)"));
  assert.ok(source.includes("personReferenceMatches(record.student,record.studentId,viewedStudent.id,'طالب',people)&&!isUnapprovedDemoAssessment(record)"));
  assert.ok(source.includes('sessionIds.has(a.sessionId!)&&!isUnapprovedDemoAssessment(a)'));
  assert.ok(source.includes("assessment.sessionId===session.id&&!isUnapprovedDemoAssessment(assessment)&&personReferenceMatches(assessment.student,assessment.studentId,student.id,'طالب',people)"));
  assert.ok(source.includes('/' + '\\bDEMO\\b' + '/i.test(content)'));
  assert.ok(source.includes('ليس تقييمًا فعليًا'));
});
