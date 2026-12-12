import type { AdminSectionId } from './data';

// Admin backend wiring (OS-189/OS-190) — every Gee admin section maps to
// its quran_academy table. 0001 tables are live; 0002 tables (attendance,
// finance, live, settings) answer handled «قريبًا» until migration review
// + isolation test, never a raw error (owner rule).
export const SECTION_TABLE: Record<Exclude<AdminSectionId, 'overview' | 'reports'>, string> = {
  academies: 'tenants',
  branches: 'branches',
  memberships: 'tenant_memberships',
  users: 'tenant_memberships',
  halaqat: 'halaqat',
  students: 'student_profiles',
  teachers: 'teacher_profiles',
  recitation: 'recitations',
  attendance: 'attendance_records',
  finance: 'invoices',
  live: 'live_sessions',
  settings: 'tenant_settings',
};

export interface AdminRow { name: string; detail: string; status: string; tone: 'ok' | 'warn' | 'bad' | 'info' }
export type AdminFetch =
  | { state: 'live'; rows: AdminRow[] }
  | { state: 'demo'; reason: string };

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export function mapRow(r: Record<string, unknown>): AdminRow {
  const person = (r.person && typeof r.person === 'object' ? r.person : {}) as Record<string, unknown>;
  const roleLabels: Record<string,string> = { owner: 'مالك', admin: 'أدمن', teacher: 'معلم', assistant: 'مساعد', student: 'طالب', guardian: 'ولي أمر' };
  const role = String(r.role ?? '');
  const name = String(person.display_name ?? r.display_name ?? r.name ?? r.range_text ?? r.period ?? roleLabels[role] ?? String(r.id ?? '').slice(0, 8) ?? 'بند');
  const detail = [roleLabels[role] ?? r.type ?? role, person.phone, r.branch_scope_id ? 'نطاق فرع محدد' : (role === 'owner' || role === 'admin' ? 'كل الأكاديمية' : null), r.surah, r.plan, r.grade, r.amount_egp ? `${r.amount_egp} ج.م` : null, r.starts_at]
    .filter(Boolean).join(' · ') || 'من قاعدة البيانات';
  const rawStatus = String(r.status ?? 'نشط');
  const status = role ? ({ active: 'نشط', suspended: 'موقوف', ended: 'منتهي' } as Record<string,string>)[rawStatus] ?? rawStatus : rawStatus;
  const tone = ['active', 'approved', 'paid', 'present', 'live', 'نشط'].includes(rawStatus) ? 'ok'
    : ['overdue', 'absent', 'rejected', 'suspended'].includes(rawStatus) ? 'bad'
    : ['pending', 'pending_review', 'submitted', 'scheduled'].includes(rawStatus) ? 'warn' : 'info';
  return { name, detail, status, tone };
}

export async function fetchAdminSection(
  section: AdminSectionId, accessToken: string | null,
  fetcher: typeof fetch = fetch, tenantId?: string,
): Promise<AdminFetch> {
  if (section === 'overview' || section === 'reports') return { state: 'demo', reason: 'ملخص من بيانات الأقسام' };
  if (!url || !anon) return { state: 'demo', reason: 'الباكاند غير مهيأ في هذه النسخة — بيانات تجريبية' };
  if (!accessToken) return { state: 'demo', reason: 'سجّل الدخول لعرض بيانات أكاديميتك الحقيقية' };
  if (!tenantId) return { state: 'demo', reason: 'تعذر تحديد الأكاديمية الحالية' };
  try {
    const query = section === 'users'
      ? `select=id,role,status,branch_scope_id,person:persons(display_name,phone)&tenant_id=eq.${tenantId}&order=role.asc&limit=100`
      : section === 'academies'
        ? `select=*&id=eq.${tenantId}&limit=100`
        : `select=*&tenant_id=eq.${tenantId}&limit=100`;
    const res = await fetcher(`${url}/rest/v1/${SECTION_TABLE[section]}?${query}`, {
      headers: { apikey: anon, Authorization: `Bearer ${accessToken}`, 'Accept-Profile': 'quran_academy' },
    });
    if (res.status === 404 || res.status === 406) return { state: 'demo', reason: 'هذا القسم قريبًا — جدوله بانتظار التفعيل' };
    if (!res.ok) return { state: 'demo', reason: 'تعذر جلب البيانات الآن — المعروض تجريبي، حاول لاحقًا' };
    const data = (await res.json()) as Record<string, unknown>[];
    return { state: 'live', rows: data.map(mapRow) };
  } catch {
    return { state: 'demo', reason: 'لا اتصال بالباكاند الآن — المعروض تجريبي' };
  }
}
