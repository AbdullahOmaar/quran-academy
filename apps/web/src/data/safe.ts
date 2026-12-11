// Task 51: one data layer with designed fallback, never raw errors.
export type SafeResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string };

export async function safeLoad<T>(
  load: () => Promise<T>,
  fallbackMessage = 'قريبًا — البيانات الحية غير متاحة حاليًا',
): Promise<SafeResult<T>> {
  try {
    return { ok: true, data: await load() };
  } catch {
    return { ok: false, message: fallbackMessage };
  }
}

export const OWNER_BLOCKERS = [
  'Daily account activation',
  'Real payment gateway',
  'Official WhatsApp templates approval',
  'Production Supabase keys',
] as const;
