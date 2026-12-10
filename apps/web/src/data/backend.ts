// Backend service layer — Supabase PostgREST, schema quran_academy, RLS enforced.
// Authenticated requests only see their memberships; demo data is fallback offline.
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export async function fetchHalaqat(accessToken: string) {
  if (!url || !anon) throw new Error('backend not configured');
  const res = await fetch(`${url}/rest/v1/halaqat?select=id,name,surah,tenant_id`, {
    headers: {
      apikey: anon,
      Authorization: `Bearer ${accessToken}`,
      'Accept-Profile': 'quran_academy',
    },
  });
  if (!res.ok) throw new Error(`backend ${res.status}`);
  return res.json() as Promise<{ id: string; name: string; surah: string; tenant_id: string }[]>;
}

export async function submitRecitation(accessToken: string, body: {
  tenant_id: string; student_profile_id: string; range_text: string; grade: string;
}) {
  if (!url || !anon) throw new Error('backend not configured');
  const res = await fetch(`${url}/rest/v1/recitations`, {
    method: 'POST',
    headers: {
      apikey: anon,
      Authorization: `Bearer ${accessToken}`,
      'Content-Profile': 'quran_academy',
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`backend ${res.status}`);
  return res.json();
}

export async function fetchMemberships(accessToken: string) {
  if (!url || !anon) throw new Error('backend not configured');
  const res = await fetch(`${url}/rest/v1/tenant_memberships?select=id,tenant_id,role,branch_scope_id`, {
    headers: { apikey: anon, Authorization: `Bearer ${accessToken}`, 'Accept-Profile': 'quran_academy' },
  });
  if (!res.ok) throw new Error(`backend ${res.status}`);
  return res.json() as Promise<{ id: string; tenant_id: string; role: string; branch_scope_id: string | null }[]>;
}

export async function fetchStudents(accessToken: string, tenantId: string) {
  if (!url || !anon) throw new Error('backend not configured');
  const res = await fetch(`${url}/rest/v1/student_profiles?select=id,person_id,tenant_id&tenant_id=eq.${tenantId}`, {
    headers: { apikey: anon, Authorization: `Bearer ${accessToken}`, 'Accept-Profile': 'quran_academy' },
  });
  if (!res.ok) throw new Error(`backend ${res.status}`);
  return res.json() as Promise<{ id: string; person_id: string; tenant_id: string }[]>;
}

export async function signIn(email: string, password: string) {
  if (!url || !anon) throw new Error('backend not configured');
  const res = await fetch(`${url}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { apikey: anon, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error('بيانات الدخول غير صحيحة');
  return res.json() as Promise<{ access_token: string; user: { id: string; email: string } }>;
}
