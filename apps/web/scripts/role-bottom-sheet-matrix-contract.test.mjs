import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const source=fs.readFileSync(new URL('./role-bottom-sheet-matrix.mjs',import.meta.url),'utf8');

test('admin plan editor full-page audit preserves the authenticated SPA session across all viewport widths',()=>{
 assert.match(source,/window\.history\.pushState\(\{\},'',nextPath\)/);
 assert.match(source,/window\.dispatchEvent\(new PopStateEvent\('popstate'/);
 assert.doesNotMatch(source,/page\.goto\(new URL\('\/admin\?tab=plans'/);
 assert.match(source,/new URLSearchParams\(location\.search\)\.get\('tab'\)==='plans'/);
 assert.match(source,/await ready\(page\)/);
});

test('admin plan route failure captures route and DOM diagnostics instead of hiding missing data',()=>{
 assert.match(source,/admin-plan-route-readiness-/);
 assert.match(source,/cardCount:grid\?\.querySelectorAll\('\.plan-card'\)\.length\?\?0/);
 assert.match(source,/routeDiagnostic\('authenticated SPA route redirected to login'\)/);
 assert.match(source,/planRouteDiagnostic\.cardCount<1/);
});

test('admin plan editor audit opens the full-page form without submitting or saving it',()=>{
 assert.match(source,/getByRole\('button',\{name:\/تعديل الباقة\|Edit plan\/i\}\)/);
 assert.match(source,/admin-plan-editor-page-/);
 assert.match(source,/name:'mobile-375',width:375,height:812/);
 assert.match(source,/name:'mobile-390',width:390,height:844/);
 assert.doesNotMatch(source,/planSheet\.locator\([^\n]*حفظ الباقة[^\n]*\)\.click\(/);
});

test('demo-only admin plan presentation cannot be reported as editor proof',()=>{
 assert.match(source,/planEditorProof/);
 assert.match(source,/status:'BLOCKED-OWNER'/);
 assert.match(source,/status:authBlocked\?'passed_with_owner_blockers':'passed'/);
 assert.match(source,/saveAction:'not invoked'/);
});


test('UI/UX Bottom Sheet PR does not require out-of-scope Quick Access captures',()=>{
 const workflow=fs.readFileSync(new URL('../../../.github/workflows/live-production-role-mushaf.yml',import.meta.url),'utf8');
 const lines=workflow.split(/\r?\n/);
 const requiredLine=lines.find(line=>line.includes('PRODUCTION_QUICK_ACCESS_CAPTURE_REQUIRED:'));
 assert.ok(requiredLine,'Quick Access required gate must remain explicit');
 assert.equal(requiredLine.includes('fix/wird-bottom-sheet-admin-desktop-qa-2026-12-25'),false);
 const captureSteps=lines.filter(line=>line.includes("steps.batch_mode.outputs.wird_quick_access == 'true'") && line.includes("if: always()"));
 assert.ok(captureSteps.length>=3,'three scoped capture steps must remain');
 assert.ok(captureSteps.every(line=>!line.includes('fix/wird-bottom-sheet-admin-desktop-qa-2026-12-25')));
 assert.match(workflow,/PRODUCTION_QUICK_ACCESS_CAPTURE_REQUIRED === 'true'/);
});


test('learning module cards are expanded before the existing matrix scans their form surfaces',()=>{
 assert.match(source,/if\(route\.endsWith\('\/learning'\)\)\{/);
 assert.match(source,/\.learning-module-card/);
 assert.match(source,/\.learning-state-loading/);
 assert.match(source,/aria-expanded="false"/);
 assert.match(source,/await collapsed\.click\(\)/);
 assert.match(source,/const candidates=await page\.locator\('details\.form-disclosure'\)/);
});
