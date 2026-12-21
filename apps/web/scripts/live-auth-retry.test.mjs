import test from 'node:test';
import assert from 'node:assert/strict';
import { waitForSupabaseAuthSuccess } from './live-auth-retry.mjs';

function request(response, failure = null) {
  return {
    method: () => 'POST',
    url: () => 'https://project.supabase.co/auth/v1/token?grant_type=password',
    response: async () => response,
    failure: () => failure
  };
}

function pageFor(responses, waits = []) {
  let attempt = 0;
  return {
    async waitForRequest(predicate, options) {
      assert.equal(options.timeout, 30000);
      attempt += 1;
      return responses[attempt - 1];
    },
    async waitForFunction() {},
    async waitForTimeout(ms) { waits.push(ms); }
  };
}

test('auth retry captures transient network failure and retries', async () => {
  const waits = [];
  const page = pageFor([request(null, 'net::ERR_FAILED'), request({ status: () => 200 })], waits);
  const result = await waitForSupabaseAuthSuccess(page, async () => {}, { role: 'teacher', maxAttempts: 2 });
  assert.equal(result.status(), 200);
  assert.deepEqual(waits, [1500]);
});

test('auth retries HTTP 504 and succeeds only on an exact HTTP 200', async () => {
  const waits = [];
  const page = pageFor([
    request({ status: () => 504 }),
    request({ status: () => 504 }),
    request({ status: () => 200 })
  ], waits);
  const result = await waitForSupabaseAuthSuccess(page, async () => {}, { role: 'student' });
  assert.equal(result.status(), 200);
  assert.deepEqual(waits, [1500, 3000]);
});

test('auth helper exhausts five 504 responses as a hard failure', async () => {
  const waits = [];
  const page = pageFor(Array.from({ length: 5 }, () => request({ status: () => 504 })), waits);
  await assert.rejects(
    waitForSupabaseAuthSuccess(page, async () => {}, { role: 'admin' }),
    /admin Supabase Auth returned HTTP 504/
  );
  assert.deepEqual(waits, [1500, 3000, 6000, 8000]);
});

test('auth helper fails clearly when submit emits no token request', async () => {
  const page = {
    async waitForRequest() { throw new Error('request timeout'); },
    async waitForFunction() {},
    async waitForTimeout() {}
  };
  await assert.rejects(
    waitForSupabaseAuthSuccess(page, async () => {}, { role: 'admin', timeoutMs: 50 }),
    /admin Supabase Auth emitted no \/auth\/v1\/token request/
  );
});

test('auth helper does not retry credential or policy HTTP rejections', async () => {
  let attempts = 0;
  const page = {
    async waitForRequest() {
      attempts += 1;
      return request({ status: () => 401 });
    },
    async waitForFunction() { throw new Error('HTTP 401 must not retry'); },
    async waitForTimeout() { throw new Error('HTTP 401 must not retry'); }
  };
  await assert.rejects(
    waitForSupabaseAuthSuccess(page, async () => {}, { role: 'student' }),
    /student Supabase Auth returned HTTP 401/
  );
  assert.equal(attempts, 1);
});

test('auth retry honors bounded Retry-After header', async () => {
  const waits = [];
  const page = pageFor([
    request({ status: () => 503, allHeaders: async () => ({ 'retry-after': '3' }) }),
    request({ status: () => 200 })
  ], waits);
  const result = await waitForSupabaseAuthSuccess(page, async () => {}, { role: 'teacher', maxAttempts: 2 });
  assert.equal(result.status(), 200);
  assert.deepEqual(waits, [3000]);
});
