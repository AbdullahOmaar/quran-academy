import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');

test('G1 English copy: calendar and Wird journal headings are localized', () => {
  assert.match(app, /eyebrow=\{uiText\('مواعيدك','Your schedule'\)\}/);
  assert.match(app, /title=\{uiText\('الكاليندر','Calendar'\)\}/);
  assert.match(app, /title=\{uiText\('سجل الورد','Wird journal'\)\}/);
  assert.match(app, /desc=\{uiText\('أضف وردك اليومي وتابع التسميع والملاحظات والواجبات\.'/);
});

test('G1 English copy: teacher quick class controls and empty state are localized', () => {
  for (const english of ['Record student attendance', 'Quick recitation', 'Start class', 'End class', 'Save attendance', 'Save recitation result', 'No assigned classes']) {
    assert.ok(app.includes(english), 'missing English copy: ' + english);
  }
});

test('G1 English copy: admin validation feedback has English equivalents', () => {
  for (const english of [
    'Enter the name and email address.',
    'Enter a valid 11-digit Egyptian phone number.',
    'This email address is already in use. Enter a different email.',
    'The selected student count exceeds the group capacity.',
    'Check the class title, student, teacher, and schedule.',
    'The proposed time must be in the future.',
  ]) assert.ok(app.includes(english), 'missing English copy: ' + english);
});

test('G1 English copy: report headings, metrics, and source explanations are localized', () => {
  for (const english of ['Academy reports', 'Export report', 'Metrics summary', 'Attendance records for completed classes', 'Source: unified tables in the academy database.', 'Cloud source could not be verified; local figures are not approved.']) {
    assert.ok(app.includes(english), 'missing English copy: ' + english);
  }
});
