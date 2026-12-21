import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const source=fs.readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8');

test('unapproved DEMO-only assessments are excluded from student, teacher and lesson display selectors',()=>{
  assert.match(source,/function isUnapprovedDemoAssessment\\(assessment:TeacherAssessment\\)/);
  assert.match(source,/const myAssessments=assessments\\.filter\\(a=>a\\.studentId===user\\.id&&!isUnapprovedDemoAssessment\\(a\\)\\)/);
  assert.match(source,/const myAssessments=assessments\\.filter\\(a=>personReferenceMatches\\(a\\.teacher,a\\.teacherId,user\\.id,'معلم',people\\)&&!isUnapprovedDemoAssessment\\(a\\)\\)/);
  assert.match(source,/const relatedAssessments=assessments\\.filter\\(a=>Boolean\\(a\\.sessionId\\)&&sessionIds\\.has\\(a\\.sessionId!\\)&&!isUnapprovedDemoAssessment\\(a\\)/);
  assert.match(source,/\\\\bDEMO\\\\b/);
  assert.match(source,/ليس تقييمًا فعليًا/);
});
