// Observe exactly one password grant. A timeout, network failure, or HTTP error is
// release-blocking evidence; never submit another password grant to make CI green.
const AUTH_TOKEN_PATH = /\/auth\/v1\/token(?:\?|$)/;


export async function waitForAcademyBootComplete(page, { timeoutMs = 30000 } = {}) {
  await page.locator('.academy-loader').waitFor({ state: 'attached', timeout: 15000 });
  await page.waitForFunction(() => {
    const loader = document.querySelector('.academy-loader');
    return Boolean(loader && loader.getAttribute('aria-hidden') === 'true' && !loader.classList.contains('visible'));
  }, null, { timeout: timeoutMs });
}

export async function waitForSupabaseAuthSuccess(page, submit, { role = 'role', timeoutMs = 30000 } = {}) {
  await waitForAcademyBootComplete(page);
  const isAuthRequest = request => request.method() === 'POST' && AUTH_TOKEN_PATH.test(request.url());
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
    throw new Error(role + ' Supabase Auth emitted no /auth/v1/token request within ' + timeoutMs + 'ms; ' + detail);
  }

  // Bound the response phase too: waitForRequest only bounds request creation.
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
    throw new Error(role + ' Supabase Auth request was observed but no response arrived within ' + timeoutMs + 'ms; password grant was not retried; networkFailure=' + JSON.stringify(request.failure() || null));
  }

  const response = responseResult.response;
  if (!response) {
    const failure = request.failure() || 'request ended without an HTTP response';
    throw new Error(role + ' Supabase Auth request failed without an HTTP response (' + failure + '); password grant was not retried');
  }

  const status = response.status();
  if (status === 200) return response;
  throw new Error(role + ' Supabase Auth returned HTTP ' + status + '; password grant was not retried');
}
