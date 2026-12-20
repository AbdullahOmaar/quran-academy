import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const matrix = read('./localization-matrix.mjs');
const allowlist = JSON.parse(read('./localization-visible-arabic-allowlist.json'));
const schema = read('../../../supabase/schema.sql');
const migration = read('../../../supabase/migrations/20261214020000_os209_meeting_provider.sql');
const authorization = read('../../../supabase/tests/os207_operation_authorization.sql');
const worker = read('../../../supabase/functions/process-offline-operations/index.ts');
const workerAuthContract = read('./os207-worker-auth-contract.test.mjs');
const liveLessonAssessment = read('./live-lesson-assessment-e2e.mjs');

test('390px localization matrix keeps all 31 student, teacher and admin routes in AR/EN × light/dark', () => {
  const roleDefinition = matrix.slice(matrix.indexOf('const roles=['), matrix.indexOf('const waitReady='));
  const routes = roleDefinition.match(/\['[^']+','\/(?:student|teacher|admin)/g) ?? [];
  assert.equal(routes.length, 31, 'expected 10 student + 8 teacher + 13 admin routes');
  assert.match(matrix, /width:390,height:844/);
  assert.match(matrix, /for\(const lang of \['ar','en'\]\)/);
  assert.match(matrix, /for\(const theme of \['light','dark'\]\)/);
  assert.match(matrix, /if\(unclassified\.length\) throw new Error/);
  assert.match(matrix, /result\.documentWidth>390/);
  assert.ok(Object.keys(allowlist.classifications).length >= 50, 'Arabic data allowlist must remain explicit and reviewed');
});

test('teacher scheduling assignment authorization stays in canonical schema and ordered migration', () => {
  for (const source of [schema, migration]) {
    assert.match(source, /teacher is not assigned to this student/);
    assert.match(source, /assigned_session\.teacher_id = v_actor_teacher/);
    assert.match(source, /e\.status = 'active'/);
    assert.match(source, /e\.ends_on is null or e\.ends_on >= current_date/);
  }
});

test('disposable PostgreSQL authorization test retains positive, unassigned and withdrawn enrollment cases', () => {
  assert.match(authorization, /assigned teacher schedule should apply/);
  assert.match(authorization, /unassigned teacher schedule must be denied/);
  assert.match(authorization, /withdrawn enrollment must not authorize teacher scheduling/);
});

test('worker validates the secret API key and owner-managed worker secret before privileged database access', () => {
  const secret = worker.indexOf("Deno.env.get('OS207_WORKER_SECRET')");
  const header = worker.indexOf("request.headers.get('x-os207-worker-secret')");
  const database = worker.indexOf("context.supabaseAdmin.schema('quran_academy')");
  assert.ok(secret >= 0 && header > secret && database > header);
  assert.ok(worker.includes('withSupabase({ auth: "secret" }'));
  assert.match(worker, /byteLength < 32/);
  assert.match(worker, /return json\(\{ error: 'Unauthorized' \}, 401\)/);
  assert.ok(workerAuthContract.includes("assert.match(worker, /withSupabase"));
});


test('live admin lesson proof does not depend on optional dashboard bootstrap tables', () => {
  const liveLessonProof = read('./live-filled-demo-390.mjs');
  const verify = liveLessonProof.indexOf('async function verifyLiveLesson');
  assert.ok(verify >= 0);
  const lessonProof = liveLessonProof.slice(verify, liveLessonProof.indexOf('async function ', verify + 10));
  assert.doesNotMatch(liveLessonProof, /workspaceResponses|getBootstrapResponse/);
  assert.doesNotMatch(lessonProof, /learning_records|recitation_assessments/);
  assert.match(lessonProof, /sessionsPromise/);
  const waiter = lessonProof.indexOf('const sessionsPromise=page.waitForResponse');
  const refresh = lessonProof.indexOf("new Event('ward-workspace-refresh')");
  const route = lessonProof.indexOf('await navigateWithinAuthenticatedApp(role.lessonRoute)');
  assert.ok(waiter >= 0 && refresh > waiter && route > refresh, 'register the fresh sessions waiter, refresh workspace, then navigate to lesson');
  assert.match(lessonProof, /requestAuthSubject\\(response\\.request\\(\\)\\)===identity\\.id/, 'sessions readback must be scoped to the authenticated role identity');
  assert.match(lessonProof, /workspace-state.*visible/, 'wait for the refreshed workspace loading state');
  assert.match(lessonProof, /workspace-state.*hidden/, 'wait for the refreshed workspace snapshot to settle');
  assert.match(lessonProof, /realSessions\.find\(row=>visibleText\.includes\(row\.title\)\)/);
  assert.match(liveLessonAssessment, /readRows\('learning_records'/, 'dedicated authenticated lesson E2E owns persisted learning-record readback');
  assert.match(liveLessonAssessment, /readRows\('recitation_assessments'/, 'dedicated authenticated lesson E2E owns persisted assessment readback');
  assert.match(liveLessonAssessment, /serverReadback:true/);
});
