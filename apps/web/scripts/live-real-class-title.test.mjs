import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeVisibleSessionTitle, visibleSessionTitle } from './live-real-class-title.mjs';

test('removes only a trailing internal UUID suffix from the customer-visible title',()=>{
 const raw='متابعة حفظ سورة الفاتحة — وِرد أكاديمي — bd4b5b71-95c5-4d2f-88db-2ce0b0a180c0';
 assert.equal(visibleSessionTitle(raw),'متابعة حفظ سورة الفاتحة — وِرد أكاديمي');
});

test('preserves ordinary title suffixes that are not UUIDs',()=>{
 assert.equal(visibleSessionTitle('متابعة الحفظ — المجموعة الأولى'),'متابعة الحفظ — المجموعة الأولى');
});

test('normalizes Arabic and Persian digits and repeated whitespace',()=>{
 assert.equal(normalizeVisibleSessionTitle('حصة ١٢   —   مراجعة ۱۲'),'حصة 12 — مراجعة 12');
});
