import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const root=new URL('../../../',import.meta.url);
const read=path=>readFileSync(new URL(path,root),'utf8');
const app=read('apps/web/src/App.tsx'),errorForm=read('apps/web/src/SessionRecitationErrorForm.tsx'),sync=read('apps/web/src/lib/sync.tsx'),loop=read('apps/web/src/LearningLoopPanel.tsx');
const migration=read('supabase/migrations/20261217130000_wird_025_027_learning_progress.sql');
const sql=read('supabase/tests/wird_025_027_learning_progress_contract.sql');
const css=read('apps/web/src/bottom-sheet-standard.css');

test('WIRD-025 plan days bind only to a lesson and assessment for the same learner',()=>{
 assert.match(sync,/session_id,assessment_id/);
 assert.match(sync,/sessionId:r\.session_id,assessmentId:r\.assessment_id/);
 assert.match(sync,/session_id:input\.sessionId\|\|null,assessment_id:input\.assessmentId\|\|null/);
 assert.match(migration,/Plan day session must belong to the plan student/);
 assert.match(migration,/Plan day assessment must belong to the plan student/);
 assert.match(migration,/Plan day assessment must belong to the linked lesson/);
 assert.ok(migration.includes('as $')&&migration.includes('A learner-facing recitation note is required'));
 assert.match(loop,/Linked lesson/);assert.match(loop,/Linked assessment/);assert.match(loop,/Today’s Wird/);
});
test('WIRD-026 teacher records errors from the lesson page with one atomic RPC',()=>{
 const start=app.indexOf('function SessionDetailPage'),end=app.indexOf('function SessionDetailRoute',start),page=app.slice(start,end);
 assert.match(page,/SessionRecitationErrorForm session=\{session\} students=\{students\}/);
 assert.match(errorForm,/recordSessionRecitationError\(\{sessionId:session\.syncSessionIds\?\.\[studentId\]\|\|session\.id/);
 assert.match(errorForm,/sheetOpen&&createPortal/);assert.match(errorForm,/onClick=\{\(\)=>setSheetOpen\(true\)\}/);assert.match(errorForm,/data-os223-presentation=\{students\.length>1\?'page':'sheet'\}/);
 for(const text of ['رقم السورة','رقم الآية','نوع الخطأ','ملاحظة خاصة بالمعلم'])assert.ok(errorForm.includes(text));
 assert.match(sync,/rpc\('record_session_recitation_error'/);
 assert.match(migration,/language plpgsql security invoker/);
 assert.match(migration,/Invalid Quran surah or ayah reference/);
});
test('WIRD-027 progress and WIRD-026 error reads wait for the authenticated session before private PostgREST requests',()=>{
 const progress=sync.slice(sync.indexOf('export async function loadHalaqaLearningProgress'),sync.indexOf('export async function recordSessionRecitationError'));
 const errors=sync.slice(sync.indexOf('export async function loadLearningAssessmentErrors'),sync.indexOf('export async function createLearningAssessmentError'));
 for(const reader of [progress,errors]){
  assert.match(reader,/await waitForAcademyAuthSession\(\)/);
  assert.match(reader,/client\.auth\.getUser\(\)/);
  assert.match(reader,/if\(authError\|\|!user\)/);
 }
 assert.match(sync,/rpc\('halaqa_learning_progress'/);
 assert.match(migration,/language sql stable security invoker/);
 assert.match(migration,/private\.can_read_student\(h\.academy_id,e\.student_id\)/);
 assert.match(loop,/إنجاز الحلقة/);assert.match(loop,/completedWirdDays/);assert.match(loop,/errorCount/);
});
test('negative SQL contract proves student, teacher and admin scopes and private-note isolation',()=>{
 for(const text of ['student A read student B plan','student A read student B plan days','student A modified student B plan day','student recorded a recitation error','student A read student B recitation errors','student A read private teacher notes','teacher A read an unassigned student error','teacher A modified an unassigned plan','unassigned teacher recorded an error','admin must see both errors'])assert.ok(sql.includes(text));
 assert.doesNotMatch(sql.slice(sql.indexOf('do $wird025027$'),sql.length),/^\s*(set local role authenticated|reset role);/m);
});
test('learning forms use the shared compact Bottom Sheet vs crowded full-page policy',()=>{
 assert.match(loop,/planSheetOpen&&createPortal/);assert.match(loop,/errorSheetOpen&&createPortal/);assert.match(loop,/setPlanSheetOpen/);assert.match(loop,/setErrorSheetOpen/);assert.equal((loop.match(/className="assessment-sheet-form"/g)||[]).length,3,'all three learning editors remain covered by the shared form presentation policy');assert.match(loop,/data-os223-presentation=\{user\.role==='admin'\?'page':'sheet'\}/);assert.match(errorForm,/data-os223-presentation=\{students\.length>1\?'page':'sheet'\}/);
 assert.match(css,/position:fixed!important;inset:auto 0 calc\(var\(--wird-bottom-nav-height\) \+ 2px\) 0!important/);assert.match(css,/z-index:2147483001!important/);assert.match(css,/overscroll-behavior:contain/);
});
