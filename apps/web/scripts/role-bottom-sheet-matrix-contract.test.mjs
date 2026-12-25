import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const source=fs.readFileSync(new URL('./role-bottom-sheet-matrix.mjs',import.meta.url),'utf8');

test('admin plan editor Bottom Sheet audit starts from a full authenticated desktop/mobile route load',()=>{
 assert.match(source,/page\.goto\(new URL\('\/admin\?tab=plans',origin\)\.toString\(\),\{waitUntil:'domcontentloaded'\}\)/);
 assert.match(source,/new URLSearchParams\(location\.search\)\.get\('tab'\)==='plans'/);
 assert.match(source,/await ready\(page\)/);
});

test('admin plan route failure captures route and DOM diagnostics instead of hiding missing data',()=>{
 assert.match(source,/admin-plan-route-readiness-/);
 assert.match(source,/cardCount:grid\?\.querySelectorAll\('\.plan-card'\)\.length\?\?0/);
 assert.match(source,/planRouteDiagnostic\.cardCount<1/);
});

test('admin plan editor audit opens the form without submitting or saving it',()=>{
 assert.match(source,/getByRole\('button',\{name:\/تعديل الباقة\|Edit plan\/i\}\)/);
 assert.match(source,/admin-plan-editor-sheet-/);
 assert.doesNotMatch(source,/planSheet\.locator\([^\n]*حفظ الباقة[^\n]*\)\.click\(/);
});
