import { createClient } from "npm:@supabase/supabase-js@2.95.0"

const allowedOrigin = Deno.env.get("APP_ORIGIN") || "*"
const corsHeaders = {
  "Access-Control-Allow-Origin": allowedOrigin,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
}

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  })
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders })
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405)

  const authorization = request.headers.get("Authorization")
  if (!authorization?.startsWith("Bearer ")) return json({ error: "Authentication required" }, 401)

  const supabaseUrl = Deno.env.get("SUPABASE_URL")
  const publishableKey = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY")
  const secretKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || Deno.env.get("SUPABASE_SECRET_KEY")
  const academyId = Deno.env.get("ACADEMY_ID")
  if (!supabaseUrl || !publishableKey || !secretKey || !academyId) {
    return json({ error: "Account provisioning is not configured on the server." }, 503)
  }

  const userClient = createClient(supabaseUrl, publishableKey, {
    db: { schema: "quran_academy" },
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
  const adminClient = createClient(supabaseUrl, secretKey, {
    db: { schema: "quran_academy" },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })

  const { data: authData, error: authError } = await userClient.auth.getUser()
  if (authError || !authData.user) return json({ error: "Invalid or expired session." }, 401)
  const callerId = authData.user.id

  let payload: { name?: unknown; email?: unknown; phone?: unknown; role?: unknown; branchId?: unknown; studentId?: unknown }
  try {
    const parsed: unknown = await request.json()
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return json({ error: "Invalid JSON body." }, 400)
    payload = parsed as { name?: unknown; email?: unknown; phone?: unknown; role?: unknown; branchId?: unknown; studentId?: unknown }
  } catch {
    return json({ error: "Invalid JSON body." }, 400)
  }

  const name = typeof payload.name === "string" ? payload.name.trim() : ""
  const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : ""
  const phone = typeof payload.phone === "string" ? payload.phone.replace(/\D/g, "") : ""
  const role = payload.role
  const studentId = typeof payload.studentId === 'string' ? payload.studentId.trim() : ''
  const branchId = typeof payload.branchId === "string" && payload.branchId.trim() ? payload.branchId.trim() : null

  if (!name || name.length > 160) return json({ error: "A valid full name is required." }, 400)
  if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email) || email.length > 254) return json({ error: "A valid email address is required." }, 400)
  if (!/^01[0125][0-9]{8}$/.test(phone)) return json({ error: "A valid Egyptian mobile number is required." }, 400)
  if (role !== "student" && role !== "teacher" && role !== "guardian") return json({ error: "Unsupported account role." }, 400)
  if (role === "guardian" && !studentId) return json({ error: "A linked student is required for a guardian account." }, 400)

  // The caller's own membership is readable under the user-scoped RLS policy.
  const { data: callerMembership, error: membershipError } = await userClient
    .from("academy_memberships")
    .select("id,role,is_active")
    .eq("academy_id", academyId)
    .eq("user_id", callerId)
    .eq("is_active", true)
    .maybeSingle()
  if (membershipError || !callerMembership || !["owner", "admin"].includes(callerMembership.role)) {
    return json({ error: "Only an active academy owner or admin can invite members." }, 403)
  }

  const { data: duplicatePhone, error: phoneError } = await adminClient
    .from("profiles")
    .select("id")
    .eq("phone", phone)
    .maybeSingle()
  if (phoneError) return json({ error: "Could not validate the phone number." }, 500)
  if (duplicatePhone) return json({ error: "This phone number is already used by another account." }, 409)

  if (role === 'guardian') {
    const { data: linkedStudent, error: studentError } = await adminClient.from('students')
      .select('id').eq('academy_id', academyId).eq('id', studentId).eq('is_active', true).maybeSingle()
    if (studentError || !linkedStudent) return json({ error: 'The selected student is not active in this academy.' }, 400)
  }

  if (branchId) {
    const { data: branch, error: branchError } = await adminClient
      .from("branches")
      .select("id")
      .eq("academy_id", academyId)
      .eq("id", branchId)
      .eq("is_active", true)
      .maybeSingle()
    if (branchError || !branch) return json({ error: "The selected branch is not active in this academy." }, 400)
  }

  const { data: invite, error: inviteError } = await adminClient.auth.admin.inviteUserByEmail(email, {
    data: { full_name: name },
  })
  if (inviteError || !invite.user) {
    return json({ error: inviteError?.message || "Could not send the invitation." }, 409)
  }

  const authUserId = invite.user.id
  let membershipId: string | null = null
  let personId: string | null = null
  const table = role === "student" ? "students" : role === "teacher" ? "teachers" : "guardians"
  try {
    const { error: profileError } = await adminClient.from("profiles").insert({
      id: authUserId,
      full_name: name,
      phone,
    })
    if (profileError) throw profileError

    const { data: membership, error: createMembershipError } = await adminClient
      .from("academy_memberships")
      .insert({
        academy_id: academyId,
        user_id: authUserId,
        role,
        branch_id: branchId,
        is_active: true,
        created_by: callerId,
      })
      .select("id")
      .single()
    if (createMembershipError || !membership?.id) throw createMembershipError || new Error("Membership was not created.")
    membershipId = membership.id

    const { data: person, error: personError } = await adminClient
      .from(table)
      .insert({ academy_id: academyId, membership_id: membership.id })
      .select("id")
      .single()
    if (personError || !person?.id) throw personError || new Error("Role profile was not created.")
    personId = person.id

    if (role === "guardian") {
      const { error: linkError } = await adminClient.from("student_guardians").insert({
        academy_id: academyId, student_id: studentId, guardian_id: person.id,
        relationship: "guardian", can_view_reports: true,
      })
      if (linkError) throw linkError
    }

    return json({
      personId: person.id,
      authUserId,
      name,
      email,
      phone,
      role,
      ...(role === "guardian" ? { studentId } : {}),
      invitationSent: true,
    }, 201)
  } catch (error) {
    // Remove dependent domain rows first; the role-profile FK is intentionally restrictive.
    if (personId && role === "guardian") await adminClient.from("student_guardians").delete().eq("guardian_id", personId).eq("academy_id", academyId)
    if (personId) await adminClient.from(table).delete().eq("id", personId).eq("academy_id", academyId)
    if (membershipId) await adminClient.from("academy_memberships").delete().eq("id", membershipId).eq("academy_id", academyId)
    await adminClient.from("profiles").delete().eq("id", authUserId)
    await adminClient.auth.admin.deleteUser(authUserId)
    return json({ error: error instanceof Error ? error.message : "Account provisioning failed." }, 500)
  }
})
