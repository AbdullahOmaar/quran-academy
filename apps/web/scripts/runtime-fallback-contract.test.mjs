import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const entry = read('../src/main.tsx');
const app = read('../src/App.tsx');
const sheet = read('../src/bottom-sheet-standard.css');
const plans = read('../src/PlansAdmin.tsx');
const mascot = read('../src/WirdMascotSlot.tsx');

test('global render fallback never exposes exception messages or stack details', () => {
  const start = entry.indexOf('class AppErrorBoundary');
  const end = entry.indexOf('\nfunction FormPresentationPolicy', start);
  const boundary = entry.slice(start, end);
  assert.ok(start >= 0 && end > start, 'error boundary is present');
  assert.ok(boundary.includes('console.error(\'[Wird Academy render error]\',error,info.componentStack)'), 'technical diagnostics remain available to the developer console');
  assert.ok(boundary.includes('data-error-boundary="safe-fallback"'), 'fallback has a stable testable identity');
  assert.doesNotMatch(boundary, /this\.state\.error\.(?:message|stack)|<details|<pre\b|تفاصيل تقنية|Technical details/i);
  assert.match(boundary, /Reload page/);
  assert.match(boundary, /إعادة تحميل الصفحة/);
});

test('render fallback follows the active document language and direction', () => {
  const boundary = entry.slice(entry.indexOf('class AppErrorBoundary'), entry.indexOf('\nfunction FormPresentationPolicy'));
  assert.ok(boundary.includes("const english=document.documentElement.lang==='en'"));
  assert.ok(boundary.includes("dir={english?'ltr':'rtl'}"));
  assert.ok(boundary.includes("lang={english?'en':'ar'}"));
  assert.ok(boundary.includes("title:'This page could not be loaded'"));
  assert.ok(boundary.includes("title:'تعذّر تحميل الصفحة'"));
  assert.ok(boundary.includes('role="alert"'));
});

test('safe fallback does not pull the internal mascot into public or error chrome', () => {
  const boundary = entry.slice(entry.indexOf('class AppErrorBoundary'), entry.indexOf('\nfunction FormPresentationPolicy'));
  assert.doesNotMatch(boundary, /WirdMascot|WirdEmpty/);
  const homeStart = app.indexOf('function HomePage()');
  const homeEnd = app.indexOf('\nfunction ', homeStart + 10);
  const home = app.slice(homeStart, homeEnd);
  assert.doesNotMatch(home, /WirdMascot|WirdEmpty/);
  assert.ok(mascot.includes('prefers-reduced-motion') || app.includes('prefers-reduced-motion'), 'existing internal mascot motion remains reduced-motion aware');
});

test('shared form sheet geometry and admin-managed prices remain unchanged', () => {
  assert.ok(sheet.includes('overflow-y:auto') && sheet.includes('overscroll-behavior:contain'));
  assert.ok(sheet.includes('body:has(details.form-disclosure[open][data-os223-presentation="sheet"]) .mobile-bottom-nav'));
  assert.ok(plans.includes('loadAcademyPlans') || plans.includes('loadPublicAcademyPlans') || plans.includes('loadAcademyPlan'));
  assert.ok(plans.includes('formatPlanPrice'));
});
