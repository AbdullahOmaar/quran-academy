import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const plans = readFileSync(new URL('../src/PlansAdmin.tsx', import.meta.url), 'utf8')
const mushaf = readFileSync(new URL('../src/LiveMushafPanel.tsx', import.meta.url), 'utf8')
const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
const livePostponement = readFileSync(new URL('live-postponement-390.mjs', import.meta.url), 'utf8')
const workflow = readFileSync(new URL('../../../.github/workflows/typescript-build.yml', import.meta.url), 'utf8')

test('new admin packages are drafts and the editor cannot activate public prices', () => {
  assert.match(plans, /isActive:false/)
  assert.match(plans, /isActive:draft\.id\?draft\.isActive:false/)
  assert.match(plans, /checked=\{draft\.isActive\} disabled/)
  assert.match(plans, /اعتماد المالك/)
  assert.doesNotMatch(plans, /onChange=\{e=>set\('isActive',e\.target\.checked\)\}/)
  assert.match(plans, /saveAcademyPlan/)
  assert.match(plans, /loadAcademyPlans/)
})

test('lesson reader remains corpus-gated and never invents Quran text or word segmentation', () => {
  assert.match(mushaf, /corpus\?\.approved/)
  assert.match(mushaf, /sourceName/)
  assert.match(mushaf, /sourceVersion/)
  assert.match(mushaf, /checksum/)
  assert.match(mushaf, /license/)
  assert.match(mushaf, /\^\[a-f0-9\]\{64\}\$/)
  assert.match(mushaf, /words\.length/)
  assert.match(mushaf, /قريبًا/)
  assert.match(mushaf, /No placeholder Quran text/)
  assert.doesNotMatch(mushaf, /split\(\s*['"]\s*['"]\s*\)/)
})

test('approved word selection exposes accessible highlight metadata and role-aware live sync', () => {
  assert.match(mushaf, /aria-pressed=\{selectedId === word\.id\}/)
  assert.match(mushaf, /aria-current=\{selectedId === word\.id \? 'true' : undefined\}/)
  assert.match(mushaf, /data-word-id=\{word\.id\}/)
  assert.match(mushaf, /data-surah-id=\{word\.surahId\}/)
  assert.match(mushaf, /data-ayah-number=\{word\.ayahNumber\}/)
  assert.match(mushaf, /broadcastAcademyQuranPosition/)
  assert.match(mushaf, /subscribeAcademyQuranPosition/)
  assert.ok(app.includes(`<LiveMushafPanel sessionId={session.id} role={isTeacher?'teacher':'student'} words={[]}/>`))
})

test('live postponement proof uses owner-designated disposable session and verifies both roles', () => {
  assert.match(livePostponement, /LIVE_DEMO_POSTPONEMENT_SESSION_ID/)
  assert.match(livePostponement, /LIVE-CI-POSTPONEMENT-/)
  assert.match(livePostponement, /request\(\)\.method\(\) === 'POST'/)
  assert.match(livePostponement, /request\(\)\.method\(\) === 'GET'/)
  assert.match(livePostponement, /request\(\)\.method\(\) === 'PATCH'/)
  assert.match(livePostponement, /persistedAfterReload: true/)
  assert.match(livePostponement, /scheduleMutation: 'none/)
  assert.match(workflow, /Verify live student postponement reaches admin and persists the decision at 390px/)
  assert.match(workflow, /LIVE_DEMO_POSTPONEMENT_SESSION_ID: \$\{\{ secrets\.LIVE_DEMO_POSTPONEMENT_SESSION_ID \}\}/)
})


test('public plans stay dynamic and the crowded admin editor is a dedicated page',()=>{
 const publicSite=readFileSync(new URL('../src/PublicSiteSections.tsx',import.meta.url),'utf8');
 const publicSync=readFileSync(new URL('../src/lib/sync-public.ts',import.meta.url),'utf8');
 assert.match(publicSite,/loadAcademyPlans\(true\)/);
 assert.match(publicSite,/plan\.price\.toLocaleString/);
 assert.match(publicSite,/plan\.currency/);
 assert.match(publicSite,/Plans and prices are managed directly by the academy\./);
 assert.match(publicSite,/Plans are being updated|Plans coming soon/);
 assert.match(publicSync,/public_academy_plans/);
 assert.match(plans,/loadAcademyPlans\(\)/);
 assert.match(plans,/saveAcademyPlan/);
 assert.match(plans,/className="plan-editor-page"/);
 assert.doesNotMatch(plans,/plan-editor-disclosure|<details[^>]*plan-editor/);
 assert.match(plans,/رمز ISO/);
 assert.match(plans,/set\('currency',e\.target\.value\.trim\(\)\.toUpperCase\(\)\)/);
 assert.match(plans,/style:'currency',currency:plan\.currency\|\|'EGP'/);
 assert.match(plans,/style:'currency',currency:p\.currency\|\|'EGP'/);
 assert.doesNotMatch(plans,/plan\.price\.toLocaleString\('ar-EG'\)\} ج\.م/);
 assert.match(plans,/isActive:draft\.id\?draft\.isActive:false/);
 assert.match(plans,/checked=\{draft\.isActive\} disabled/);
});
