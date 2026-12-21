import test from 'node:test';
import assert from 'node:assert/strict';
import { waitForSupabaseAuthSuccess } from './live-auth-retry.mjs';

function request(response, failure = null, url = 'https://project.supabase.co/auth/v1/token?grant_type=password', method = 'POST') {
  return {
    method: () => method,
    url: () => url,
    response: async () => response,
    failure: () => failure
  };
}

function withBoot(page) {
  let loaderAttached = false;
  let bootComplete = false;
  const waitForRequest = page.waitForRequest.bind(page);
  page.locator = selector => {
    assert.equal(selector, '.academy-loader');
    return {
      async waitFor(options) {
        assert.deepEqual(options, { state: 'attached', timeout: 15000 });
        loaderAttached = true;
      }
    };
  };
  page.waitForFunction = async (predicate, _arg, options) => {
    assert.equal(loaderAttached, true, 'the loader must exist before its settled state is checked');
    assert.equal(options.timeout, 30000);
    assert.match(String(predicate), /aria-hidden/);
    assert.match(String(predicate), /classList\.contains\('visible'\)/);
    bootComplete = true;
  };
  page.waitForRequest = async (...args) => {
    assert.equal(bootComplete, true, 'Auth request observation must begin only after academy boot completes');
    return waitForRequest(...args);
  };
  return page;
}

function pageFor(candidate) {
  let attempts = 0;
  return withBoot({
    get attempts() { return attempts; },
    async waitForRequest(predicate, options) {
      assert.equal(options.timeout, 30000);
      attempts += 1;
      assert.ok(candidate, 'expected one Auth request candidate');
      assert.equal(predicate(candidate), true, 'only the Supabase Auth token POST may satisfy the waiter');
      return candidate;
    }
  });
}

test('auth request matcher accepts the real token endpoint and rejects unrelated requests', async () => {
  let predicate;
  const page = {
    async waitForRequest(matches) {
      predicate = matches;
      return request({ status: () => 200 });
    }
  };
  const result = await waitForSupabaseAuthSuccess(withBoot(page), async () => {}, { role: 'student' });
  assert.equal(result.status(), 200);
  assert.equal(predicate(request({ status: () => 200 })), true);
  assert.equal(predicate(request({ status: () => 200 }, null, 'https://project.supabase.co/rest/v1/profiles')), false);
  assert.equal(predicate(request({ status: () => 200 }, null, 'https://project.supabase.co/auth/v1/token?grant_type=password', 'GET')), false);
});

test('auth helper records a transient network failure without submitting another password grant', async () => {
  const page = pageFor(request(null, 'net::ERR_FAILED'));
  await assert.rejects(
    waitForSupabaseAuthSuccess(page, async () => {}, { role: 'teacher' }),
    /teacher Supabase Auth request failed without an HTTP response \(net::ERR_FAILED\); password grant was not retried/
  );
  assert.equal(page.attempts, 1);
});

test('auth helper fails immediately on HTTP 504 instead of retrying into a pass', async () => {
  const page = pageFor(request({ status: () => 504 }));
  await assert.rejects(
    waitForSupabaseAuthSuccess(page, async () => {}, { role: 'student' }),
    /student Supabase Auth returned HTTP 504; password grant was not retried/
  );
  assert.equal(page.attempts, 1);
});

test('auth helper fails immediately on HTTP 503 even when Retry-After is present', async () => {
  const page = pageFor(request({ status: () => 503, allHeaders: async () => ({ 'retry-after': '3' }) }));
  await assert.rejects(
    waitForSupabaseAuthSuccess(page, async () => {}, { role: 'teacher' }),
    /teacher Supabase Auth returned HTTP 503; password grant was not retried/
  );
  assert.equal(page.attempts, 1);
});

test('auth helper fails clearly when submit emits no token request', async () => {
  const page = {
    async waitForRequest() { throw new Error('request timeout'); }
  };
  await assert.rejects(
    waitForSupabaseAuthSuccess(withBoot(page), async () => {}, { role: 'admin', timeoutMs: 50 }),
    /admin Supabase Auth emitted no \/auth\/v1\/token request/
  );
});

test('auth helper does not retry credential or policy HTTP rejections', async () => {
  const page = pageFor(request({ status: () => 401 }));
  await assert.rejects(
    waitForSupabaseAuthSuccess(page, async () => {}, { role: 'student' }),
    /student Supabase Auth returned HTTP 401; password grant was not retried/
  );
  assert.equal(page.attempts, 1);
});

test('auth helper bounds a token request whose response never arrives', async () => {
  const pending = request(new Promise(() => {}));
  const page = {
    async waitForRequest(predicate) {
      assert.equal(predicate(pending), true);
      return pending;
    }
  };
  await assert.rejects(
    waitForSupabaseAuthSuccess(withBoot(page), async () => {}, { role: 'student', timeoutMs: 15 }),
    /student Supabase Auth request was observed but no response arrived within 15ms; password grant was not retried/
  );
});
