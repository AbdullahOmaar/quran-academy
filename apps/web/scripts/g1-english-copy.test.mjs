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
  for (const english of ['Academy reports', 'Export CSV', 'Print / Save PDF', 'Metrics summary', 'Unified academy snapshot; no local fallback when cloud loading fails.', 'A device-local summary, not a cloud report.', 'PDF export is available only after an authenticated cloud report loads.', 'Financial metrics are omitted from this print copy pending owner approval.']) {
    assert.ok(app.includes(english), 'missing English copy: ' + english);
  }
});


test('G1 English copy: remaining validation, notification, and admin labels have English equivalents', () => {
  const requiredPairs = [
    ["اختر موعدًا بديلًا في المستقبل.","Choose an alternative date and time in the future."],
    ["يوجد بالفعل طلب تأجيل معلق لهذه الحصة.","A reschedule request is already pending for this class."],
    ["الموعد البديل يتعارض مع حصة أخرى لك أو للمعلم.","The proposed time conflicts with another class for you or the teacher."],
    ["تعارض في جدول المعلم أو أحد الطلاب يوم ","A scheduling conflict affects the teacher or a student on "],
    ["لا توجد مواعيد مستقبلية مطابقة لأيام الحلقة خلال فترة الجدولة.","No future dates match the group days within the scheduling period."],
    ["مستخدم","User"], ["قراءة","reads"], ["نشطة","Active"], ["موقوفة","Paused"],
    ["حصة فردية","Individual lesson"], ["حصة غير متاحة","Class unavailable"],
    ["لا توجد ملاحظات إضافية","No additional notes"], ["لا توجد ملاحظات","No notes"],
    ["الطلاب النشطون","Active students"], ["سجل تقييمات الطلاب","Student assessment history"],
    ["طلبات مراجعة الورد","Wird review requests"], ["الحسابات الحالية","Current accounts"],
    ["الحلقات","Groups"], ["الحصص المجدولة","Scheduled classes"],
    ["الحضور","Attendance"], ["نتائج التسميع والتقييم","Recitation and assessment results"],
    ["سجل الورد","Wird journal"], ["تقييمات المعلمين","Teacher reviews"],
    ["الملف الشخصي","Profile"], ["تم النسخ","Copied"], ["نسخ البريد الإلكتروني","Copy email address"]
  ];
  for (const [ar,en] of requiredPairs) {
    assert.ok(app.includes("uiText('" + ar + "','" + en + "')"), "missing English UI pair: " + ar);
  }
});

test('G1 English copy: visible app-shell accessibility labels have no Arabic-only static attributes', () => {
  const attributes = [...app.matchAll(/(?:aria-label|title|placeholder|alt)="([^"]*[\u0600-\u06ff][^"]*)"/g)].map(match => match[1]);
  assert.deepEqual(attributes, []);
});
