import { getClient, readConfig, localized, waitForAcademyAuthSession } from './sync'

export type AcademyTeacherAvailabilitySlot = {
  id: string
  weekday: number
  startsLocal: string
  endsLocal: string
  isActive: boolean
}

type TeacherAvailabilityDiagnosticStage = 'sdk-session' | 'auth-get-user' | 'membership-read' | 'teacher-profile-read' | 'academy-timezone-read' | 'availability-read'

async function traceTeacherAvailabilityStage(stage: TeacherAvailabilityDiagnosticStage, operation: () => PromiseLike<any>): Promise<any> {
  const startedAt = Date.now()
  window.dispatchEvent(new CustomEvent('wird22:teacher-availability-stage', { detail: { stage, status: 'started', at: startedAt } }))
  try {
    const result = await operation()
    window.dispatchEvent(new CustomEvent('wird22:teacher-availability-stage', { detail: { stage, status: 'succeeded', at: Date.now(), durationMs: Date.now() - startedAt } }))
    return result
  } catch (error) {
    window.dispatchEvent(new CustomEvent('wird22:teacher-availability-stage', { detail: { stage, status: 'failed', at: Date.now(), durationMs: Date.now() - startedAt, error: error instanceof Error ? error.message : String(error) } }))
    throw error
  }
}

async function getTeacherAvailabilityContext() {
  const config = readConfig()
  if (!config) throw new Error(localized('إعدادات التوافر غير متاحة حاليًا.','Availability settings are not configured.'))
  const supabase = getClient(config)
  // The teacher editor can mount while the persisted Supabase session is still restoring.
  // Resolve the SDK session before any private PostgREST reads, matching sync-learning.ts.
  await traceTeacherAvailabilityStage('sdk-session', () => waitForAcademyAuthSession())
  const { data: { user } } = await traceTeacherAvailabilityStage('auth-get-user', async () => {
    const result = await supabase.auth.getUser()
    if (result.error || !result.data?.user) throw new Error(localized('سجّل الدخول بحساب المعلم لإدارة أوقات التوافر.','Sign in with your teacher account to manage availability.'))
    return result
  })
  const { data: membership } = await traceTeacherAvailabilityStage('membership-read', async () => {
    const result = await supabase.from('academy_memberships')
      .select('id,role,is_active')
      .eq('academy_id', config.academyId)
      .eq('user_id', user.id)
      .eq('is_active', true)
      .maybeSingle()
    if (result.error || !result.data?.id || result.data.role !== 'teacher') throw new Error(localized('لا توجد عضوية معلم نشطة لهذا الحساب.','No active teacher membership was found for this account.'))
    return result
  })
  const { data: teacher } = await traceTeacherAvailabilityStage('teacher-profile-read', async () => {
    const result = await supabase.from('teachers')
      .select('id')
      .eq('academy_id', config.academyId)
      .eq('membership_id', membership.id)
      .maybeSingle()
    if (result.error || !result.data?.id) throw new Error(localized('تعذر التحقق من ملف المعلم الحالي.','Could not verify the current teacher profile.'))
    return result
  })
  const { data: academy } = await traceTeacherAvailabilityStage('academy-timezone-read', async () => {
    const result = await supabase.from('academies').select('timezone').eq('id', config.academyId).maybeSingle()
    if (result.error) return { data: null }
    return result
  })
  return { supabase, academyId: config.academyId, teacherId: teacher.id, timezone: academy?.timezone || 'Africa/Cairo' }
}

export async function loadAcademyTeacherAvailability(): Promise<{ slots: AcademyTeacherAvailabilitySlot[]; timezone: string }> {
  const context = await getTeacherAvailabilityContext()
  const { data } = await traceTeacherAvailabilityStage('availability-read', async () => {
    const result = await context.supabase.from('teacher_availability')
      .select('id,weekday,starts_local,ends_local,is_active')
      .eq('academy_id', context.academyId)
      .eq('teacher_id', context.teacherId)
      .eq('is_active', true)
      .order('weekday', { ascending: true })
      .order('starts_local', { ascending: true })
    if (result.error) throw new Error(localized('تعذر تحميل جدول التوافر. حاول مرة أخرى.','Could not load the availability schedule. Please try again.'))
    return result
  })
  return {
    timezone: context.timezone,
    slots: (data || []).map((row: any) => ({
      id: row.id,
      weekday: Number(row.weekday),
      startsLocal: String(row.starts_local).slice(0, 5),
      endsLocal: String(row.ends_local).slice(0, 5),
      isActive: row.is_active === true,
    })),
  }
}

export async function saveAcademyTeacherAvailability(input: Array<{ weekday: number; startsLocal: string; endsLocal: string }>): Promise<AcademyTeacherAvailabilitySlot[]> {
  const context = await getTeacherAvailabilityContext()
  const normalized = input.map(slot => ({
    weekday: Number(slot.weekday),
    startsLocal: slot.startsLocal.trim().slice(0, 5),
    endsLocal: slot.endsLocal.trim().slice(0, 5),
  }))
  if (normalized.some(slot => !Number.isInteger(slot.weekday) || slot.weekday < 0 || slot.weekday > 6 || !/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(slot.startsLocal) || !/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(slot.endsLocal) || slot.endsLocal <= slot.startsLocal)) {
    throw new Error(localized('راجع اليوم ووقت البداية والنهاية لكل فترة.','Check the weekday, start time, and end time for every availability window.'))
  }
  if (!normalized.length) throw new Error(localized('أضف فترة توافر واحدة على الأقل حتى لا يصبح الجدول مفتوحًا بلا قيود.','Add at least one availability window so the schedule does not become unrestricted.'))
  const keys = new Set<string>()
  for (const slot of normalized) {
    const key = [slot.weekday, slot.startsLocal, slot.endsLocal].join('|')
    if (keys.has(key)) throw new Error(localized('هناك فترة مكررة في الجدول.','The availability schedule contains a duplicate time window.'))
    keys.add(key)
  }
  const byDay = new Map<number, typeof normalized>()
  for (const slot of normalized) byDay.set(slot.weekday, [...(byDay.get(slot.weekday) || []), slot])
  for (const daySlots of byDay.values()) {
    const ordered = [...daySlots].sort((a, b) => a.startsLocal.localeCompare(b.startsLocal))
    for (let index = 1; index < ordered.length; index++) {
      if (ordered[index].startsLocal < ordered[index - 1].endsLocal) throw new Error(localized('فترات اليوم متداخلة؛ عدّلها قبل الحفظ.','Time windows overlap on the same day. Adjust them before saving.'))
    }
  }

  const { data: existing, error: existingError } = await context.supabase.from('teacher_availability')
    .select('id,weekday,starts_local,ends_local')
    .eq('academy_id', context.academyId)
    .eq('teacher_id', context.teacherId)
  if (existingError) throw new Error(localized('تعذر قراءة الجدول الحالي قبل الحفظ.','Could not read the current schedule before saving.'))

  if (normalized.length) {
    const rows = normalized.map(slot => ({
      academy_id: context.academyId,
      teacher_id: context.teacherId,
      weekday: slot.weekday,
      starts_local: slot.startsLocal,
      ends_local: slot.endsLocal,
      is_active: true,
    }))
    const { error } = await context.supabase.from('teacher_availability')
      .upsert(rows, { onConflict: 'academy_id,teacher_id,weekday,starts_local,ends_local' })
    if (error) throw new Error(localized('تعذر حفظ فترات التوافر. راجع اتصالك وحاول مرة أخرى.','Could not save availability windows. Check your connection and try again.'))
  }

  const desiredKeys = new Set(normalized.map(slot => [slot.weekday, slot.startsLocal, slot.endsLocal].join('|')))
  const staleIds = (existing || []).filter((row: any) => !desiredKeys.has([Number(row.weekday), String(row.starts_local).slice(0, 5), String(row.ends_local).slice(0, 5)].join('|'))).map((row: any) => row.id)
  if (staleIds.length) {
    const { error } = await context.supabase.from('teacher_availability').delete()
      .eq('academy_id', context.academyId)
      .eq('teacher_id', context.teacherId)
      .in('id', staleIds)
    if (error) throw new Error(localized('تم حفظ الفترات الجديدة لكن تعذر حذف الفترات القديمة؛ أعد تحميل الجدول للمراجعة.','New windows were saved, but old windows could not be removed. Reload the schedule to review it.'))
  }
  return (await loadAcademyTeacherAvailability()).slots
}
