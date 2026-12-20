import { createClient } from "npm:@supabase/supabase-js@2.95.0"

const configuredOrigin = Deno.env.get("APP_ORIGIN") || "https://wirdacademy.pages.dev"
const allowedOrigins = new Set([configuredOrigin, "http://127.0.0.1:4173"])
const baseCorsHeaders = {
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
}

/**
 * Authenticated queue kick. The caller can trigger processing only when they have
 * an active academy membership and their own queued operation. The worker secret
 * remains server-side and is never returned to the browser.
 */
Deno.serve(async (request: Request) => {
  const origin = request.headers.get("Origin")
  const originAllowed = !origin || allowedOrigins.has(origin)
  const corsHeaders = {
    ...baseCorsHeaders,
    "Access-Control-Allow-Origin": origin && originAllowed ? origin : configuredOrigin,
  }
  const json = (body: Record<string, unknown>, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    })
  if (origin && !originAllowed) {
    return request.method === "OPTIONS"
      ? new Response("Origin not allowed.", { status: 403, headers: corsHeaders })
      : json({ error: "Origin not allowed." }, 403)
  }
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders })
  if (request.method !== "POST") return json({ error: "Method not allowed." }, 405)

  const authorization = request.headers.get("Authorization")
  if (!authorization?.startsWith("Bearer ")) return json({ error: "Authentication required." }, 401)

  const supabaseUrl = Deno.env.get("SUPABASE_URL")
  const publishableKey = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY")
  if (!supabaseUrl || !publishableKey) {
    return json({ error: "Trusted queue processing is not configured on the server." }, 503)
  }

  const userClient = createClient(supabaseUrl, publishableKey, {
    db: { schema: "quran_academy" },
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
  const { data: authData, error: authError } = await userClient.auth.getUser()
  if (authError || !authData.user) return json({ error: "Invalid or expired session." }, 401)
  const callerId = authData.user.id

  const { data: memberships, error: membershipError } = await userClient
    .from("academy_memberships")
    .select("academy_id,role")
    .eq("user_id", callerId)
    .eq("is_active", true)
  if (membershipError) return json({ error: "Could not verify active academy membership." }, 500)

  const allowedRoles = new Set(["owner", "admin", "teacher", "student"])
  const academyIds = [...new Set((memberships || [])
    .filter((row: { academy_id: string; role: string }) => allowedRoles.has(row.role))
    .map((row: { academy_id: string }) => row.academy_id))]
  if (!academyIds.length) return json({ error: "An active academy membership is required." }, 403)

  const body = await request.json().catch(() => ({}))
  const hasClientOperationIds = Object.prototype.hasOwnProperty.call(body || {}, "clientOperationIds")
  const clientOperationIds = hasClientOperationIds ? body.clientOperationIds : []
  if (hasClientOperationIds && (
    !Array.isArray(clientOperationIds) || clientOperationIds.length < 1 || clientOperationIds.length > 50 ||
    clientOperationIds.some((id: unknown) => typeof id !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))
  )) return json({ error: "Invalid client operation IDs." }, 400)

  let pendingQuery = userClient
    .from("offline_operations")
    .select("id,client_operation_id,status,next_attempt_at,lease_expires_at,created_at")
    .eq("created_by", callerId)
    .in("academy_id", academyIds)
    .in("status", ["queued", "retrying", "processing"])
  if (hasClientOperationIds) pendingQuery = pendingQuery.in("client_operation_id", [...new Set(clientOperationIds)])
  const { data: pending, error: queueError } = await pendingQuery
    .order("created_at", { ascending: true })
    .limit(hasClientOperationIds ? 50 : 20)
  if (queueError) return json({ error: "Could not verify the caller's queued operation." }, 500)
  const now = Date.now()
  const readyOperations = (pending || []).filter(row =>
    ((row.status === "queued" || row.status === "retrying") &&
      (!row.next_attempt_at || Date.parse(row.next_attempt_at) <= now)) ||
    (row.status === "processing" && Boolean(row.lease_expires_at) && Date.parse(row.lease_expires_at) <= now)
  )
  if (!readyOperations.length) return json({ status: "idle", claimed: 0, applied: 0, conflicts: 0, retrying: 0 })

  const workerSecret = Deno.env.get("OS207_WORKER_SECRET")
  if (!workerSecret || new TextEncoder().encode(workerSecret).byteLength < 32) {
    return json({ error: "Trusted queue processing is not configured on the server." }, 503)
  }

  let secretKeys: Record<string, string> = {}
  try {
    secretKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}")
  } catch {
    return json({ error: "Trusted worker secret API key is not configured on the server." }, 503)
  }
  const workerApiKey = secretKeys.default
  if (!workerApiKey) return json({ error: "Trusted worker secret API key is not configured on the server." }, 503)

  let workerResponse: Response
  try {
    workerResponse = await fetch(`${supabaseUrl.endsWith("/") ? supabaseUrl.slice(0, -1) : supabaseUrl}/functions/v1/process-offline-operations`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: workerApiKey,
        "x-os207-worker-secret": workerSecret,
      },
      body: JSON.stringify({ operationIds: readyOperations.map(operation => operation.id) }),
    })
  } catch {
    return json({ error: "The trusted worker could not be reached; queued operations remain pending." }, 502)
  }

  const workerPayload = await workerResponse.json().catch(() => null)
  if (!workerResponse.ok || !workerPayload || typeof workerPayload !== "object") {
    return json({ error: "The trusted worker did not accept the queued operations.", workerStatus: workerResponse.status }, 502)
  }

  return json({
    status: "processed",
    claimed: Number(workerPayload.claimed) || 0,
    applied: Number(workerPayload.applied) || 0,
    conflicts: Number(workerPayload.conflicts) || 0,
    retrying: Number(workerPayload.retrying) || 0,
  })
})
