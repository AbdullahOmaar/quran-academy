import type { AppContext } from './learning';
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
async function rpc<T>(name: string, args: Record<string, unknown>): Promise<T> {
  const access = sessionStorage.getItem('wird-token') || localStorage.getItem('werd_access_token');
  if (!url || !anon || !access) throw new Error('سجّل الدخول وتأكد من إعداد اتصال الأكاديمية.');
  const response = await fetch(`${url.replace(/\/$/, '')}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: { apikey: anon, Authorization: `Bearer ${access}`, 'Content-Type': 'application/json', 'Accept-Profile': 'quran_academy', 'Content-Profile': 'quran_academy' },
    body: JSON.stringify(args),
  });
  const body = await response.text();
  if (!response.ok) throw new Error(body || 'تعذر تحميل البيانات.');
  return JSON.parse(body) as T;
}
export type ChatContact = { membership_id: string; person_id: string; display_name: string; role: string };
export type AssignedStudent = { student_profile_id: string; display_name: string };
export async function listChatContacts(context: AppContext) {
  return rpc<ChatContact[]>('qa_chat_contacts', { p_tenant: context.tenantId });
}
export async function listAssignedStudents(context: AppContext) {
  return rpc<AssignedStudent[]>('qa_assigned_students', { p_tenant: context.tenantId });
}
