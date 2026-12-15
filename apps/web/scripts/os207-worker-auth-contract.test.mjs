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

test('worker authenticates the dedicated header before accessing service-role credentials', () => {
  const auth = position("request.headers.get('x-os207-worker-secret')");
  const serviceRole = position("Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')");
  assert.ok(auth < serviceRole, 'service-role credential lookup must follow worker-secret authentication');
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
