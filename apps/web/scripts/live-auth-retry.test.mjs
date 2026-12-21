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

test('auth retry captures a transient network failure and retries once', async () => {
  let attempt = 0;
  const waits = [];
  const page = {
    async waitForRequest(predicate, options) {
      assert.equal(options.timeout, 30000);
      attempt += 1;
      assert.equal(predicate(request(null, 'net::ERR_FAILED')), true);
      return attempt === 1
        ? request(null, 'net::ERR_FAILED')
        : request({ status: () => 200 });
    },
    async waitForFunction() {},
    async waitForTimeout(ms) { waits.push(ms); }
  };
  const result = await waitForSupabaseAuthSuccess(page, async () => {}, { role: 'teacher', maxAttempts: 2 });
  assert.equal(result.status(), 200);
  assert.deepEqual(waits, [750]);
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
      return request({ status: () => 400 });
    },
    async waitForFunction() { throw new Error('HTTP 400 must not retry'); },
    async waitForTimeout() { throw new Error('HTTP 400 must not retry'); }
  };
  await assert.rejects(
    waitForSupabaseAuthSuccess(page, async () => {}, { role: 'student' }),
    /student Supabase Auth returned HTTP 400/
  );
  assert.equal(attempts, 1);
});
