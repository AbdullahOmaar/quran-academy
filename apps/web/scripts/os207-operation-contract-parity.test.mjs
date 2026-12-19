import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const contract = read('../src/lib/operations.d.ts');
const runtime = read('../src/lib/operations.js');
const migration = read('../../../supabase/migrations/20261213010000_wird_quran_academy.sql');
const worker = read('../../../supabase/functions/process-offline-operations/index.ts');
const recitationLinkMigration = read('../../../supabase/migrations/20261219160000_wird_028_link_recitation_to_session.sql');
const bootstrapSchema = read('../../../supabase/schema.sql');

const expected = ['session.schedule', 'attendance.mark', 'recitation.submit'];

function sorted(values) {
  return [...values].sort();
}

test('OS-207 operation allowlist is identical in TypeScript, runtime, and SQL', () => {
  const typeUnion = contract.match(/export type AcademyOperationType = ([^;]+);/);
  assert.ok(typeUnion, 'AcademyOperationType union must exist');
  const typeValues = [...typeUnion[1].matchAll(/'([^']+)'/g)].map((match) => match[1]);

  const runtimeValues = [...runtime.matchAll(/:\s*'([a-z]+\.[a-z]+)'/g)].map((match) => match[1]);
  const sqlAllowlist = migration.match(/v_op\.operation_type not in \(([^)]+)\)/);
  assert.ok(sqlAllowlist, 'trusted SQL applier must explicitly reject unknown operation types');
  const sqlValues = [...sqlAllowlist[1].matchAll(/'([^']+)'/g)].map((match) => match[1]);

  assert.deepEqual(sorted(typeValues), sorted(expected), 'client type union changed; update every trusted layer in the same PR');
  assert.deepEqual(sorted(runtimeValues), sorted(expected), 'runtime operation constants changed; update every trusted layer in the same PR');
  assert.deepEqual(sorted(sqlValues), sorted(expected), 'SQL allowlist changed; handlers and authorization tests must change together');
});

test('each allowlisted operation has a trusted SQL handler branch', () => {
  for (const operation of expected) {
    assert.ok(migration.includes(`v_op.operation_type = '${operation}'`), `missing trusted SQL handler for ${operation}`);
  }
});

test('worker claims and applies only through the trusted database RPCs', () => {
  assert.match(worker, /rpc\('claim_offline_operations'/);
  assert.match(worker, /rpc\('apply_claimed_academy_operation'/);
  assert.match(worker, /rpc\('finish_offline_operation'/);
  assert.match(worker, /OS207_WORKER_SECRET/);
  assert.match(worker, /encoder\.encode\(workerSecret\)\.byteLength < 32/, 'worker secret must be at least 32 UTF-8 bytes long');
  assert.match(worker, /matchesWorkerSecret\(workerSecret, suppliedSecret\)/, 'requests must verify the dedicated worker secret before service-role client creation');
  assert.match(worker, /crypto\.subtle\.digest\('SHA-256'/, 'secret comparison must not use direct string equality');
  assert.match(worker, /return json\(\{ error: 'Unauthorized' \}, 401\)/, 'missing or invalid worker secret must be rejected');
  assert.doesNotMatch(worker, /VITE_.*SERVICE_ROLE|SUPABASE_SERVICE_ROLE_KEY\s*=\s*['\"]/);
});

test('applied recitation operations persist the exact session relationship in migration and bootstrap schema', () => {
  assert.match(recitationLinkMigration, /student_id, teacher_id, session_id, record_type/);
  assert.match(recitationLinkMigration, /v_session\.teacher_id, v_session\.id/);
  assert.match(bootstrapSchema, /session_id uuid,[\s\S]*?record_type quran_academy\.learning_record_type/);
  assert.match(bootstrapSchema, /v_session\.teacher_id, v_session\.id/);
  assert.match(bootstrapSchema, /learning_records\(academy_id,session_id,student_id\)/);
});
