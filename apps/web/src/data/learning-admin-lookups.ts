import type { AppContext } from './learning';
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export type AdminOption = { kind: 'teacher' | 'student' | 'halaqa'; id: string; label: string; teacher_profile_id: string | null };
export async function listAdminSessionOptions(context: AppContext): Promise<AdminOption[]> {
  const access = sessionStorage.getItem('wird-token') || localStorage.getItem('werd_access_token');
  if (!url || !anon || !access) throw new Error('سجّل الدخول أولًا.');
  const response = await fetch(`${url.replace(/\/$/, '')}/rest/v1/rpc/qa_admin_session_options`, {
    method: 'POST', headers: { apikey: anon, Authorization: `Bearer ${access}`, 'Content-Type': 'application/json', 'Accept-Profile': 'quran_academy', 'Content-Profile': 'quran_academy' },
    body: JSON.stringify({ p_tenant: context.tenantId }),
  });
  const body = await response.text();
  if (!response.ok) throw new Error(body || 'تعذر تحميل اختيارات الحصص.');
  return JSON.parse(body) as AdminOption[];
}
