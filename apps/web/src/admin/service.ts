import type { AdminSectionId } from './data';

// Admin backend wiring (OS-189/OS-190) — every Gee admin section maps to
// its quran_academy table. 0001 tables are live; 0002 tables (attendance,
// finance, live, settings) answer handled «قريبًا» until migration review
// + isolation test, never a raw error (owner rule).
export const SECTION_TABLE: Record<Exclude<AdminSectionId, 'overview' | 'reports'>, string> = {
  academies: 'tenants',
  branches: 'branches',
  memberships: 'tenant_memberships',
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
  const name = String(r.name ?? r.display_name ?? r.range_text ?? r.period ?? r.role ?? String(r.id ?? '').slice(0, 8) ?? 'بند');
  const detail = [r.type, r.surah, r.plan, r.grade, r.amount_egp ? `${r.amount_egp} ج.م` : null, r.starts_at]
    .filter(Boolean).join(' · ') || 'من قاعدة البيانات';
  const status = String(r.status ?? 'نشط');
  const tone = ['active', 'approved', 'paid', 'present', 'live', 'نشط'].includes(status) ? 'ok'
    : ['overdue', 'absent', 'rejected'].includes(status) ? 'bad'
    : ['pending', 'pending_review', 'submitted', 'scheduled'].includes(status) ? 'warn' : 'info';
  return { name, detail, status, tone };
}

export async function fetchAdminSection(
  section: AdminSectionId, accessToken: string | null,
  fetcher: typeof fetch = fetch,
): Promise<AdminFetch> {
  if (section === 'overview' || section === 'reports') return { state: 'demo', reason: 'ملخص من بيانات الأقسام' };
  if (!url || !anon) return { state: 'demo', reason: 'الباكاند غير مهيأ في هذه النسخة — بيانات تجريبية' };
  if (!accessToken) return { state: 'demo', reason: 'سجّل الدخول لعرض بيانات أكاديميتك الحقيقية' };
  try {
    const res = await fetcher(`${url}/rest/v1/${SECTION_TABLE[section]}?select=*&limit=100`, {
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
