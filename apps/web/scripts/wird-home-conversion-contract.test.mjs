import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const app=read('../src/App.tsx')+'\n'+read('../src/PublicSiteSections.tsx');
const roleNavigation=read('../src/lib/role-navigation.ts');
const sync=read('../src/lib/sync.tsx')+'\n'+read('../src/lib/sync-public.ts');
const syncAdmin=read('../src/lib/sync-public-admin.ts');
const plans=read('../src/PlansAdmin.tsx');
const inquiries=read('../src/PlacementRequestsAdmin.tsx');
const funnel=read('../src/HomeFunnelAdmin.tsx');
const migration=read('../../../supabase/migrations/20261216120000_wird_040_public_inquiries_and_home_metrics.sql');
const css=read('../src/design-system.css');

test('homepage exposes the four real academy services in Arabic and English',()=>{
 for(const label of ['تحفيظ القرآن الكريم','أحكام التجويد ومخارج الحروف','نور البيان','العربية لغير الناطقين بها','Quran memorization','Tajweed and articulation','Noor Al-Bayan','Arabic for non-native speakers'])assert.ok(app.includes(label),label);
 assert.match(app,/function PublicServices/);
});

test('public plans remain admin-managed and never hardcode prices',()=>{
 assert.match(app,/loadAcademyPlans\(true\)/);
 assert.match(sync,/rpc\('public_academy_plans',\{p_academy_slug:'wird-academy'\}\)/);
 assert.doesNotMatch(sync,/rpc\('public_academy_plans',\{p_academy_id:/);
 assert.match(app,/plan\.price\.toLocaleString\(languageLocale\(\)\)/);
 assert.match(plans,/saveAcademyPlan/);
 assert.match(plans,/loadAcademyPlans/);
 assert.match(app,/الباقات قريبًا/);
});

test('placement and contact requests are submitted for admin review',()=>{
 assert.match(app,/submitPublicInquiry/);
 assert.match(sync,/rpc\('submit_public_inquiry'/);
 assert.match(migration,/create table if not exists quran_academy\.public_inquiries/);
 assert.match(migration,/private\.is_academy_admin\(academy_id\)/);
 assert.match(migration,/reviewed_by uuid/);
 assert.match(inquiries,/reviewPublicInquiry/);
 assert.match(app,/tab==='placement'/);
 assert.match(roleNavigation,/طلبات تحديد المستوى/);
});

test('homepage FAQ and contact route contain only factual, configured-safe copy',()=>{
 assert.match(app,/function PublicFaq/);
 assert.match(app,/Frequently asked questions/);
 assert.match(app,/Request contact/);
 assert.match(app,/id="placement-request"/);
 assert.match(app,/لا نستخدم أدوات تتبع إعلانية/);
});

test('funnel metrics are aggregate-only and disabled unless owner enables them',()=>{
 assert.match(sync,/VITE_PUBLIC_HOME_ANALYTICS_ENABLED!=='true'/);
 assert.match(syncAdmin,/VITE_PUBLIC_HOME_ANALYTICS_ENABLED!=='true'/);
 assert.match(sync,/rpc\('record_public_home_event'/);
 assert.match(migration,/public_home_daily_events/);
 assert.match(migration,/event_count bigint/);
 assert.doesNotMatch(migration,/visitor_id|session_id|ip_address|user_agent/i);
 assert.match(funnel,/القياس قريبًا/);
 assert.match(funnel,/Coming soon/);
 assert.match(funnel,/No events will be collected until the owner approves activation/);
 assert.match(app,/recordPublicHomeEvent\('home_view'\)/);
});

test('new home sections reuse the existing responsive design system',()=>{
 assert.match(css,/\.public-service-grid/);
 assert.match(css,/\.public-inquiry-form/);
 assert.match(css,/\.public-faq-list/);
 assert.match(css,/@media\(max-width:760px\)/);
});

test('demo-only role sessions never masquerade as authenticated inquiry or report data',()=>{
 assert.match(sync,/export function isAcademyDemoSession\(\): boolean/);
 assert.match(sync,/!identity\.authUserId/);
 assert.match(sync,/identity\.email\.toLowerCase\(\)\.endsWith\('@ward\.demo'\)/);
 assert.match(app,/function isLocalDemoUser\(user:User\|null\|undefined\):boolean/);
 assert.match(app,/<PlacementRequestsAdmin demoSession=\{isLocalDemoUser\(user\)\}\/?>/);
 assert.match(inquiries,/function PlacementRequestsAdmin\(\{demoSession\}:\{demoSession:boolean\}\)/);
 assert.match(inquiries,/if\(demoSession\)\{setRows\(\[\]\);setError\(''\);setLoading\(false\);return\}/);
 assert.match(inquiries,/Real requests appear after signing in with a verified admin account/);
 assert.match(app,/function AdminReports\([^]*demoSession:boolean\}\)/);
 assert.match(app,/const cloudMode=isAcademyAuthConfigured\(\)&&!demoSession/);
 assert.match(app,/<AdminReports[^>]+demoSession=\{isLocalDemoUser\(user\)\}/);
 assert.match(app,/Local demo data — not real records/);
});

test('admin inquiry failure never masquerades as a successfully empty request list',()=>{
 assert.match(inquiries,/catch\{setError\(tx\(/);
 assert.match(inquiries,/Placement requests are currently unavailable\. Please try again\./);
 assert.match(inquiries,/error\?<div className="panel public-inquiry-load-error">/);
 assert.match(inquiries,/\/div>:loading\?<p role="status">\{tx\('جارٍ تحميل الطلبات…','Loading requests…'\)\}<\/p>:rows\.length===0\?/);
 assert.match(inquiries,/<p className="form-error" role="alert">\{error\}<\/p>/);
 assert.match(inquiries,/Try again/);
 assert.match(inquiries,/onClick=\{\(\)=>void refresh\(\)\}/);
 assert.doesNotMatch(inquiries,/!error&&rows\.length===0/);
});
