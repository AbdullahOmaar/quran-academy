import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const plans=read('../src/PlansAdmin.tsx');
const requests=read('../src/PlacementRequestsAdmin.tsx');
const funnel=read('../src/HomeFunnelAdmin.tsx');
const bottomSheetVisual=read('./bottom-sheet-visual.mjs');
const liveFilledDemo=read('./live-filled-demo-390.mjs');
const roleBottomSheet=read('./role-bottom-sheet-matrix.mjs');

test('admin plan, placement and analytics screens resolve copy from the active app language',()=>{
 for(const [name,source] of [['PlansAdmin',plans],['PlacementRequestsAdmin',requests],['HomeFunnelAdmin',funnel]]){
  assert.match(source,/const tx=\(ar:string,en:string\)=>document\.documentElement\.lang==='en'\?en:ar/,name+' must use the active app language');
 }
 assert.match(plans,/new Intl\.NumberFormat\(locale\(\)/,'plan prices must use the active locale');
 assert.match(requests,/toLocaleString\(document\.documentElement\.lang==='en'\?'en-US':'ar-EG'\)/,'request dates must use the active locale');
});

test('admin plans remain canonical and dynamically priced, without demo prices',()=>{
 assert.match(plans,/loadAcademyPlans\(\)/);
 assert.match(plans,/saveAcademyPlan\(/);
 assert.match(plans,/loadAcademySubscriptions\(/);
 assert.doesNotMatch(plans,/presentationPlans/,'demo-only placeholder plans must not masquerade as canonical records');
 assert.match(plans,/if\(demo\)\{setPlans\(\[\]\);setSubs\(\[\]\)/,'demo mode must not render invented plan records');
 assert.match(plans,/className="form-disclosure plan-editor-page"/,'the dense plan editor must remain a dedicated full page');
 assert.doesNotMatch(plans,/data-os223-force-sheet="true"/,'the plan editor must not be forced into a Bottom Sheet');
 assert.ok(plans.includes("formatPlanPrice(plan.price,plan.currency||'EGP')"),'published prices must come from canonical plan records');
 assert.ok(plans.includes("formatPlanPrice(p.price,p.currency||'EGP')"),'student assignment options must use the same guarded canonical price formatter');
 assert.ok(plans.includes("status==='expired'?tx('منتهية','Expired')"),'expired subscription states must be explicit rather than mislabeled as pending');
});

test('dormant/demo admin surfaces show a designed Coming soon state',()=>{
 assert.match(plans,/className="feature-coming-soon"/);
 assert.match(requests,/className="feature-coming-soon"/);
 assert.match(funnel,/className="feature-coming-soon"/);
 assert.match(funnel,/!enabled\?/,'analytics must remain disabled unless explicitly enabled');
 assert.match(funnel,/No events will be collected until the owner approves activation/,'disabled analytics must clearly preserve the owner gate');
 assert.match(bottomSheetVisual,/plan-coming-soon/,'390px Bottom Sheet visual audit must expect the designed demo state');
 assert.match(bottomSheetVisual,/comingSoonVisible/);
 assert.match(liveFilledDemo,/Demo mode does not show real plans or prices/);
 assert.match(roleBottomSheet,/plan-coming-soon/,'role matrix must not expect invented demo plan cards');
 assert.match(roleBottomSheet,/comingSoonVisible/);
});

test('backend errors are replaced with safe user-facing copy',()=>{
 for(const [name,source] of [['PlansAdmin',plans],['PlacementRequestsAdmin',requests],['HomeFunnelAdmin',funnel]]){
  assert.doesNotMatch(source,/error\.message|String\(error\)|JSON\.stringify\(error\)|\{error\.message\}/,name+' must not expose raw backend errors');
 }
 assert.match(plans,/Could not load plans and subscriptions\. Please try again\./);
 assert.match(requests,/Placement requests are currently unavailable\. Please try again\./);
 assert.match(funnel,/Aggregated analytics are currently unavailable\./);
});

test('the plan editor is read-only in demo mode and does not invent a price',()=>{
 assert.match(plans,/disabled=\{demo\|\|busy\|\|!draft\.name\.trim\(\)\}/);
 assert.match(plans,/Plan management coming soon/);
 assert.match(plans,/Price unavailable/);
});
