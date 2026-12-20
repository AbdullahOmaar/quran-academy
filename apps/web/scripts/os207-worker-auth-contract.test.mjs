import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const worker = await readFile(new URL('../../../supabase/functions/process-offline-operations/index.ts', import.meta.url), 'utf8');

function position(fragment) {
  const index = worker.indexOf(fragment);
  assert.notEqual(index, -1, `missing worker security/runtime contract: ${fragment}`);
  return index;
}

test('worker rejects non-POST requests before reading credentials', () => {
  assert.ok(position("if (request.method !== 'POST')") < position("Deno.env.get('OS207_WORKER_SECRET')"));
});

test('worker fails closed when its configured secret is absent or shorter than 32 bytes', () => {
  assert.match(worker, /if \(!workerSecret \|\| encoder\.encode\(workerSecret\)\.byteLength < 32\)/);
  assert.match(worker, /return json\(\{ error: 'Worker configuration is incomplete' \}, 503\)/);
});

test('worker validates the secret API key and then the dedicated OS207 worker secret before database access', () => {
  assert.match(worker, /withSupabase\(\{ auth: "secret" \}/);
  const auth = position("request.headers.get('x-os207-worker-secret')");
  const database = position("context.supabaseAdmin.schema('quran_academy')");
  assert.ok(auth < database, 'OS207 worker-secret authentication must precede privileged database access');
  assert.match(worker, /return json\(\{ error: 'Unauthorized' \}, 401\)/);
});

test('secret comparison uses SHA-256 fixed-size digests and a full-length mismatch loop', () => {
  assert.match(worker, /crypto\.subtle\.digest\('SHA-256'/);
  assert.match(worker, /for \(let index = 0; index < expectedBytes\.length; index \+= 1\)/);
  assert.match(worker, /mismatch \|= expectedBytes\[index\] \^ actualBytes\[index\]/);
});

test('worker claims, applies, and finishes failed operations through trusted RPCs', () => {
  assert.match(worker, /rpc\('claim_offline_operations'/);
  assert.match(worker, /rpc\('apply_claimed_academy_operation'/);
  assert.match(worker, /rpc\('finish_offline_operation'/);
  assert.match(worker, /p_outcome: 'retrying'/);
});

test('targeted worker claims only requested operation IDs with an atomic compare-and-set lease', () => {
  assert.match(worker, /Object\.prototype\.hasOwnProperty\.call\(body, 'operationIds'\)/);
  assert.match(worker, /\.eq\('id', operationId\)/);
  assert.match(worker, /\.eq\('status', operation\.status\)/);
  assert.match(worker, /\.eq\('attempt_count', operation\.attempt_count\)/);
  assert.match(worker, /operationIds\.some\(id => typeof id !== 'string'/);
  assert.match(worker, /claimed = batch \?\? \[\]/);
});


const trigger = await readFile(new URL('../../../supabase/functions/trigger-offline-operations/index.ts', import.meta.url), 'utf8');

test('authenticated trigger verifies JWT, active membership and own queued operation before reading the worker secret', () => {
  const auth = trigger.indexOf('userClient.auth.getUser()');
  const membership = trigger.indexOf('.from("academy_memberships")');
  const queue = trigger.indexOf('.from("offline_operations")');
  const secret = trigger.indexOf('Deno.env.get("OS207_WORKER_SECRET")');
  const worker = trigger.indexOf('/functions/v1/process-offline-operations');
  assert.ok(auth >= 0 && auth < membership && membership < queue && queue < secret && secret < worker);
  assert.match(trigger, /Authorization: authorization/);
  assert.match(trigger, /\.eq\("is_active", true\)/);
  assert.match(trigger, /\.eq\("created_by", callerId\)/);
  assert.match(trigger, /\.in\("status", \["queued", "retrying", "processing"\]\)/);
  assert.match(trigger, /\.order\("created_at", \{ ascending: true \}\)/);
  assert.match(trigger, /JSON\.stringify\(\{ operationIds: readyOperations\.map\(operation => operation\.id\) \}\)/);
});

test('authenticated trigger keeps the worker secret server-side and invokes only the secret-protected worker', () => {
  assert.match(trigger, /"x-os207-worker-secret": workerSecret/);
  assert.match(trigger, /apikey: workerApiKey/);
  assert.doesNotMatch(trigger, /SUPABASE_SERVICE_ROLE_KEY|console\.(log|info|warn).*workerSecret/);
  assert.match(trigger, /byteLength < 32/);
  assert.match(trigger, /Access-Control-Allow-Methods/);
});


test('authenticated trigger dispatches only caller-owned requested operations and the browser supplies those IDs', async () => {
  assert.match(trigger, /hasClientOperationIds/);
  assert.match(trigger, /clientOperationIds\.some\(\(id: unknown\) => typeof id !== "string"/);
  assert.match(trigger, /\.in\("client_operation_id", \[\.\.\.new Set\(clientOperationIds\)\]\)/);
  assert.match(trigger, /\.eq\("created_by", callerId\)/);
  assert.match(trigger, /readyOperations\.map\(operation => operation\.id\)/);
  const sync = await readFile(new URL('../src/lib/sync.tsx', import.meta.url), 'utf8');
  assert.match(sync, /const userItems = items\.filter\(item => item\.authUserId === user\.id\)/);\n  assert.match(sync, /userItems\.filter\(item => item\.accepted\)\.map\(item => item\.operation\.id\)/);
  assert.match(sync, /body: \{ clientOperationIds: items\.filter\(item => item\.authUserId === user\.id && item\.accepted\)\.map\(item => item\.operation\.id\) \}/);
});
