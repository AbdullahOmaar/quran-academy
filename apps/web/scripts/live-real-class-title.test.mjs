import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeVisibleSessionTitle, visibleSessionTitle } from './live-real-class-title.mjs';

const liveClassProof=readFileSync(new URL('./live-real-class-390.mjs',import.meta.url),'utf8');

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

test('teacher and student class-screen assertions use the customer-visible title, not the raw UUID-bearing title',()=>{
 const expectedTitle='const expectedVisibleTitle=normalizeVisibleSessionTitle(visibleSessionTitle(title));';
 assert.equal(liveClassProof.split(expectedTitle).length-1,2,'both authenticated role call-sites must derive the same sanitized visible title');
 assert.equal((liveClassProof.match(/\\},expectedVisibleTitle,\\{timeout:30000\\}\\);/g)||[]).length,2,'both lesson-hero waits must compare against the sanitized title');
 assert.doesNotMatch(liveClassProof,/waitForFunction\\([\\s\\S]{0,1200}?\\},title,\\{timeout:30000\\}\\);/,'no lesson-hero assertion may compare the raw internal UUID suffix');
});
