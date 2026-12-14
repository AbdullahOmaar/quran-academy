import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });

const encoder = new TextEncoder();

async function matchesWorkerSecret(expected: string, supplied: string): Promise<boolean> {
  const suppliedBytes = encoder.encode(supplied);
  if (suppliedBytes.byteLength === 0 || suppliedBytes.byteLength > 512) return false;

  // Compare fixed-size digests to avoid leaking secret-prefix information through
  // a direct string equality check. The configured secret itself is validated below.
  const [expectedDigest, suppliedDigest] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(expected)),
    crypto.subtle.digest('SHA-256', suppliedBytes),
  ]);
  const expectedBytes = new Uint8Array(expectedDigest);
  const actualBytes = new Uint8Array(suppliedDigest);
  let mismatch = 0;
  for (let index = 0; index < expectedBytes.length; index += 1) {
    mismatch |= expectedBytes[index] ^ actualBytes[index];
  }
  return mismatch === 0;
}

Deno.serve(async (request: Request) => {
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const workerSecret = Deno.env.get('OS207_WORKER_SECRET');
  if (!workerSecret || encoder.encode(workerSecret).byteLength < 32) {
    return json({ error: 'Worker configuration is incomplete' }, 503);
  }
  const suppliedSecret = request.headers.get('x-os207-worker-secret');
  if (!suppliedSecret || !(await matchesWorkerSecret(workerSecret, suppliedSecret))) {
    return json({ error: 'Unauthorized' }, 401);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceRoleKey) return json({ error: 'Worker configuration is incomplete' }, 503);

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    db: { schema: 'quran_academy' },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const workerId = crypto.randomUUID();
  let limit = 20;
  try {
    const body = await request.json().catch(() => ({}));
    if (Number.isInteger(body?.limit)) limit = Math.max(1, Math.min(50, body.limit));
  } catch {
    // Empty body is valid; the bounded default batch is used.
  }

  const { data: claimed, error: claimError } = await supabase.rpc('claim_offline_operations', {
    p_worker_id: workerId,
    p_limit: limit,
    p_lease_seconds: 90,
  });
  if (claimError) return json({ error: 'Queue claim failed', code: claimError.code }, 503);

  const results: Array<{ id: string; status: string }> = [];
  for (const operation of claimed ?? []) {
    const { data: outcome, error: applyError } = await supabase.rpc('apply_claimed_academy_operation', {
      p_operation_id: operation.id,
      p_worker_id: workerId,
    });

    if (applyError) {
      const { data: retryStatus, error: finishError } = await supabase.rpc('finish_offline_operation', {
        p_operation_id: operation.id,
        p_worker_id: workerId,
        p_outcome: 'retrying',
        p_error_code: applyError.code ?? 'WORKER_APPLY_ERROR',
        p_error_message: applyError.message,
      });
      results.push({ id: operation.id, status: finishError ? 'lease_error' : String(retryStatus) });
      continue;
    }
    results.push({ id: operation.id, status: String(outcome) });
  }

  return json({
    workerId,
    claimed: claimed?.length ?? 0,
    applied: results.filter(item => item.status === 'applied').length,
    conflicts: results.filter(item => item.status === 'conflict').length,
    retrying: results.filter(item => item.status === 'retrying').length,
    results,
  });
});
