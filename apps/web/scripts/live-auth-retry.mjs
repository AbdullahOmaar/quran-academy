const AUTH_TOKEN_PATH = /\/auth\/v1\/token(?:\?|$)/;

function isTransientNetworkFailure(failure) {
  return /net::ERR_(?:FAILED|TIMED_OUT|CONNECTION_RESET|CONNECTION_CLOSED|NETWORK_CHANGED|NAME_NOT_RESOLVED)/i.test(String(failure || ''));
}

/**
 * Wait for the actual Supabase password-token request and its response.
 * Network-level failures are recorded distinctly from an absent request or an HTTP rejection.
 * Only transient network errors and HTTP 5xx responses receive one bounded retry.
 */
export async function waitForSupabaseAuthSuccess(page, submit, { role = 'account', timeoutMs = 20000, maxAttempts = 2 } = {}) {
  const attempts = [];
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
      throw new Error(`${role} Supabase Auth submit produced no /auth/v1/token request within ${timeoutMs}ms; ${detail}; attempts=${JSON.stringify(attempts)}`);
    }

    const response = await request.response();
    if (!response) {
      const failure = request.failure() || 'request ended without an HTTP response';
      attempts.push({ attempt, networkFailure: failure });
      if (attempt < maxAttempts && isTransientNetworkFailure(failure)) {
        await page.waitForTimeout(500 * attempt);
        continue;
      }
      throw new Error(`${role} Supabase Auth request failed without an HTTP response (${failure}); attempts=${JSON.stringify(attempts)}`);
    }

    const status = response.status();
    attempts.push({ attempt, status });
    if (status >= 200 && status < 300) return { status, attempts };
    if (status >= 500 && attempt < maxAttempts) {
      await page.waitForTimeout(500 * attempt);
      continue;
    }

    throw new Error(`${role} Supabase Auth rejected the request (HTTP ${status}); attempts=${JSON.stringify(attempts)}`);
  }

  throw new Error(`${role} Supabase Auth did not succeed after ${maxAttempts} attempts; attempts=${JSON.stringify(attempts)}`);
}
