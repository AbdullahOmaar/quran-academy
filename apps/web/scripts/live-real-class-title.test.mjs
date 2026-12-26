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

test('teacher and student lesson headings require exact customer-visible title equality and reject UUID leakage',()=>{
 const expectedTitle='const expectedVisibleTitle=normalizeVisibleSessionTitle(visibleSessionTitle(title));';
 assert.equal(liveClassProof.split(expectedTitle).length-1,2,'both authenticated role call-sites must derive the same sanitized visible title');
 const exactHeading='const heading=document.querySelector(\'.lesson-detail-hero h1\');';
 assert.equal(liveClassProof.split(exactHeading).length-1,2,'both role call-sites must assert the actual customer-visible H1');
 assert.equal(liveClassProof.split('normalize(raw)===expected&&!leaksInternalUuid').length-1,2,'both H1 assertions require exact equality and reject an internal UUID suffix');
 assert.equal(liveClassProof.split('normalize(hero.innerText).includes(expected)').length-1,0,'broad hero-text substring matching is not an acceptable title assertion');
 assert.equal(liveClassProof.split('},title,{timeout:30000});').length-1,0,'no lesson-hero assertion may compare the raw internal UUID-bearing title');
});
