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
  const now = Date.now();
  let body: Record<string, unknown> = {};
  try {
    const parsed = await request.json().catch(() => ({}));
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) body = parsed;
  } catch {
    // Empty body keeps the legacy bounded batch mode.
  }

  let claimed: Array<{ id: string }> = [];
  if (Object.prototype.hasOwnProperty.call(body, 'operationIds')) {
    const operationIds = body.operationIds;
    if (!Array.isArray(operationIds) || operationIds.length < 1 || operationIds.length > 50 ||
      operationIds.some(id => typeof id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))) {
      return json({ error: 'Invalid targeted operation IDs' }, 400);
    }

    for (const operationId of [...new Set(operationIds as string[])]) {
      const { data: operation, error: readError } = await supabase.from('offline_operations')
        .select('id,status,next_attempt_at,lease_expires_at,attempt_count')
        .eq('id', operationId)
        .maybeSingle();
      if (readError) return json({ error: 'Targeted queue lookup failed' }, 503);
      if (!operation) continue;

      const nextAttemptAt = Date.parse(operation.next_attempt_at);
      const leaseExpiresAt = operation.lease_expires_at ? Date.parse(operation.lease_expires_at) : 0;
      const ready = ((operation.status === 'queued' || operation.status === 'retrying') &&
        Number.isFinite(nextAttemptAt) && nextAttemptAt <= now) ||
        (operation.status === 'processing' && Number.isFinite(leaseExpiresAt) && leaseExpiresAt <= now);
      if (!ready) continue;

      const timestamp = new Date(now).toISOString();
      const { data: lease, error: leaseError } = await supabase.from('offline_operations')
        .update({
          status: 'processing',
          claimed_by: workerId,
          lease_expires_at: new Date(now + 90000).toISOString(),
          attempt_count: operation.attempt_count + 1,
          last_attempt_at: timestamp,
          updated_at: timestamp,
        })
        .eq('id', operationId)
        .eq('status', operation.status)
        .eq('attempt_count', operation.attempt_count)
        .select('id')
        .maybeSingle();
      if (leaseError) return json({ error: 'Targeted queue claim failed' }, 503);
      if (lease) claimed.push(lease);
    }
  } else {
    let limit = 20;
    if (Number.isInteger(body.limit)) limit = Math.max(1, Math.min(50, Number(body.limit)));
    const { data: batch, error: claimError } = await supabase.rpc('claim_offline_operations', {
      p_worker_id: workerId,
      p_limit: limit,
      p_lease_seconds: 90,
    });
    if (claimError) return json({ error: 'Queue claim failed', code: claimError.code }, 503);
    claimed = batch ?? [];
  }

  const results: Array<{ id: string; status: string }> = [];
  for (const operation of claimed) {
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
