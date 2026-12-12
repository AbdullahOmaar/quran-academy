import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "method_not_allowed" }, 405);
  const url = Deno.env.get("SUPABASE_URL")!;
  const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return reply({ error: "unauthorized" }, 401);

  const caller = createClient(url, anon, { global: { headers: { Authorization: authHeader } } });
  const { data: authData, error: authError } = await caller.auth.getUser();
  if (authError || !authData.user) return reply({ error: "unauthorized" }, 401);

  const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
  const { data: account } = await admin.schema("quran_academy").from("user_accounts")
    .select("person_id").eq("auth_user_id", authData.user.id).maybeSingle();
  if (!account?.person_id) return reply({ error: "admin_required" }, 403);

  let input: { tenant_id?: string; display_name?: string; phone?: string; role?: string; branch_scope_id?: string | null };
  try { input = await req.json(); } catch { return reply({ error: "invalid_json" }, 400); }
  const phone = (input.phone ?? "").trim();
  const displayName = (input.display_name ?? "").trim();
  const tenantId = input.tenant_id ?? "";
  const role = input.role ?? "";
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) return reply({ error: "invalid_phone", message: "استخدم رقمًا دوليًا بصيغة +201xxxxxxxxx" }, 400);
  if (displayName.length < 2 || displayName.length > 120) return reply({ error: "invalid_name" }, 400);
  if (!/^[0-9a-f-]{36}$/i.test(tenantId)) return reply({ error: "invalid_tenant" }, 400);
  if (!["student", "teacher", "assistant"].includes(role)) return reply({ error: "invalid_role" }, 400);

  const { data: membership } = await admin.schema("quran_academy").from("tenant_memberships")
    .select("id").eq("tenant_id", tenantId).eq("person_id", account.person_id)
    .eq("status", "active").in("role", ["owner", "admin"]).maybeSingle();
  if (!membership) return reply({ error: "admin_required" }, 403);

  const { data: duplicate } = await admin.schema("quran_academy").from("persons")
    .select("id").eq("phone", phone).maybeSingle();
  if (duplicate) return reply({ error: "phone_exists", message: "رقم الهاتف مرتبط بحساب موجود بالفعل" }, 409);

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    phone, phone_confirm: false, user_metadata: { display_name: displayName },
  });
  if (createError || !created.user) return reply({ error: "auth_user_create_failed", message: createError?.message }, 400);

  const rollback = async () => { await admin.auth.admin.deleteUser(created.user!.id); };
  const { data: person, error: personError } = await admin.schema("quran_academy").from("persons")
    .insert({ display_name: displayName, phone }).select("id").single();
  if (personError || !person) { await rollback(); return reply({ error: "person_create_failed", message: personError?.message }, 500); }

  const { error: accountError } = await admin.schema("quran_academy").from("user_accounts")
    .insert({ person_id: person.id, auth_user_id: created.user.id });
  if (accountError) {
    await admin.schema("quran_academy").from("persons").delete().eq("id", person.id);
    await rollback(); return reply({ error: "account_link_failed", message: accountError.message }, 500);
  }

  const { data: newMembership, error: membershipError } = await admin.schema("quran_academy").from("tenant_memberships")
    .insert({ tenant_id: tenantId, person_id: person.id, role, branch_scope_id: input.branch_scope_id ?? null, status: "active" })
    .select("id").single();
  if (membershipError || !newMembership) {
    await admin.schema("quran_academy").from("user_accounts").delete().eq("person_id", person.id);
    await admin.schema("quran_academy").from("persons").delete().eq("id", person.id);
    await rollback(); return reply({ error: "membership_create_failed", message: membershipError?.message }, 500);
  }

  const profileTable = role === "student" ? "student_profiles" : role === "teacher" ? "teacher_profiles" : null;
  if (profileTable) {
    const { error: profileError } = await admin.schema("quran_academy").from(profileTable)
      .insert({ tenant_id: tenantId, membership_id: newMembership.id, person_id: person.id });
    if (profileError) {
      await admin.schema("quran_academy").from("tenant_memberships").delete().eq("id", newMembership.id);
      await admin.schema("quran_academy").from("user_accounts").delete().eq("person_id", person.id);
      await admin.schema("quran_academy").from("persons").delete().eq("id", person.id);
      await rollback(); return reply({ error: "profile_create_failed", message: profileError.message }, 500);
    }
  }

  return reply({ ok: true, person_id: person.id, membership_id: newMembership.id, auth_user_id: created.user.id, phone, role, next_step: "Send a phone OTP from the configured Supabase SMS provider when the user signs in." }, 201);
});

function reply(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
}
