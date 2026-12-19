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
const learningPanel = read('../src/LearningLoopPanel.tsx');
const databaseWorkflow = read('../../../.github/workflows/database-schema.yml');
const storageFixture = read('../../../supabase/tests/storage_rls_fixture.sql');
const profileMediaRls = read('../../../supabase/tests/profile_media_storage_rls.sql');
const homeworkRls = read('../../../supabase/tests/loop1304_homework_rls_contract.sql');
const learningRls = read('../../../supabase/tests/wird_025_027_learning_progress_contract.sql');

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

test('worker validates the owner-managed secret before reading service-role credentials', () => {
  const secret = worker.indexOf("Deno.env.get('OS207_WORKER_SECRET')");
  const header = worker.indexOf("request.headers.get('x-os207-worker-secret')");
  const serviceRole = worker.indexOf("Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')");
  assert.ok(secret >= 0 && header > secret && serviceRole > header);
  assert.match(worker, /byteLength < 32/);
  assert.match(worker, /return json\(\{ error: 'Unauthorized' \}, 401\)/);
  assert.match(workerAuthContract, /service-role credential lookup must follow worker-secret authentication/);
});


test('customer learning UI never exposes owner-only provider, cost, consent, retention or source governance notes', () => {
  assert.doesNotMatch(learningPanel, /WIRD-051|Provider, cost, consent and retention|اختيار المزود والتكلفة والموافقة والاحتفاظ بالبيانات|Text source and riwayah remain owner decisions|مصدر النص والرواية ما زالا قرار مالك/);
  assert.match(learningPanel, /Student audio is not sent to any provider/);
  assert.match(learningPanel, /last saved position is restored on reconnect/);
});


test('profile-media and homework-private Storage policies have behavioral disposable-Postgres coverage', () => {
  assert.match(storageFixture, /create schema if not exists storage/);
  assert.match(storageFixture, /create table if not exists storage\.objects/);
  assert.match(storageFixture, /create or replace function storage\.foldername/);
  assert.ok(databaseWorkflow.indexOf('storage_rls_fixture.sql') < databaseWorkflow.indexOf('Apply Wird schema to clean PostgreSQL'));
  assert.equal((databaseWorkflow.match(/profile_media_storage_rls\.sql/g) ?? []).length, 2, 'profile-media RLS must run against clean schema and ordered migrations');
  assert.match(profileMediaRls, /user A must read only their own folder/);
  assert.match(profileMediaRls, /user A inserted an object into user B folder/);
  assert.match(homeworkRls, /Student A must read only their own homework-private attachment/);
  assert.match(homeworkRls, /Assigned teacher must read only the assigned student homework attachments/);
  assert.match(homeworkRls, /Unassigned teacher can read homework-private attachments outside their roster/);
  assert.match(homeworkRls, /Academy admin must read both students homework-private attachments/);
});

test('recitation error private-note RLS is behaviorally scoped for student, assigned teacher and admin', () => {
  assert.match(learningRls, /student A must see their learner-safe error row/);
  assert.match(learningRls, /student A read private teacher notes/);
  assert.match(learningRls, /assigned teacher A must see only their private note/);
  assert.match(learningRls, /teacher A read another teacher private note/);
  assert.match(learningRls, /admin must see both teacher-private notes/);
});
