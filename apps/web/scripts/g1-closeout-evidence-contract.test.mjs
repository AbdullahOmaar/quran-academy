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


test('live admin lesson proof captures authenticated workspace bootstrap responses before route-only navigation', () => {
  const liveLessonProof = read('./live-filled-demo-390.mjs');
  const responseListener = liveLessonProof.indexOf("page.on('response',response=>");
  const login = liveLessonProof.indexOf('async function loginWithOwnerCredentials');
  const verify = liveLessonProof.indexOf('async function verifyLiveLesson');
  assert.ok(responseListener >= 0 && responseListener < login, 'capture REST responses before any authenticated role login');
  assert.ok(login >= 0 && verify > login);
  assert.match(liveLessonProof, /workspaceResponses\.push\(\{table,authUserId,status:response\.status\(\),response\}\)/);
  const lessonProof = liveLessonProof.slice(verify, liveLessonProof.indexOf('async function ', verify + 10));
  assert.match(lessonProof, /workspaceResponses\.findLast\(item=>item\.table===table&&item\.authUserId===identity\.id\)/);
  assert.doesNotMatch(lessonProof, /getBootstrapResponse\('attendance'\)/, 'admin dashboard bootstrap is not the attendance evidence source');
  assert.match(lessonProof, /getBootstrapResponse\('learning_records'\)/);
  assert.doesNotMatch(lessonProof, /getBootstrapResponse\('recitation_assessments'\)/);
  assert.doesNotMatch(lessonProof, /waitForResponse\(response=>response\.url\(\)\.includes\('\/rest\/v1\/(?:attendance|learning_records|recitation_assessments)'\)/);
  assert.match(liveLessonAssessment, /readRows\('recitation_assessments'/, 'dedicated authenticated lesson E2E owns persisted assessment readback');
  assert.match(liveLessonAssessment, /serverReadback:true/);
});
