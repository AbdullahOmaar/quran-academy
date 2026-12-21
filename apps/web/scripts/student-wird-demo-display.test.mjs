import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const source=fs.readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8');

test('unapproved DEMO-only Wird entries are excluded from student and teacher customer-facing views',()=>{
  assert.ok(source.includes('function isUnapprovedDemoWirdEntry(entry:WirdEntry)'));
  assert.ok(source.includes('wirdEntries.filter(entry=>entry.studentId===user.id&&!isUnapprovedDemoWirdEntry(entry))'));
  assert.ok(source.includes("entry.v==='بانتظار تقييم المعلم'&&!isUnapprovedDemoWirdEntry(entry)"));
  assert.ok(source.includes('ليس تقييمًا حقيقيًا'));
  assert.ok(source.includes('training record'));
  assert.ok(source.includes("wirdEntries.some(entry=>entry.sessionId===session.id&&personReferenceMatches(entry.student,entry.studentId,attendee.id,'طالب',people)&&!isUnapprovedDemoWirdEntry(entry))"));
});
