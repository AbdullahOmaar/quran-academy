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
