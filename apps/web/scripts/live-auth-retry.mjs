// Auth token requests are observed at the request layer so network failures are
// distinguishable from invalid credentials or a submit handler that emitted no request.
const AUTH_TOKEN_PATH = /\/auth\/v1\/token(?:\?|$)/;
const MAX_RETRY_AFTER_MS = 8000;

function isTransientNetworkFailure(failure) {
  return /net::ERR_(?:FAILED|TIMED_OUT|CONNECTION_RESET|CONNECTION_CLOSED|NETWORK_CHANGED|NAME_NOT_RESOLVED)/i.test(String(failure || ''));
}

function retryDelayMs(attempt, retryAfter) {
  const exponential = Math.min(1500 * (2 ** (attempt - 1)), MAX_RETRY_AFTER_MS);
  const raw = retryAfter?.trim();
  if (raw) {
    const seconds = Number(raw);
    const dateDelay = Number.isFinite(seconds) ? seconds * 1000 : Date.parse(raw) - Date.now();
    if (Number.isFinite(dateDelay) && dateDelay > 0) return Math.min(dateDelay, MAX_RETRY_AFTER_MS);
  }
  return exponential;
}

async function waitUntilLoginCanRetry(page) {
  await page.waitForFunction(() => {
    const button = document.querySelector('.login-card button[type="submit"]');
    return Boolean(button && !button.disabled);
  }, null, { timeout: 15000 }).catch(() => {});
}

export async function waitForSupabaseAuthSuccess(page, submit, { role = 'role', timeoutMs = 30000, maxAttempts = 5 } = {}) {
  const observed = [];
  const isAuthRequest = request => request.method() === 'POST' && AUTH_TOKEN_PATH.test(request.url());

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const requestPromise = page.waitForRequest(isAuthRequest, { timeout: timeoutMs }).catch(() => null);
    let submitError = null;
    try {
      await submit();
    } catch (error) {
      submitError = error;
    }

    const request = await requestPromise;
    if (!request) {
      const detail = submitError ? String(submitError.message || submitError) : 'submit completed without an Auth token request';
      throw new Error(role + ' Supabase Auth emitted no /auth/v1/token request within ' + timeoutMs + 'ms; ' + detail + '; attempts=' + JSON.stringify(observed));
    }

    // Bound the response phase too: waitForRequest only bounds request creation.
    // A request that never receives response headers must not hang the whole CI job.
    let responseTimer;
    let responseResult;
    try {
      responseResult = await Promise.race([
        request.response().then(response => ({ response })),
        new Promise(resolve => {
          responseTimer = setTimeout(() => resolve({ timedOut: true }), timeoutMs);
        })
      ]);
    } finally {
      clearTimeout(responseTimer);
    }
    if (responseResult?.timedOut) {
      observed.push({ attempt, responseTimeoutMs: timeoutMs, networkFailure: request.failure() || null });
      throw new Error(role + ' Supabase Auth request was observed but no response arrived within ' + timeoutMs + 'ms; refusing to submit another password grant while the prior request may still be in flight; attempts=' + JSON.stringify(observed));
    }
    const response = responseResult.response;
    if (!response) {
      const failure = request.failure() || 'request ended without an HTTP response';
      observed.push({ attempt, networkFailure: failure });
      if (attempt < maxAttempts && isTransientNetworkFailure(failure)) {
        const delay = retryDelayMs(attempt);
        observed[observed.length - 1].retryDelayMs = delay;
        await waitUntilLoginCanRetry(page);
        await page.waitForTimeout(delay);
        continue;
      }
      throw new Error(role + ' Supabase Auth request failed without an HTTP response (' + failure + '); attempts=' + JSON.stringify(observed));
    }

    const status = response.status();
    observed.push({ attempt, status });
    if (status === 200) return response;
    if (status >= 500 && status <= 599 && attempt < maxAttempts) {
      const headers = await response.allHeaders?.().catch(() => ({})) || {};
      const retryAfter = headers['retry-after'] || headers['Retry-After'];
      const delay = retryDelayMs(attempt, retryAfter);
      observed[observed.length - 1].retryDelayMs = delay;
      await waitUntilLoginCanRetry(page);
      await page.waitForTimeout(delay);
      continue;
    }

    throw new Error(role + ' Supabase Auth returned HTTP ' + status + '; only transient network failures and HTTP 5xx responses are retried. Attempts=' + JSON.stringify(observed));
  }

  throw new Error(role + ' Supabase Auth exhausted bounded transient retries: ' + JSON.stringify(observed));
}
