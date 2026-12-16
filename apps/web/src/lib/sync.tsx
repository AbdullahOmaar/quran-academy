import { createClient } from '@supabase/supabase-js'
import { useEffect } from 'react'
import { createOperation } from './operations.js'
import type { AcademyOperation, AcademyOperationType } from './operations.js'
import { readLanguage } from '../i18n'
import { academyLocalDateTimeToUtc } from './timezone'
export { academyLocalDateTimeToUtc } from './timezone'

type SyncState = 'not_configured' | 'waiting_for_auth' | 'pending' | 'idle' | 'synced' | 'error'
type PendingSnapshot = {
  id: string
  storageKey: string
  payload: unknown
  createdAt: string
}
type SyncConfig = {
  url: string
  publishableKey: string
  schema: string
  academyId: string
  academySlug: string
}

export function localized(ar: string, en: string): string { return readLanguage() === 'en' ? en : ar }

const OUTBOX_KEY = 'ward-sync-outbox-v1'
const TYPED_OUTBOX_KEY = 'ward-typed-outbox-v1'
type PendingTypedOperation = { operation: AcademyOperation; authUserId: string; accepted: boolean; attempts: number; nextAttemptAt?: string; lastError?: string }
let client: ReturnType<typeof createClient> | any = null
let activeTypedFlush: Promise<{ state: SyncState; message: string }> | null = null
let lastAuthError: string | null = null
let activeAuthUserId: string | null = null
let typedFlushTimer: number | null = null

function scheduleTypedOutboxFlush(delayMs = 15000): void {
  if (typeof window === 'undefined' || typedFlushTimer !== null) return
  typedFlushTimer = window.setTimeout(() => {
    typedFlushTimer = null
    void flushTypedOutbox()
  }, Math.max(1000, delayMs))
}

export function readConfig(): SyncConfig | null {
  const env = import.meta.env
  const url = env.VITE_SUPABASE_URL?.trim()
  const publishableKey = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
  const schema = env.VITE_SUPABASE_DB_SCHEMA?.trim()
  const academyId = env.VITE_ACADEMY_ID?.trim()
  if (!url || !publishableKey || !schema || !academyId) return null
  const academySlug = env.VITE_ACADEMY_SLUG?.trim() || 'wird-academy'
  return { url, publishableKey, schema, academyId, academySlug }
}

export type AcademyAuthIdentity = {
  id: string
  authUserId: string
  name: string
  role: 'student' | 'teacher' | 'admin'
  email: string
  title: string
}

export function isAcademyAuthConfigured(): boolean {
  return Boolean(readConfig())
}

/** Demo fixtures are available only when the build explicitly opts into demo mode. */
export function isAcademyDemoMode(): boolean {
  return import.meta.env.VITE_ACADEMY_DEMO_MODE?.trim() === 'true'
}

type ProfileMediaKind = 'avatar' | 'cover'
let mediaClient: any = null

function getProfileMediaClient(): any {
  const env = import.meta.env
  const url = env.VITE_SUPABASE_URL?.trim()
  const publishableKey = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
  const schema = env.VITE_SUPABASE_DB_SCHEMA?.trim()
  if (!url || !publishableKey || !schema) {
    throw new Error(localized(localized('تخزين الصور السحابي غير مهيأ في هذه البيئة.','Cloud image storage is not configured in this environment.'),'Cloud image storage is not configured in this environment.'))
  }
  if (!mediaClient) {
    mediaClient = createClient(url, publishableKey, {
      db: { schema },
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  }
  return mediaClient
}

function profileMediaColumn(kind: ProfileMediaKind): 'avatar_path' | 'cover_path' {
  return kind === 'avatar' ? 'avatar_path' : 'cover_path'
}

/** Load a private account image through a short-lived signed URL. */
export async function loadAccountMedia(kind: ProfileMediaKind): Promise<string> {
  const supabase = getProfileMediaClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) throw new Error(localized(localized('سجّل الدخول بحساب الأكاديمية لتحميل الصورة.','Sign in with your academy account to load the image.'),'Sign in with your academy account to load the image.'))
  const column = profileMediaColumn(kind)
  const { data: profile, error } = await supabase
    .from('profiles')
    .select(column)
    .eq('id', user.id)
    .maybeSingle()
  if (error) throw new Error(error.message || localized(localized('تعذر تحميل بيانات الصورة.','Could not load image details.'),'Could not load image details.'))
  const path = profile?.[column]
  if (!path) return ''
  const { data, error: signedError } = await supabase.storage
    .from('profile-media')
    .createSignedUrl(path, 60 * 60)
  if (signedError || !data?.signedUrl) throw new Error(signedError?.message || localized(localized('تعذر إنشاء رابط الصورة.','Could not create the image link.'),'Could not create the image link.'))
  return data.signedUrl
}

/** Upload an image to the caller's private folder and persist only its object path on profiles. */
export type SyncedAcademyNotification = {
  id: string
  recipientId: string
  title: string
  body: string
  createdAt: string
  readBy: string[]
  href?: string
}

function getNotificationContext(): { client: any; academyId: string } {
  const config = readConfig()
  if (!config) throw new Error(localized('مزامنة الإشعارات غير مهيأة في هذه البيئة.','Notification sync is not configured in this environment.'))
  return { client: getProfileMediaClient(), academyId: config.academyId }
}

/** Read only notifications addressed to this authenticated academy account. */
export async function loadAcademyNotifications(localUserId: string): Promise<SyncedAcademyNotification[]> {
  const { client, academyId } = getNotificationContext()
  const { data: { user }, error: authError } = await client.auth.getUser()
  if (authError || !user) throw new Error(localized(localized('سجّل الدخول لعرض إشعارات الأكاديمية.','Sign in to view academy notifications.'),'Sign in to view academy notifications.'))
  const { data: rows, error } = await client.from('academy_notifications')
    .select('id,recipient_email,recipient_user_id,source_path,title,body,created_at')
    .eq('academy_id', academyId)
    .order('created_at', { ascending: false })
    .limit(100)
  if (error) throw new Error(error.message || localized(localized('تعذر تحميل إشعارات الأكاديمية.','Could not load academy notifications.'),'Could not load academy notifications.'))
  const ids = (rows || []).map((row: any) => row.id)
  let readIds = new Set<string>()
  if (ids.length) {
    const { data: reads, error: readError } = await client.from('academy_notification_reads')
      .select('notification_id').eq('user_id', user.id).in('notification_id', ids)
    if (readError) throw new Error(readError.message || localized(localized('تعذر تحميل حالة قراءة الإشعارات.','Could not load notification read status.'),'Could not load notification read status.'))
    readIds = new Set((reads || []).map((row: any) => row.notification_id))
  }
  return (rows || []).map((row: any) => ({
    id: row.id,
    recipientId: row.recipient_user_id || row.recipient_email || 'all',
    href: typeof row.source_path === 'string' && row.source_path.startsWith('/') && !row.source_path.startsWith('//') ? row.source_path : undefined,
    title: row.title,
    body: row.body,
    createdAt: row.created_at,
    readBy: readIds.has(row.id) ? [localUserId] : [],
  }))
}

/** Create an academy-wide (null email) or one-account notification; admin RLS is authoritative. */
export async function sendAcademyNotification(input: { recipientEmail: string | null; title: string; body: string }): Promise<void> {
  const { client, academyId } = getNotificationContext()
  const { data: { user }, error: authError } = await client.auth.getUser()
  if (authError || !user) throw new Error(localized(localized('سجّل الدخول بحساب الإدارة لإرسال إشعار.','Sign in with an admin account to send a notification.'),'Sign in with an admin account to send a notification.'))
  const { error } = await client.from('academy_notifications').insert({
    academy_id: academyId,
    sender_user_id: user.id,
    recipient_email: input.recipientEmail,
    title: input.title.trim(),
    body: input.body.trim(),
  })
  if (error) throw new Error(error.message || localized(localized('تعذر إرسال الإشعار.','Could not send the notification.'),'Could not send the notification.'))
}

/** Enqueue one authenticated 15-minute reminder; the database idempotency key prevents duplicates across tabs/devices. */
export async function enqueueAcademySessionReminder(sessionId: string): Promise<boolean> {
  const config = readConfig()
  if (!config) throw new Error(localized('تذكيرات الحصص غير مهيأة في هذه البيئة.','Class reminders are not configured in this environment.'))
  const client = getClient(config)
  const { data: { user }, error: authError } = await client.auth.getUser()
  if (authError || !user) throw new Error(localized('سجّل الدخول لتفعيل تذكيرات الحصص.','Sign in to schedule class reminders.'))
  const { data, error } = await client.rpc('enqueue_session_reminder', {
    p_academy_id: config.academyId,
    p_session_id: sessionId,
  })
  if (error) throw new Error(error.message || localized('تعذر جدولة تذكير الحصة.','Could not schedule the class reminder.'))
  return data === true
}

/** A read receipt is unique per notification and authenticated account. */
export async function markAcademyNotificationRead(notificationId: string): Promise<void> {
  const { client } = getNotificationContext()
  const { data: { user }, error: authError } = await client.auth.getUser()
  if (authError || !user) throw new Error(localized(localized('سجّل الدخول لتحديث حالة الإشعار.','Sign in to update the notification status.'),'Sign in to update the notification status.'))
  const { error } = await client.from('academy_notification_reads')
    .upsert({ notification_id: notificationId, user_id: user.id }, { onConflict: 'notification_id,user_id', ignoreDuplicates: true })
  if (error) throw new Error(error.message || localized(localized('تعذر تحديث حالة قراءة الإشعار.','Could not update the notification read status.'),'Could not update the notification read status.'))
}

export type SyncedAcademyChatMessage = {
  id: string
  senderId: string
  body: string
  createdAt: string
  isOwn: boolean
}

async function getAcademyChatContext(studentId: string, teacherId: string): Promise<{ client: any; academyId: string; user: any; conversationId: string }> {
  const config = readConfig()
  if (!config) throw new Error(localized('مزامنة المحادثات غير مهيأة في هذه البيئة.','Chat sync is not configured in this environment.'))
  if (!studentId || !teacherId) throw new Error(localized('لا توجد علاقة طالب ومعلم مسندة لهذه المحادثة.','This conversation has no assigned student-teacher relationship.'))
  const client = getClient(config)
  const { data: { user }, error: authError } = await client.auth.getUser()
  if (authError || !user) throw new Error(localized('سجّل الدخول لعرض المحادثة.','Sign in to view this conversation.'))
  const lookup = await client.from('conversations').select('id')
    .eq('academy_id', config.academyId).eq('student_id', studentId).eq('teacher_id', teacherId).maybeSingle()
  if (lookup.error) throw new Error(lookup.error.message || localized('تعذر تحميل المحادثة.','Could not load the conversation.'))
  let conversationId = lookup.data?.id as string | undefined
  if (!conversationId) {
    const created = await client.from('conversations')
      .insert({ academy_id: config.academyId, student_id: studentId, teacher_id: teacherId })
      .select('id').single()
    if (created.error || !created.data?.id) {
      // A concurrent first-open may have created the unique student/teacher pair.
      const retry = await client.from('conversations').select('id')
        .eq('academy_id', config.academyId).eq('student_id', studentId).eq('teacher_id', teacherId).maybeSingle()
      if (retry.error || !retry.data?.id) throw new Error(created.error?.message || retry.error?.message || localized('تعذر إنشاء المحادثة.','Could not create the conversation.'))
      conversationId = retry.data.id
    } else conversationId = created.data.id
  }
  if (!conversationId) throw new Error(localized('تعذر تحديد المحادثة.','Could not resolve the conversation.'))
  return { client, academyId: config.academyId, user, conversationId }
}

export async function loadAcademyChatMessages(studentId: string, teacherId: string): Promise<SyncedAcademyChatMessage[]> {
  const context = await getAcademyChatContext(studentId, teacherId)
  const { data, error } = await context.client.from('messages')
    .select('id,sender_id,body,created_at')
    .eq('academy_id', context.academyId).eq('conversation_id', context.conversationId)
    .order('created_at', { ascending: true }).limit(500)
  if (error) throw new Error(error.message || localized('تعذر تحميل رسائل المحادثة.','Could not load chat messages.'))
  return (data || []).map((row: any) => ({
    id: row.id, senderId: row.sender_id, body: row.body, createdAt: row.created_at,
    isOwn: row.sender_id === context.user.id,
  }))
}

/** Subscribe only to inserts for the authenticated conversation; database RLS remains authoritative. */
export async function subscribeAcademyChatMessages(
  studentId: string,
  teacherId: string,
  onMessage: () => void,
  onStatus?: (status: string) => void,
): Promise<() => void> {
  const context = await getAcademyChatContext(studentId, teacherId)
  const channel = context.client
    .channel(`academy-chat:${context.academyId}:${context.conversationId}:${context.user.id}`)
    .on('postgres_changes', {
      event: 'INSERT',
      schema: 'quran_academy',
      table: 'messages',
      filter: `conversation_id=eq.${context.conversationId}`,
    }, () => onMessage())
    .subscribe((status: string) => onStatus?.(status))
  return () => { void context.client.removeChannel(channel) }
}

export async function sendAcademyChatMessage(input: { studentId: string; teacherId: string; body: string }): Promise<SyncedAcademyChatMessage> {
  const body = input.body.trim()
  if (!body || body.length > 5000) throw new Error(localized('الرسالة يجب أن تكون بين حرف واحد و5000 حرف.','A message must contain between 1 and 5,000 characters.'))
  const context = await getAcademyChatContext(input.studentId, input.teacherId)
  const { data, error } = await context.client.from('messages')
    .insert({ academy_id: context.academyId, conversation_id: context.conversationId, sender_id: context.user.id, body })
    .select('id,sender_id,body,created_at').single()
  if (error || !data) throw new Error(error?.message || localized('تعذر إرسال الرسالة.','Could not send the message.'))
  return { id: data.id, senderId: data.sender_id, body: data.body, createdAt: data.created_at, isOwn: true }
}

/** Submit one student rating for the exact completed session; the server keeps it hidden until admin approval. */
export async function submitAcademyTeacherReview(input: { sessionId: string; studentId: string; teacherId: string; rating: number; comment: string }): Promise<{ id: string; createdAt: string }> {
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    throw new Error(localized('اختر تقييمًا من نجمة إلى خمس نجوم.','Choose a rating from one to five stars.'))
  }
  const comment = input.comment.trim()
  if (comment.length > 500) throw new Error(localized('التعليق أطول من الحد المسموح.','The review comment is too long.'))
  const config = readConfig()
  if (!config) throw new Error(localized('إرسال تقييم المعلم غير مهيأ في هذه البيئة.','Teacher reviews are not configured in this environment.'))
  const client = getClient(config)
  const { data: { user }, error: authError } = await client.auth.getUser()
  if (authError || !user) throw new Error(localized('سجّل الدخول لإرسال تقييم المعلم.','Sign in to submit a teacher review.'))
  const { data, error } = await client.from('teacher_reviews').insert({
    academy_id: config.academyId,
    student_id: input.studentId,
    teacher_id: input.teacherId,
    session_id: input.sessionId,
    rating: input.rating,
    comment,
    is_visible: false,
  }).select('id,created_at').single()
  if (error || !data) throw new Error(error?.message || localized('تعذر إرسال تقييم المعلم.','Could not submit the teacher review.'))
  return { id: data.id, createdAt: data.created_at }
}

export async function uploadAccountMedia(kind: ProfileMediaKind, file: File): Promise<string> {
  const supabase = getProfileMediaClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) throw new Error(localized(localized('سجّل الدخول بحساب الأكاديمية قبل رفع الصورة.','Sign in with your academy account before uploading an image.'),'Sign in with your academy account before uploading an image.'))
  const mimeToExtension: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/avif': 'avif',
  }
  const extension = mimeToExtension[file.type]
  if (!extension) throw new Error(localized(localized('الصيغ المدعومة: JPG أو PNG أو WEBP أو AVIF.','Supported formats: JPG, PNG, WEBP, and AVIF.'),'Supported formats: JPG, PNG, WEBP, and AVIF.'))
  if (file.size <= 0 || file.size > 3 * 1024 * 1024) throw new Error(localized(localized('حجم الصورة يجب ألا يتجاوز 3 ميجابايت.','The image must not exceed 3 MB.'),'The image must not exceed 3 MB.'))
  const column = profileMediaColumn(kind)
  const path = `${user.id}/${kind}.${extension}`
  const { error: uploadError } = await supabase.storage
    .from('profile-media')
    .upload(path, file, { upsert: true, contentType: file.type, cacheControl: '3600' })
  if (uploadError) throw new Error(uploadError.message || localized(localized('تعذر رفع الصورة إلى التخزين الآمن.','Could not upload the image to secure storage.'),'Could not upload the image to secure storage.'))
  const { error: profileError } = await supabase
    .from('profiles')
    .update({ [column]: path, updated_at: new Date().toISOString() })
    .eq('id', user.id)
  if (profileError) throw new Error(profileError.message || localized(localized('تم رفع الصورة لكن تعذر حفظ ارتباطها بالحساب.','The image was uploaded, but its account reference could not be saved.'),'The image was uploaded, but its account reference could not be saved.'))
  const { data, error: signedError } = await supabase.storage
    .from('profile-media')
    .createSignedUrl(path, 60 * 60)
  if (signedError || !data?.signedUrl) throw new Error(signedError?.message || localized(localized('تم حفظ الصورة لكن تعذر عرضها.','The image was saved, but it could not be displayed.'),'The image was saved, but it could not be displayed.'))
  return data.signedUrl
}

async function resolveAcademyIdentity(supabase: any, authUser: { id: string; email?: string | null }, config: SyncConfig): Promise<AcademyAuthIdentity> {
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id,full_name')
    .eq('id', authUser.id)
    .maybeSingle()
  if (profileError || !profile?.full_name) throw new Error(localized(localized('تعذر تحميل ملف الحساب الأكاديمي.','Could not load the academy account profile.'),'Could not load the academy account profile.'))

  const { data: membership, error: membershipError } = await supabase
    .from('academy_memberships')
    .select('id,role,is_active')
    .eq('academy_id', config.academyId)
    .eq('user_id', authUser.id)
    .eq('is_active', true)
    .maybeSingle()
  if (membershipError || !membership?.id || !membership.is_active) throw new Error(localized(localized('هذا الحساب غير مرتبط بعضوية نشطة في الأكاديمية.','This account is not linked to an active academy membership.'),'This account is not linked to an active academy membership.'))

  const role = membership.role === 'owner' || membership.role === 'admin' ? 'admin' : membership.role
  if (role !== 'student' && role !== 'teacher' && role !== 'admin') {
    throw new Error(localized(localized('نوع الحساب غير مدعوم في واجهة الأكاديمية الحالية.','This account type is not supported by the current academy interface.'),'This account type is not supported by the current academy interface.'))
  }

  let personId = authUser.id
  if (role === 'student' || role === 'teacher') {
    const table = role === 'student' ? 'students' : 'teachers'
    const { data: person, error: personError } = await supabase
      .from(table)
      .select('id')
      .eq('academy_id', config.academyId)
      .eq('membership_id', membership.id)
      .maybeSingle()
    if (personError || !person?.id) throw new Error(localized(localized('ملف الدور الأكاديمي غير مكتمل؛ تواصل مع إدارة الأكاديمية.','The academy role profile is incomplete. Contact the academy administration.'),'The academy role profile is incomplete. Contact the academy administration.'))
    personId = person.id
  }

  return {
    id: personId,
    authUserId: authUser.id,
    name: profile.full_name,
    role,
    email: authUser.email || '',
    title: role === 'admin' ? localized(localized('إدارة الأكاديمية','Academy administration'),'Academy administration') : role === 'teacher' ? localized(localized('معلّم القرآن الكريم','Quran teacher'),'Quran teacher') : localized(localized('طالب','Student'),'Student'),
  }
}

export function getClient(config: SyncConfig): any {
  if (!client) {
    client = createClient(config.url, config.publishableKey, {
      db: { schema: config.schema },
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  }
  return client
}
export type AcademyTeacherAvailabilitySlot = {
  id: string
  weekday: number
  startsLocal: string
  endsLocal: string
  isActive: boolean
}

async function getTeacherAvailabilityContext(expectedTeacherId: string) {
  const config = readConfig()
  if (!config) throw new Error(localized('إعدادات التوافر غير متاحة حاليًا.','Availability settings are not configured.'))
  const supabase = getClient(config)
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) throw new Error(localized('سجّل الدخول بحساب المعلم لإدارة أوقات التوافر.','Sign in with your teacher account to manage availability.'))
  const { data: membership, error: membershipError } = await supabase.from('academy_memberships')
    .select('id,role,is_active')
    .eq('academy_id', config.academyId)
    .eq('user_id', user.id)
    .eq('is_active', true)
    .maybeSingle()
  if (membershipError || !membership?.id || membership.role !== 'teacher') throw new Error(localized('لا توجد عضوية معلم نشطة لهذا الحساب.','No active teacher membership was found for this account.'))
  const { data: teacher, error: teacherError } = await supabase.from('teachers')
    .select('id,timezone')
    .eq('academy_id', config.academyId)
    .eq('membership_id', membership.id)
    .maybeSingle()
  if (teacherError || !teacher?.id || teacher.id !== expectedTeacherId) throw new Error(localized('تعذر التحقق من ملف المعلم الحالي.','Could not verify the current teacher profile.'))
  return { supabase, academyId: config.academyId, teacherId: teacher.id, timezone: teacher.timezone || 'Africa/Cairo' }
}

export async function loadAcademyTeacherAvailability(expectedTeacherId: string): Promise<{ slots: AcademyTeacherAvailabilitySlot[]; timezone: string }> {
  const context = await getTeacherAvailabilityContext(expectedTeacherId)
  const { data, error } = await context.supabase.from('teacher_availability')
    .select('id,weekday,starts_local,ends_local,is_active')
    .eq('academy_id', context.academyId)
    .eq('teacher_id', context.teacherId)
    .eq('is_active', true)
    .order('weekday', { ascending: true })
    .order('starts_local', { ascending: true })
  if (error) throw new Error(localized('تعذر تحميل جدول التوافر. حاول مرة أخرى.','Could not load the availability schedule. Please try again.'))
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

export async function saveAcademyTeacherAvailability(expectedTeacherId: string, input: Array<{ weekday: number; startsLocal: string; endsLocal: string }>): Promise<AcademyTeacherAvailabilitySlot[]> {
  const context = await getTeacherAvailabilityContext(expectedTeacherId)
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
  return (await loadAcademyTeacherAvailability(expectedTeacherId)).slots
}

export type AcademyQuranPosition = {
  sessionId: string
  wordId: string
  surahId: number
  ayahNumber: number
  sequence: number
  sentAt: string
  isVisible?: boolean
}
export type AcademyQuranRealtimeStatus = 'SUBSCRIBED' | 'CHANNEL_ERROR' | 'TIMED_OUT' | 'CLOSED'

function validateQuranPosition(position: AcademyQuranPosition): void {
  if (!position || typeof position.sessionId !== 'string' || !position.sessionId.trim()) throw new Error(localized('معرّف الحصة غير صالح.','Invalid lesson identifier.'))
  if (typeof position.wordId !== 'string' || !position.wordId.trim() || position.wordId.length > 180) throw new Error(localized('مرجع الكلمة غير صالح.','Invalid Quran word reference.'))
  if (!Number.isSafeInteger(position.surahId) || position.surahId < 1 || position.surahId > 114) throw new Error(localized('رقم السورة غير صالح.','Invalid surah number.'))
  if (!Number.isSafeInteger(position.ayahNumber) || position.ayahNumber < 1 || position.ayahNumber > 300) throw new Error(localized('رقم الآية غير صالح.','Invalid ayah number.'))
  if (!Number.isSafeInteger(position.sequence) || position.sequence < 1) throw new Error(localized('تسلسل المزامنة غير صالح.','Invalid sync sequence.'))
  if (!Number.isFinite(Date.parse(position.sentAt))) throw new Error(localized('وقت المزامنة غير صالح.','Invalid sync timestamp.'))
  if (position.isVisible !== undefined && typeof position.isVisible !== 'boolean') throw new Error(localized('حالة إظهار الموضع غير صالحة.','Invalid position visibility state.'))
}

/** Subscribe to a private, session-scoped topic. RLS on realtime.messages is the authorization boundary. */
export async function subscribeAcademyQuranPosition(
  sessionId: string,
  onPosition: (position: AcademyQuranPosition) => void,
  onStatus: (status: AcademyQuranRealtimeStatus, error?: string) => void,
): Promise<() => void> {
  const config = readConfig()
  if (!config) throw new Error(localized('المزامنة السحابية غير مهيأة.','Cloud sync is not configured.'))
  if (!sessionId.trim()) throw new Error(localized('معرّف الحصة غير صالح.','Invalid lesson identifier.'))
  const supabase = getClient(config)
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) throw new Error(localized('سجّل الدخول أولًا.','Sign in first.'))
  const channel = supabase.channel(`lesson:${sessionId}:quran-position`, { config: { private: true, broadcast: { ack: true, self: false } } })
    .on('broadcast', { event: 'quran-position' }, ({ payload }: { payload: AcademyQuranPosition }) => {
      try {
        validateQuranPosition(payload)
        if (payload.sessionId !== sessionId) return
        onPosition(payload)
      } catch { /* Ignore malformed or cross-session payloads. */ }
    })
  channel.subscribe((status: AcademyQuranRealtimeStatus, error?: Error) => onStatus(status, error?.message))
  return () => { void supabase.removeChannel(channel) }
}

/** Broadcast is accepted only after the private channel is subscribed; server RLS decides who may publish. */
export async function broadcastAcademyQuranPosition(position: AcademyQuranPosition): Promise<void> {
  validateQuranPosition(position)
  const config = readConfig()
  if (!config) throw new Error(localized('المزامنة السحابية غير مهيأة.','Cloud sync is not configured.'))
  const supabase = getClient(config)
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) throw new Error(localized('سجّل الدخول أولًا.','Sign in first.'))
  const channel = supabase.channel(`lesson:${position.sessionId}:quran-position`, { config: { private: true, broadcast: { ack: true, self: false } } })
  try {
    await new Promise<void>((resolve, reject) => {
      channel.subscribe(async (status: AcademyQuranRealtimeStatus, error?: Error) => {
        if (status === 'SUBSCRIBED') {
          try {
            const result = await channel.send({ type: 'broadcast', event: 'quran-position', payload: position })
            if (result === 'ok') resolve()
            else reject(new Error(localized('رفض الخادم مزامنة موضع القراءة.','The server rejected the reading-position broadcast.')))
          } catch (error) {
            reject(error instanceof Error ? error : new Error(localized('تعذرت مزامنة موضع القراءة.','Could not sync the reading position.')))
          }
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          reject(error || new Error(localized('تعذر الاتصال بقناة المصحف الحي.','Could not connect to the live Mushaf channel.')))
        }
      })
    })
  } finally {
    await supabase.removeChannel(channel)
  }
}

export type AcademyMeetingJoinVerification = { eligible:boolean; configured:boolean|null; provider:'zoom'|'meet'|null; joinUrl:string|null; serverNow:string|null }

/** The database RPC is authoritative for role, provider, and timing; never fall back to browser time. */
export async function verifyAcademySessionMeetingJoin(sessionId:string):Promise<AcademyMeetingJoinVerification>{
 const config=readConfig()
 if(!config)throw new Error(localized('التحقق السحابي من رابط الاجتماع غير مهيأ.','Server-side meeting verification is not configured.'))
 if(!sessionId.trim())throw new Error(localized('معرّف الحصة غير صالح.','Invalid session identifier.'))
 const supabase=getClient(config)
 const {data:{user},error:authError}=await supabase.auth.getUser()
 if(authError||!user)throw new Error(localized('سجّل الدخول للتحقق من رابط الاجتماع.','Sign in to verify the meeting link.'))
 const {data,error}=await supabase.rpc('academy_session_meeting_join_eligibility',{p_academy_id:config.academyId,p_session_id:sessionId})
 if(error||!data||typeof data!=='object')throw new Error(error?.message||localized('تعذر التحقق من إتاحة الاجتماع من الخادم.','The server could not verify meeting availability.'))
 const result=data as Record<string,unknown>
 const provider=result.provider==='zoom'||result.provider==='meet'?result.provider:null
 const eligible=result.eligible===true&&provider!==null&&typeof result.join_url==='string'&&result.join_url.length>0
 return {eligible,configured:result.link_configured===true,provider:provider,joinUrl:eligible?result.join_url as string:null,serverNow:typeof result.server_now==='string'?result.server_now:null}
}


function readOutbox(): PendingSnapshot[] {
  try {
    const raw = localStorage.getItem(OUTBOX_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed as PendingSnapshot[] : []
  } catch {
    return []
  }
}

function writeOutbox(items: PendingSnapshot[]): void {
  try {
    localStorage.setItem(OUTBOX_KEY, JSON.stringify(items))
  } catch (error) {
    console.error('[Wird sync] Could not persist local outbox', error)
  }
}

function readTypedOutbox(): PendingTypedOperation[] {
  try {
    const raw = localStorage.getItem(TYPED_OUTBOX_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed as PendingTypedOperation[] : []
  } catch {
    return []
  }
}

function writeTypedOutbox(items: PendingTypedOperation[]): void {
  try {
    localStorage.setItem(TYPED_OUTBOX_KEY, JSON.stringify(items))
  } catch (error) {
    console.error('[Wird sync] Could not persist typed operation outbox', error)
  }
}

/** Queue a versioned command with a stable operation ID. Requires a real signed-in account. */
export function enqueueAcademyOperation<T>(type: AcademyOperationType, entityId: string, data: T): string | null {
  if (!activeAuthUserId || !readConfig() || typeof window === 'undefined') return null
  const operation = createOperation({ type, entityId, data }) as AcademyOperation
  const items = readTypedOutbox()
  if (!items.some(item => item.operation.id === operation.id)) {
    items.push({ operation, authUserId: activeAuthUserId, accepted: false, attempts: 0 })
    writeTypedOutbox(items)
  }
  window.dispatchEvent(new CustomEvent('ward-typed-outbox'))
  // Persist first, then attempt delivery. The queue row is never treated as applied.
  void flushTypedOutbox()
  return operation.id
}

/**
 * Send typed commands to the inbox and retain them locally until the trusted worker
 * confirms status=applied. An inbox insert is queued, never reported as synchronized.
 */
export function flushTypedOutbox(): Promise<{ state: SyncState; message: string }> {
  if (activeTypedFlush) return activeTypedFlush
  activeTypedFlush = (async () => {
    const config = readConfig()
    if (!config) return { state: 'not_configured' as const, message: localized(localized('المزامنة السحابية غير مهيأة.','Cloud sync is not configured.'),'Cloud sync is not configured.') }
    const supabase = getClient(config)
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError) return { state: 'error' as const, message: authError.message }
    if (!user) return { state: 'waiting_for_auth' as const, message: localized(localized('سجّل الدخول بحساب أكاديمي حقيقي لإرسال العمليات.','Sign in with a real academy account to send operations.'),'Sign in with a real academy account to send operations.') }
    // A flush belongs to the account that started it. Abort if logout or account
    // switching happened while getUser() was resolving.
    if (activeAuthUserId !== user.id) return { state: 'waiting_for_auth' as const, message: localized('تغير الحساب أثناء المزامنة؛ أوقفنا الإرسال.','The active account changed during sync. Delivery was stopped.') }

    let items = readTypedOutbox()
    const owned = items.filter(item => item.authUserId === user.id)
    const hadOwnedOperations = owned.length > 0
    for (const item of owned) {
      // Never continue an old account's queue after a sign-out or account switch.
      if (activeAuthUserId !== user.id) return { state: 'waiting_for_auth' as const, message: localized('تغير الحساب أثناء المزامنة؛ أوقفنا الإرسال.','The active account changed during sync. Delivery was stopped.') }
      if (item.nextAttemptAt && Date.parse(item.nextAttemptAt) > Date.now()) continue
      const operation = item.operation
      const lookup = () => supabase.from('offline_operations')
        .select('status,last_error_message,error_message')
        .eq('academy_id', config.academyId)
        .eq('client_operation_id', operation.id)
        .maybeSingle()
      let { data: existing, error: lookupError } = await lookup()
      if (activeAuthUserId !== user.id) return { state: 'waiting_for_auth' as const, message: localized('تغير الحساب أثناء المزامنة؛ أوقفنا الإرسال.','The active account changed during sync. Delivery was stopped.') }
      if (lookupError) return { state: 'error' as const, message: lookupError.message }

      if (!existing) {
        if (activeAuthUserId !== user.id) return { state: 'waiting_for_auth' as const, message: localized('تغير الحساب أثناء المزامنة؛ أوقفنا الإرسال.','The active account changed during sync. Delivery was stopped.') }
        const { error: insertError } = await supabase.from('offline_operations').upsert({
          academy_id: config.academyId,
          client_operation_id: operation.id,
          operation_type: operation.type,
          payload: {
            version: operation.version,
            entity_id: operation.entityId,
            occurred_at: operation.occurredAt,
            data: operation.data,
          },
          status: 'queued',
          created_by: user.id,
        }, { onConflict: 'academy_id,client_operation_id', ignoreDuplicates: true })
        if (insertError) {
          item.attempts += 1
          item.nextAttemptAt = new Date(Date.now() + Math.min(300000, 1000 * (2 ** Math.min(item.attempts - 1, 8)))).toISOString()
          item.lastError = insertError.message
          writeTypedOutbox(items)
          return { state: 'error' as const, message: localized(localized('تعذر إرسال عملية المزامنة؛ ستتم إعادة المحاولة تلقائيًا.','Could not send the sync operation. It will be retried automatically.'),'Could not send the sync operation. It will be retried automatically.') }
        }
        const lookupAfterInsert = await lookup()
        if (activeAuthUserId !== user.id) return { state: 'waiting_for_auth' as const, message: localized('تغير الحساب أثناء المزامنة؛ أوقفنا الإرسال.','The active account changed during sync. Delivery was stopped.') }
        existing = lookupAfterInsert.data
        lookupError = lookupAfterInsert.error
        if (lookupError) return { state: 'error' as const, message: lookupError.message }
        if (!existing) return { state: 'error' as const, message: localized(localized('لم يظهر أمر المزامنة ضمن حسابك؛ أوقفنا الإرسال لحماية عزل الحسابات.','The sync operation was not visible under your account. Sending was stopped to protect account isolation.'),'The sync operation was not visible under your account. Sending was stopped to protect account isolation.') }
      }

      if (existing?.status === 'applied' || existing?.status === 'synced') {
        items = items.filter(current => current.operation.id !== operation.id)
      } else if (existing?.status === 'conflict' || existing?.status === 'failed') {
        item.accepted = true
        item.lastError = existing.last_error_message || existing.error_message || localized(localized('تعذر تطبيق العملية؛ تحتاج مراجعة.','The operation could not be applied and needs review.'),'The operation could not be applied and needs review.')
        item.nextAttemptAt = undefined
      } else {
        item.accepted = true
        item.attempts += 1
        item.nextAttemptAt = new Date(Date.now() + 15000).toISOString()
        item.lastError = undefined
      }
      writeTypedOutbox(items)
    }

    const remaining = items.filter(item => item.authUserId === user.id)
    if (remaining.some(item => item.lastError)) {
      return { state: 'error' as const, message: localized(localized('توجد عملية لم تُطبق؛ راجع سبب التعارض قبل إعادة المحاولة.','An operation was not applied. Review the conflict before retrying.'),'An operation was not applied. Review the conflict before retrying.') }
    }
    if (remaining.length) return { state: 'pending' as const, message: localized(localized('تم استلام العمليات في الطابور؛ في انتظار تأكيد تطبيقها على سجلات الأكاديمية.','The operations were accepted into the queue and are waiting for confirmation that they were applied to academy records.'),'The operations were accepted into the queue and are waiting for confirmation that they were applied to academy records.') }
    return hadOwnedOperations
      ? { state: 'synced' as const, message: localized(localized('أكدت المعالجة الخلفية تطبيق كل العمليات التي كانت معلقة على هذا الجهاز.','The background processor confirmed that all operations pending on this device were applied.'),'The background processor confirmed that all operations pending on this device were applied.') }
      : { state: 'idle' as const, message: localized(localized('لا توجد عمليات معلقة لإرسالها؛ هذا لا يؤكد أن كل بيانات الأكاديمية متزامنة.','There are no pending operations to send. This does not confirm that all academy data is synchronized.'),'There are no pending operations to send. This does not confirm that all academy data is synchronized.') }
  })().finally(() => {
    activeTypedFlush = null
    const pending = readTypedOutbox().filter(item => item.authUserId === activeAuthUserId)
    const retryable = pending.filter(item => !item.accepted || !item.lastError || Boolean(item.nextAttemptAt))
    if (retryable.length) {
      const attempts = Math.max(...retryable.map(item => item.attempts || 0))
      scheduleTypedOutboxFlush(Math.min(300000, 15000 * (2 ** Math.min(attempts, 4))))
    }
  })
  return activeTypedFlush
}

/** Store the latest snapshot per local domain; repeated edits coalesce before upload. */
export function enqueueLocalSnapshot(storageKey: string, payload: unknown): void {
  if (typeof window === 'undefined') return
  const items = readOutbox()
  const existingIndex = items.findIndex(item => item.storageKey === storageKey)
  const next: PendingSnapshot = {
    id: existingIndex >= 0 ? items[existingIndex].id : crypto.randomUUID(),
    storageKey,
    payload,
    createdAt: new Date().toISOString(),
  }
  if (existingIndex >= 0) items[existingIndex] = next
  else items.push(next)
  writeOutbox(items)
}

export function getLocalSyncStatus(): { state: SyncState; pending: number; message: string } {
  const configured = readConfig()
  const pending = (configured ? readOutbox().filter(item => activeAuthUserId && item.storageKey.includes(`-auth-${activeAuthUserId}`)).length : readOutbox().length) + (activeAuthUserId ? readTypedOutbox().filter(item => item.authUserId === activeAuthUserId).length : 0)
  if (!configured) {
    return { state: 'not_configured', pending, message: localized(localized('المزامنة السحابية غير مهيأة؛ البيانات محفوظة على هذا الجهاز.','Cloud sync is not configured. Data is saved on this device.'),'Cloud sync is not configured. Data is saved on this device.') }
  }
  if (pending && lastAuthError) return { state: 'error', pending, message: localized(localized(`فشل تسجيل الدخول السحابي: ${lastAuthError}`, `Cloud sign-in failed: ${lastAuthError}`), `Cloud sign-in failed: ${lastAuthError}`) }
  return pending
    ? { state: 'pending', pending, message: localized(localized(`في انتظار المزامنة: ${pending} عنصر`, `${pending} item(s) waiting to sync`), `${pending} item(s) waiting to sync`) }
    : { state: 'idle', pending: 0, message: localized('لا توجد عمليات معلقة على هذا الجهاز؛ هذا لا يؤكد أن كل بيانات الأكاديمية متزامنة.','There are no pending operations on this device. This does not confirm that all academy data is synchronized.') }
}

/**
 * Uploads idempotent snapshots to the protected offline_operations inbox.
 * A server-side worker must validate and apply these operations to domain tables;
 * this browser client never receives or uses a service-role key.
 */
export function flushLocalOutbox(): Promise<{ state: SyncState; message: string }> {
  // Legacy whole-state snapshots stay as this device's cache only. New domain
  // writes must use enqueueAcademyOperation and await worker status=applied.
  const config = readConfig()
  const pending = config && activeAuthUserId
    ? readOutbox().filter(item => item.storageKey.includes(`-auth-${activeAuthUserId}`)).length
    : readOutbox().length
  return Promise.resolve(pending
    ? { state: 'pending' as const, message: localized('البيانات القديمة محفوظة محليًا على هذا الجهاز؛ لا نرفع لقطات الحالة الكاملة.','Legacy data is saved locally on this device. Full-state snapshots are not uploaded.') }
    : { state: config ? 'idle' as const : 'not_configured' as const, message: localized('لا توجد لقطات تنتظر الإرسال؛ التخزين المحلي يظل نسخة على هذا الجهاز وليس دليلًا على اكتمال المزامنة.','There are no snapshots waiting to be sent. Local storage remains a copy on this device and does not prove synchronization is complete.') })
}

export async function requestAcademyPasswordReset(email: string): Promise<void> {
  const config = readConfig()
  if (!config) throw new Error(localized('استعادة كلمة المرور غير مهيأة في هذه البيئة.','Password recovery is not configured in this environment.'))
  const redirectTo = new URL('/reset-password', window.location.origin).toString()
  const { error } = await getClient(config).auth.resetPasswordForEmail(email.trim(), { redirectTo })
  if (error) throw new Error(error.message || localized('تعذر إرسال رابط الاستعادة.','Could not send the recovery link.'))
}

export async function getAcademyRecoverySession(): Promise<boolean> {
  const config = readConfig()
  if (!config) return false
  const { data, error } = await getClient(config).auth.getSession()
  return !error && Boolean(data.session?.user)
}

export async function updateAcademyPassword(password: string): Promise<void> {
  const config = readConfig()
  if (!config) throw new Error(localized('استعادة كلمة المرور غير مهيأة في هذه البيئة.','Password recovery is not configured in this environment.'))
  const supabase = getClient(config)
  const { data, error: sessionError } = await supabase.auth.getSession()
  if (sessionError || !data.session?.user) throw new Error(localized('رابط الاستعادة غير صالح أو انتهت صلاحيته. اطلب رابطًا جديدًا.','The recovery link is invalid or expired. Request a new link.'))
  const { error } = await supabase.auth.updateUser({ password })
  if (error) throw new Error(error.message || localized('تعذر تحديث كلمة المرور.','Could not update the password.'))
  activeAuthUserId = null
  await supabase.auth.signOut()
}

export async function signInAcademy(email: string, password: string): Promise<AcademyAuthIdentity> {
  const config = readConfig()
  if (!config) throw new Error(localized('تسجيل الدخول الأكاديمي الحقيقي غير مهيأ على هذه البيئة.','Real academy sign-in is not configured in this environment.'))
  const supabase = getClient(config)
  const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
  if (error || !data.user) throw new Error(localized('البريد الإلكتروني أو كلمة المرور غير صحيحة.','The email or password is incorrect.'))
  let identity: AcademyAuthIdentity
  try {
    identity = await resolveAcademyIdentity(supabase, data.user, config)
  } catch (error) {
    activeAuthUserId = null
    await supabase.auth.signOut()
    throw error
  }
  activeAuthUserId = identity.authUserId
  lastAuthError = null
  await flushLocalOutbox()
  await flushTypedOutbox()
  return identity
}

export type AcademyMemberInvite = {
  name: string
  email: string
  phone: string
  role: 'student' | 'teacher'
  studentId?: string
  branchId?: string
}

export async function createAcademyMember(input: AcademyMemberInvite): Promise<{
  personId: string
  authUserId: string
  name: string
  email: string
  phone: string
  role: 'student' | 'teacher'
  invitationSent: boolean
}> {
  const config = readConfig()
  if (!config) throw new Error(localized(localized('إنشاء الحسابات الحقيقية يحتاج إعدادات Supabase.','Supabase must be configured to create real accounts.'),'Supabase must be configured to create real accounts.'))
  const { data, error } = await getClient(config).functions.invoke('admin-create-member', { body: input })
  if (error) throw new Error(error.message || localized(localized('تعذر إرسال دعوة الحساب.','Could not send the account invitation.'),'Could not send the account invitation.'))
  if (!data?.personId || !data?.authUserId || !data?.invitationSent) {
    throw new Error(localized(localized('استجابة إنشاء الحساب غير مكتملة؛ راجع سجل الوظيفة قبل إعادة المحاولة.','The account creation response is incomplete. Check the function logs before retrying.'),'The account creation response is incomplete. Check the function logs before retrying.'))
  }
  return data
}

export async function restoreAcademySession(): Promise<AcademyAuthIdentity | null> {
  const config = readConfig()
  if (!config) return null
  const supabase = getClient(config)
  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) return null
  try {
    const identity = await resolveAcademyIdentity(supabase, data.user, config)
    activeAuthUserId = identity.authUserId
    void flushTypedOutbox()
    return identity
  } catch {
    activeAuthUserId = null
    await supabase.auth.signOut()
    return null
  }
}

export async function signOutAcademy(): Promise<void> {
  const config = readConfig()
  if (!config) return
  activeAuthUserId = null
  if (typedFlushTimer !== null) {
    window.clearTimeout(typedFlushTimer)
    typedFlushTimer = null
  }
  try { await getClient(config).auth.signOut() } catch { /* local logout continues */ }
}

export function SyncIndicator() {
  // Keep background synchronization mounted without rendering a status badge.
  useEffect(() => {
    const sync = async () => { await flushLocalOutbox(); await flushTypedOutbox() }
    void sync()
    const timer = window.setInterval(() => { void sync() }, 15000)
    const onOnline = () => { void sync() }
    const onVisibility = () => { if (document.visibilityState === 'visible') void sync() }
    window.addEventListener('online', onOnline)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('online', onOnline)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])
  return null
}


export type SyncedAcademyInvoice = {
 id:string; student:string; studentId:string; amount:number; currency:string; dueDate:string;
 status:'unpaid'|'pending'|'paid'; method:string; reference:string; createdAt:string;
}
function getFinanceContext():{client:any;academyId:string}{
 const config=readConfig();if(!config)throw new Error(localized(localized('المزامنة المالية غير مهيأة في هذه البيئة.','Financial sync is not configured in this environment.'),'Financial sync is not configured in this environment.'))
 return {client:getClient(config),academyId:config.academyId}
}
export async function loadAcademyFinance(people:Array<{id:string;name:string}>):Promise<SyncedAcademyInvoice[]>{
 const {client,academyId}=getFinanceContext()
 const {data:{user},error:authError}=await client.auth.getUser()
 if(authError||!user)throw new Error(localized(localized('سجّل الدخول لعرض الفواتير.','Sign in to view invoices.'),'Sign in to view invoices.'))
 const [{data:invoices,error},{data:proofs,error:proofError},{data:payments,error:paymentsError}]=await Promise.all([
  client.from('invoices').select('id,student_id,amount,currency,due_on,status,created_at').eq('academy_id',academyId).order('created_at',{ascending:false}).limit(500),
  client.from('payment_submissions').select('id,invoice_id,amount,method,reference,status,created_at').eq('academy_id',academyId).order('created_at',{ascending:false}).limit(1000),
  client.from('payments').select('invoice_id,amount,reversed_amount,currency').eq('academy_id',academyId).limit(2000)
 ])
 if(error)throw new Error(error.message||localized(localized('تعذر تحميل الفواتير.','Could not load invoices.'),'Could not load invoices.'))
 if(proofError)throw new Error(proofError.message||localized(localized('تعذر تحميل إثباتات الدفع.','Could not load payment proofs.'),'Could not load payment proofs.'))
 if(paymentsError)throw new Error(paymentsError.message||localized(localized('تعذر تحميل المدفوعات المسجلة.','Could not load recorded payments.'),'Could not load recorded payments.'))
 const latest=new Map<string,any>();for(const proof of proofs||[])if(!latest.has(proof.invoice_id))latest.set(proof.invoice_id,proof)
 const paidByInvoice=new Map<string,number>();for(const payment of payments||[])paidByInvoice.set(payment.invoice_id,(paidByInvoice.get(payment.invoice_id)||0)+(Number(payment.amount||0)-Number(payment.reversed_amount||0)))
 return (invoices||[]).map((row:any)=>{const proof=latest.get(row.id);const remaining=Math.max(0,Number(row.amount)-(paidByInvoice.get(row.id)||0));return {id:row.id,studentId:row.student_id,student:people.find(p=>p.id===row.student_id)?.name||localized(localized('طالب','Student'),'Student'),amount:remaining,currency:String(row.currency||''),dueDate:row.due_on||'',status:row.status==='paid'||remaining===0?'paid':proof?.status==='pending'?'pending':'unpaid',method:proof?.method||'',reference:proof?.reference||'',createdAt:row.created_at}})
}
export async function createAcademyInvoice(input:{studentId:string;amount:number;currency:string;dueDate:string}):Promise<void>{
 const {client,academyId}=getFinanceContext();const {data:{user},error:authError}=await client.auth.getUser()
 if(authError||!user)throw new Error(localized(localized('سجّل الدخول بحساب الإدارة لإصدار فاتورة.','Sign in with an admin account to issue an invoice.'),'Sign in with an admin account to issue an invoice.'))
 const {error}=await client.from('invoices').insert({academy_id:academyId,student_id:input.studentId,amount:input.amount,currency:input.currency.trim().toUpperCase(),due_on:input.dueDate||null,status:'issued'})
 if(error)throw new Error(error.message||localized(localized('تعذر إصدار الفاتورة.','Could not issue the invoice.'),'Could not issue the invoice.'))
}
export async function recordAcademyManualInvoicePayment(input:{invoiceId:string;amount:number;reference:string;reason:string;idempotencyKey:string}):Promise<string>{
 const {client,academyId}=getFinanceContext();const {data:{user},error:authError}=await client.auth.getUser()
 if(authError||!user)throw new Error(localized(localized('سجّل الدخول بحساب الإدارة لتسجيل التحصيل اليدوي.','Sign in as an administrator to record a manual payment.'),'Sign in as an administrator to record a manual payment.'))
 const {data,error}=await client.rpc('record_manual_invoice_payment',{p_academy_id:academyId,p_invoice_id:input.invoiceId,p_amount:input.amount,p_reference:input.reference,p_reason:input.reason,p_idempotency_key:input.idempotencyKey})
 if(error)throw new Error(error.message||localized(localized('تعذر تسجيل التحصيل اليدوي.','Could not record the manual payment.'),'Could not record the manual payment.'))
 return String(data)
}
export async function submitAcademyPaymentProof(invoiceId:string,reference:string):Promise<void>{
 const {client,academyId}=getFinanceContext();const {data:{user},error:authError}=await client.auth.getUser()
 if(authError||!user)throw new Error(localized(localized('سجّل الدخول لإرسال إثبات الدفع.','Sign in to submit payment proof.'),'Sign in to submit payment proof.'))
 const {data:invoice,error}=await client.from('invoices').select('id,student_id,amount,status,currency').eq('academy_id',academyId).eq('id',invoiceId).single()
 if(error||!invoice)throw new Error(error?.message||localized(localized('الفاتورة غير موجودة.','The invoice was not found.'),'The invoice was not found.'))
 const {data:payments,error:paymentsError}=await client.from('payments').select('amount,reversed_amount').eq('academy_id',academyId).eq('invoice_id',invoiceId)
 if(paymentsError)throw new Error(paymentsError.message)
 const paid=(payments||[]).reduce((sum:any,row:any)=>sum+Number(row.amount||0)-Number(row.reversed_amount||0),0)
 const remaining=Math.max(0,Number(invoice.amount)-paid)
 if(remaining<=0)throw new Error(localized(localized('الفاتورة مسددة بالفعل.','This invoice is already settled.'),'This invoice is already settled.'))
 const {error:insertError}=await client.from('payment_submissions').insert({academy_id:academyId,invoice_id:invoice.id,student_id:invoice.student_id,amount:remaining,method:'manual_transfer',reference:reference.trim(),status:'pending',submitted_by:user.id})
 if(insertError)throw new Error(insertError.message||localized(localized('تعذر إرسال إثبات الدفع.','Could not submit payment proof.'),'Could not submit payment proof.'))
}
export async function reviewAcademyPaymentProof(invoiceId:string,approve:boolean):Promise<void>{
 const {client,academyId}=getFinanceContext();const {data:{user},error:authError}=await client.auth.getUser()
 if(authError||!user)throw new Error(localized(localized('سجّل الدخول بحساب الإدارة لمراجعة الإثبات.','Sign in with an admin account to review the proof.'),'Sign in with an admin account to review the proof.'))
 const {data:proof,error}=await client.from('payment_submissions').select('id').eq('academy_id',academyId).eq('invoice_id',invoiceId).eq('status','pending').order('created_at',{ascending:false}).limit(1).maybeSingle()
 if(error||!proof)throw new Error(error?.message||localized(localized('لا يوجد إثبات دفع معلق لهذه الفاتورة.','There is no pending payment proof for this invoice.'),'There is no pending payment proof for this invoice.'))
 const {error:reviewError}=await client.rpc('review_payment_submission',{target_submission:proof.id,approve})
 if(reviewError)throw new Error(reviewError.message||localized(localized('تعذرت مراجعة إثبات الدفع.','Could not review the payment proof.'),'Could not review the payment proof.'))
}


export type AcademyReportSnapshot = {
 studentCount:number; teacherCount:number; completedSessions:number;
 completedAttendance:number; attendedRecords:number; attendanceRate:number|null; assessments:number;
 homeworkAssigned:number; homeworkSubmitted:number; homeworkAwaitingReview:number; homeworkReviewed:number; homeworkNeedsRevision:number; homeworkOverdue:number;
 collected:number; outstanding:number; academyTimezone:string|null; retrievedAt:string; periodLabel:string;
 sourceMode:'authenticated_cloud'; freshnessState:'not_available';
 metricStates:{students:string;teachers:string;sessions:string;attendance:string;attendanceRate:string;assessments:string;homeworkAssigned:string;homeworkSubmitted:string;homeworkAwaitingReview:string;homeworkReviewed:string;homeworkNeedsRevision:string;homeworkOverdue:string};
}
export async function loadAcademyReports():Promise<AcademyReportSnapshot>{
 const config=readConfig();if(!config)throw new Error(localized(localized('تقارير الأكاديمية السحابية غير مهيأة.','Cloud academy reports are not configured.'),'Cloud academy reports are not configured.'));
 const supabase=getClient(config);
 const {data:{user},error:authError}=await supabase.auth.getUser();
 if(authError||!user)throw new Error(localized(localized('سجّل الدخول لعرض التقارير.','Sign in to view reports.'),'Sign in to view reports.'));
 const [snapshotResult,invoices,payments]=await Promise.all([
  supabase.rpc('academy_report_snapshot',{p_academy_id:config.academyId}),
  supabase.from('invoices').select('id,amount,status').eq('academy_id',config.academyId),
  supabase.from('payments').select('invoice_id,amount').eq('academy_id',config.academyId)
 ]);
 for(const result of [snapshotResult,invoices,payments])if(result.error)throw new Error(result.error.message||localized(localized('تعذر تحميل بيانات التقارير.','Could not load report data.'),'Could not load report data.'));
 const report=Array.isArray(snapshotResult.data)?snapshotResult.data[0]:snapshotResult.data;
 if(!report)throw new Error(localized('لم تُرجع قاعدة البيانات لقطة تقرير صالحة.','The database did not return a valid report snapshot.'));
 // Preserve the existing finance calculation; this workstream does not redefine financial rules.
 const paidByInvoice=new Map<string,number>();
 let collected=0;
 for(const row of payments.data||[]){const amount=Number(row.amount)||0;collected+=amount;paidByInvoice.set(row.invoice_id,(paidByInvoice.get(row.invoice_id)||0)+amount)}
 let outstanding=0;
 for(const row of invoices.data||[]){if(row.status==='draft'||row.status==='void'||row.status==='paid')continue;outstanding+=Math.max(0,Number(row.amount||0)-(paidByInvoice.get(row.id)||0))}
 return {
  studentCount:Number(report.student_count||0),teacherCount:Number(report.teacher_count||0),
  completedSessions:Number(report.completed_sessions||0),completedAttendance:Number(report.completed_attendance||0),
  attendedRecords:Number(report.attended_records||0),attendanceRate:report.attendance_rate===null?null:Number(report.attendance_rate),
  assessments:Number(report.assessments||0),homeworkAssigned:Number(report.homework_assigned||0),
  homeworkSubmitted:Number(report.homework_submitted||0),homeworkAwaitingReview:Number(report.homework_awaiting_review||0),
  homeworkReviewed:Number(report.homework_reviewed||0),homeworkNeedsRevision:Number(report.homework_needs_revision||0),
  homeworkOverdue:Number(report.homework_overdue||0),collected,outstanding,
  academyTimezone:report.academy_timezone||null,retrievedAt:report.retrieved_at,
  periodLabel:report.period_label,sourceMode:report.source_mode,freshnessState:report.freshness_state,
  metricStates:{
   students:report.students_state,teachers:report.teachers_state,sessions:report.sessions_state,
   attendance:report.attendance_state,attendanceRate:report.attendance_rate_state,assessments:report.assessments_state,
   homeworkAssigned:report.homework_assigned_state,homeworkSubmitted:report.homework_submitted_state,
   homeworkAwaitingReview:report.homework_awaiting_review_state,homeworkReviewed:report.homework_reviewed_state,
   homeworkNeedsRevision:report.homework_needs_revision_state,homeworkOverdue:report.homework_overdue_state
  }
 };
}

// LOOP-1304 learning modules: all reads/writes stay tenant-scoped and are
// additionally constrained by the database's authenticated RLS policies.
export type LearningContest = {id:string;title:string;description:string|null;startsAt:string;endsAt:string;status:string;scoringRule:string;academyTimezone:string|null;cancelReason:string|null;completedAt:string|null;cancelledAt:string|null};
export type LearningAudio = {id:string;academyId:string;title:string;reciter:string;surahId:number|null;riwayahCode:string|null;audioUrl:string;durationSeconds:number|null;sourceName:string|null;licenseNote:string|null;isPublished:boolean};
export type LearningHomeworkReview = {id:string;submissionVersion:number;decision:'reviewed'|'needs_revision';feedback:string;createdAt:string};
export type LearningHomework = {id:string;studentId:string;teacherId:string;title:string;instructions:string|null;dueAt:string;academyTimezone:string;isLate:boolean;status:string;submission?:{id:string;submissionText:string|null;attachmentUrl:string|null;submittedAt:string;status:string;feedback:string|null;version:number;reviews:LearningHomeworkReview[]}};
export type LearningReport = {id:string;studentId:string;periodStart:string;periodEnd:string;generatedAt:string;attendanceRate:number|null;completedSessions:number;approvedRecords:number;homeworkSubmitted:number;homeworkOverdue:number;summary:Record<string,unknown>};
function getLearningContext():{client:any;academyId:string;user:any}{
 const config=readConfig();if(!config)throw new Error(localized('المزامنة التعليمية غير مهيأة في هذه البيئة.','Learning sync is not configured in this environment.'));
 const client=getClient(config);
 return {client,academyId:config.academyId,user:null};
}
export async function loadLearningContests():Promise<LearningContest[]>{
 const {client,academyId}=getLearningContext();
 const [contests,academy]=await Promise.all([
  client.from('memorization_contests').select('id,title,description,starts_at,ends_at,status,scoring_rule,cancel_reason,completed_at,cancelled_at').eq('academy_id',academyId).order('starts_at',{ascending:false}).limit(100),
  client.from('academies').select('timezone').eq('id',academyId).single()
 ]);
 if(contests.error)throw new Error(contests.error.message);
 if(academy.error)throw new Error(academy.error.message);
 return (contests.data||[]).map((r:any)=>({id:r.id,title:r.title,description:r.description,startsAt:r.starts_at,endsAt:r.ends_at,status:r.status,scoringRule:r.scoring_rule,academyTimezone:academy.data?.timezone||null,cancelReason:r.cancel_reason,completedAt:r.completed_at,cancelledAt:r.cancelled_at}));
}
export async function saveLearningContest(input:{title:string;description:string;startsAtLocal:string;endsAtLocal:string;status:'draft'|'published'}):Promise<void>{
 const {client,academyId}=getLearningContext();const {data:{user},error:authError}=await client.auth.getUser();if(authError||!user)throw new Error(localized('سجّل الدخول أولًا.','Sign in first.'));
 const {data:academy,error:timezoneError}=await client.from('academies').select('timezone').eq('id',academyId).single();
 if(timezoneError)throw new Error(timezoneError.message);
 if(!academy?.timezone)throw new Error(localized('المنطقة الزمنية للأكاديمية غير مهيأة.','The academy timezone is not configured.'));
 const startsAt=academyLocalDateTimeToUtc(input.startsAtLocal,academy.timezone);
 const endsAt=academyLocalDateTimeToUtc(input.endsAtLocal,academy.timezone);
 if(endsAt<=startsAt)throw new Error(localized('نهاية المسابقة يجب أن تكون بعد بدايتها.','Contest end must be after its start.'));
 const {error}=await client.from('memorization_contests').insert({academy_id:academyId,title:input.title.trim(),description:input.description.trim()||null,starts_at:startsAt,ends_at:endsAt,status:input.status,created_by:user.id});
 if(error)throw new Error(error.message);
}
export async function setLearningContestStatus(id:string,status:'published'|'completed'|'cancelled',cancelReason=''):Promise<void>{
 const {client}=getLearningContext();
 const {error}=await client.rpc('set_memorization_contest_status',{p_contest_id:id,p_status:status,p_cancel_reason:cancelReason.trim()||null});
 if(error)throw new Error(error.message);
}
export async function joinLearningContest(contestId:string):Promise<void>{
 const {client}=getLearningContext();
 const {error}=await client.rpc('join_memorization_contest',{p_contest_id:contestId});
 if(error)throw new Error(error.message);
}
export async function loadLearningContestEntries():Promise<Array<{id:string;contestId:string;studentId:string;score:number|null;teacherNote:string|null;reviewedAt:string|null}>>{
 const {client,academyId}=getLearningContext();const {data,error}=await client.from('memorization_contest_entries_safe').select('id,contest_id,student_id,score,teacher_note,reviewed_at').eq('academy_id',academyId).order('created_at',{ascending:false}).limit(300);if(error)throw new Error(error.message);return (data||[]).map((r:any)=>({id:r.id,contestId:r.contest_id,studentId:r.student_id,score:r.score===null?null:Number(r.score),teacherNote:r.teacher_note,reviewedAt:r.reviewed_at}));
}
export async function reviewLearningContestEntry(id:string,score:number,note:string):Promise<void>{
 const {client}=getLearningContext();
 const {error}=await client.rpc('review_memorization_contest_entry',{p_entry_id:id,p_score:score,p_teacher_note:note.trim()||null});
 if(error)throw new Error(error.message);
}
export async function loadLearningAudio():Promise<LearningAudio[]>{
 const {client,academyId}=getLearningContext();const {data,error}=await client.from('recitation_audio').select('id,academy_id,title,reciter,surah_id,riwayah_code,audio_url,duration_seconds,source_name,license_note,is_published').eq('academy_id',academyId).order('created_at',{ascending:false}).limit(200);if(error)throw new Error(error.message);return (data||[]).map((r:any)=>({id:r.id,academyId:r.academy_id,title:r.title,reciter:r.reciter,surahId:r.surah_id,riwayahCode:r.riwayah_code,audioUrl:r.audio_url,durationSeconds:r.duration_seconds,sourceName:r.source_name,licenseNote:r.license_note,isPublished:r.is_published}));
}
export type LearningAudioCatalogOptions={surahs:{id:number;nameAr:string;ayahCount:number}[];riwayat:{code:string;nameAr:string;nameEn:string|null}[]};
export async function loadLearningAudioCatalogOptions():Promise<LearningAudioCatalogOptions>{
 const {client}=getLearningContext();
 const [surahsResult,riwayatResult]=await Promise.all([
  client.from('quran_surahs').select('id,name_ar,ayah_count').order('id',{ascending:true}),
  client.from('riwayat').select('code,name_ar,name_en').eq('is_active',true).order('name_ar',{ascending:true})
 ]);
 if(surahsResult.error)throw new Error(surahsResult.error.message);if(riwayatResult.error)throw new Error(riwayatResult.error.message);
 return {surahs:(surahsResult.data||[]).map((row:any)=>({id:row.id,nameAr:row.name_ar,ayahCount:row.ayah_count})),riwayat:(riwayatResult.data||[]).map((row:any)=>({code:row.code,nameAr:row.name_ar,nameEn:row.name_en}))};
}
export async function saveLearningAudio(input:{title:string;reciter:string;surahId:number|null;riwayahCode:string|null;audioUrl:string;durationSeconds:number|null;sourceName:string;licenseNote:string;isPublished:boolean}):Promise<void>{
 const {client,academyId}=getLearningContext();const {data:{user},error:authError}=await client.auth.getUser();if(authError||!user)throw new Error(localized('سجّل الدخول أولًا.','Sign in first.'));
 let url:URL;try{url=new URL(input.audioUrl)}catch{throw new Error(localized('أدخل رابط صوت صالحًا.','Enter a valid audio URL.'))}if(url.protocol!=='https:')throw new Error(localized('رابط الصوت يجب أن يكون آمنًا (HTTPS).','Audio URL must use HTTPS.'));
 if(!input.sourceName.trim()||!input.licenseNote.trim())throw new Error(localized('أدخل مصدر التلاوة وبيان الإذن أو الترخيص.','Provide the recording source and permission or license details.'));
 if(input.durationSeconds!==null&&(!Number.isInteger(input.durationSeconds)||input.durationSeconds<=0))throw new Error(localized('أدخل مدة صحيحة بالثواني.','Enter a valid duration in seconds.'));
 const {error}=await client.from('recitation_audio').insert({academy_id:academyId,title:input.title.trim(),reciter:input.reciter.trim(),surah_id:input.surahId,riwayah_code:input.riwayahCode,audio_url:url.toString(),duration_seconds:input.durationSeconds,source_name:input.sourceName.trim(),license_note:input.licenseNote.trim(),is_published:input.isPublished,created_by:user.id});if(error)throw new Error(error.message);
}
export async function loadLearningHomework():Promise<LearningHomework[]>{
 const {client,academyId}=getLearningContext();
 const {data:assignments,error:assignmentError}=await client.from('homework_assignments_with_state').select('id,student_id,teacher_id,title,instructions,due_at,lifecycle_status,academy_timezone,is_late').eq('academy_id',academyId).order('due_at',{ascending:true}).limit(300);
 if(assignmentError)throw new Error(assignmentError.message);
 const assignmentIds=(assignments||[]).map((row:any)=>row.id);
 if(!assignmentIds.length)return [];
 const {data:submissions,error:submissionError}=await client.from('homework_submissions').select('id,assignment_id,submission_text,attachment_url,submitted_at,status,feedback,submission_version').eq('academy_id',academyId).in('assignment_id',assignmentIds);
 if(submissionError)throw new Error(submissionError.message);
 const submissionIds=(submissions||[]).map((row:any)=>row.id);
 const {data:reviews,error:reviewError}=submissionIds.length
  ?await client.from('homework_review_events').select('id,submission_id,submission_version,decision,feedback,created_at').eq('academy_id',academyId).in('submission_id',submissionIds).order('created_at',{ascending:false})
  :{data:[],error:null};
 if(reviewError)throw new Error(reviewError.message);
 const reviewsBySubmission=new Map<string,LearningHomeworkReview[]>();
 for(const row of reviews||[]){const list=reviewsBySubmission.get(row.submission_id)||[];list.push({id:row.id,submissionVersion:row.submission_version,decision:row.decision,feedback:row.feedback,createdAt:row.created_at});reviewsBySubmission.set(row.submission_id,list)}
 const submissionByAssignment=new Map<string,any>((submissions||[]).map((row:any)=>[row.assignment_id,row]));
 return (assignments||[]).map((row:any)=>{const submission=submissionByAssignment.get(row.id);return {id:row.id,studentId:row.student_id,teacherId:row.teacher_id,title:row.title,instructions:row.instructions,dueAt:row.due_at,academyTimezone:row.academy_timezone||'UTC',isLate:Boolean(row.is_late),status:row.lifecycle_status,submission:submission?{id:submission.id,submissionText:submission.submission_text,attachmentUrl:submission.attachment_url,submittedAt:submission.submitted_at,status:submission.status,feedback:submission.feedback,version:submission.submission_version,reviews:reviewsBySubmission.get(submission.id)||[]}:undefined}});
}
export async function saveLearningHomework(input:{studentId:string;teacherId:string;title:string;instructions:string;dueAtLocal:string}):Promise<void>{
 const {client,academyId}=getLearningContext();
 const {data:academy,error:timezoneError}=await client.from('academies').select('timezone').eq('id',academyId).single();
 if(timezoneError)throw new Error(timezoneError.message);
 const dueAt=academyLocalDateTimeToUtc(input.dueAtLocal,academy?.timezone||'UTC');
 const {error}=await client.from('homework_assignments').insert({academy_id:academyId,student_id:input.studentId,teacher_id:input.teacherId,title:input.title.trim(),instructions:input.instructions.trim()||null,due_at:dueAt});
 if(error)throw new Error(error.message);
}
export async function submitLearningHomework(input:{assignmentId:string;text:string;attachmentUrl:string;idempotencyKey:string}):Promise<void>{
 const {client}=getLearningContext();
 const {error}=await client.rpc('submit_homework_assignment',{p_assignment_id:input.assignmentId,p_submission_text:input.text.trim()||null,p_attachment_url:input.attachmentUrl.trim()||null,p_idempotency_key:input.idempotencyKey});
 if(error)throw new Error(error.message);
}
export async function reviewLearningHomework(submissionId:string,status:'reviewed'|'needs_revision',feedback:string,idempotencyKey:string):Promise<void>{
 const {client}=getLearningContext();
 const {error}=await client.rpc('review_homework_submission',{p_submission_id:submissionId,p_decision:status,p_feedback:feedback.trim(),p_idempotency_key:idempotencyKey});
 if(error)throw new Error(error.message);
}
export async function loadLearningReports():Promise<LearningReport[]>{
 const {client,academyId}=getLearningContext();const {data,error}=await client.from('periodic_student_reports').select('id,student_id,period_start,period_end,generated_at,attendance_rate,completed_sessions,approved_records,homework_submitted,homework_overdue,summary').eq('academy_id',academyId).order('period_end',{ascending:false}).limit(300);if(error)throw new Error(error.message);
 return (data||[]).map((r:any)=>({id:r.id,studentId:r.student_id,periodStart:r.period_start,periodEnd:r.period_end,generatedAt:r.generated_at,attendanceRate:r.attendance_rate===null?null:Number(r.attendance_rate),completedSessions:r.completed_sessions,approvedRecords:r.approved_records,homeworkSubmitted:r.homework_submitted,homeworkOverdue:r.homework_overdue,summary:r.summary||{}}));
}
export async function generateLearningReport(studentId:string,periodStart:string,periodEnd:string):Promise<void>{
 const {client,academyId}=getLearningContext();const {data:{user},error:authError}=await client.auth.getUser();if(authError||!user)throw new Error(localized('سجّل الدخول أولًا.','Sign in first.'));
 const [{data:sessions,error:sessionError},{data:attendance,error:attendanceError},{data:records,error:recordError},{data:assignments,error:assignmentError},{data:submissions,error:submissionError}]=await Promise.all([
  client.from('sessions').select('id,approval_status').eq('academy_id',academyId).eq('student_id',studentId).gte('starts_at',periodStart).lte('starts_at',periodEnd+'T23:59:59.999Z'),
  client.from('attendance').select('session_id,status').eq('academy_id',academyId).eq('student_id',studentId),
  client.from('learning_records').select('id,status').eq('academy_id',academyId).eq('student_id',studentId).gte('created_at',periodStart).lte('created_at',periodEnd+'T23:59:59.999Z'),
  client.from('homework_assignments').select('id,due_at,status').eq('academy_id',academyId).eq('student_id',studentId).gte('created_at',periodStart).lte('created_at',periodEnd+'T23:59:59.999Z'),
  client.from('homework_submissions').select('id,assignment_id,submitted_at').eq('academy_id',academyId).eq('student_id',studentId).gte('submitted_at',periodStart).lte('submitted_at',periodEnd+'T23:59:59.999Z')
 ]);
 for(const result of [sessionError,attendanceError,recordError,assignmentError,submissionError])if(result)throw new Error(result.message);
 const completed=(sessions||[]).filter((r:any)=>r.status==='completed');const completedIds=new Set(completed.map((r:any)=>r.id));
 const attended=(attendance||[]).filter((r:any)=>completedIds.has(r.session_id));const present=attended.filter((r:any)=>['present','late'].includes(r.status)).length;
 const submittedIds=new Set((submissions||[]).map((r:any)=>r.assignment_id));const overdue=(assignments||[]).filter((r:any)=>r.status==='assigned'&&new Date(r.due_at)<new Date(periodEnd+'T23:59:59.999Z')&&!submittedIds.has(r.id)).length;
 const payload={academy_id:academyId,student_id:studentId,period_start:periodStart,period_end:periodEnd,generated_by:user.id,summary:{attendanceTotal:attended.length,attendancePresent:present,recordCount:(records||[]).length},attendance_rate:attended.length?Math.round(present/attended.length*10000)/100:null,completed_sessions:completed.length,approved_records:(records||[]).filter((r:any)=>r.approval_status==='approved').length,homework_submitted:(submissions||[]).length,homework_overdue:overdue,generated_at:new Date().toISOString()};
 const {error}=await client.from('periodic_student_reports').upsert(payload,{onConflict:'academy_id,student_id,period_start,period_end'});if(error)throw new Error(error.message);
}


export async function loadAcademyUsername():Promise<string>{
 const client=getProfileMediaClient();const {data:{user},error:authError}=await client.auth.getUser();
 if(authError||!user)throw new Error(localized('سجّل الدخول أولًا.','Sign in first.'));
 const {data,error}=await client.from('profiles').select('username').eq('id',user.id).single();
 if(error||!data?.username)throw new Error(error?.message||localized('لم يتم تعيين معرّف للحساب بعد.','This account does not have a username yet.'));
 return String(data.username);
}

export async function updateAcademyUsername(targetUserId:string,username:string):Promise<string>{
 const config=readConfig();if(!config)throw new Error(localized('إدارة المعرّفات غير مهيأة في هذه البيئة.','Username management is not configured in this environment.'));
 const clean=username.trim().replace(/^@/,'').toLowerCase();
 if(!/^[a-z0-9_]{3,30}$/.test(clean))throw new Error(localized('المعرّف من 3 إلى 30 حرفًا: حروف إنجليزية صغيرة أو أرقام أو _.','Username must be 3-30 characters: lowercase letters, numbers, or _.'));
 const {data,error}=await getClient(config).rpc('academy_admin_set_username',{p_academy_id:config.academyId,p_target_user_id:targetUserId,p_username:clean});
 if(error)throw new Error(error.message||localized('تعذر حفظ المعرّف.','Could not save username.'));
 return String(data||clean);
}

export type AcademyWorkspaceSnapshot = {
 academyTimezone:string;
 people:Array<{id:string;authUserId:string;username:string;name:string;role:'طالب'|'معلم';email:string;active:boolean}>;
 groups:Array<{id:string;name:string;teacher:string;teacherId?:string;students:string[];studentIds:string[];capacity?:number;mode:'online'|'in_person'|'hybrid';days:string[];time:string;duration:number;meetingUrl:string;status:'active'|'paused'}>;
 sessions:Array<{id:string;title:string;student:string;studentId:string;teacher:string;teacherId:string;groupId?:string;date:string;time:string;startsAt?:string;endsAt?:string;duration:number;academyTimezone:string;mode:'online'|'in_person'|'hybrid';meetingUrl:string;meetingProvider?:'zoom'|'meet';status:'planned'|'active'|'completed'|'cancelled'}>;
 postponements:Array<{id:string;sessionId:string;student:string;studentId?:string;sessionTitle:string;originalDate:string;originalTime:string;proposedDate:string;proposedTime:string;reason:string;status:'pending'|'approved'|'rejected';reviewNote:string;createdAt:string}>;
 attendance:Array<{id:string;sessionId:string;student:string;studentId:string;status:'present'|'absent'|'late'|'excused';markedAt:string}>;
 learning:Array<{id:string;studentId:string;teacherId?:string;sessionId?:string;date:string;type:string;surahFrom:number;ayahFrom:number;surahTo:number;ayahTo:number;notes:string;homework:string;approvalStatus:'pending'|'approved'|'rejected';approvedAt?:string}>;
 assessments:Array<{id:string;studentId:string;teacherId:string;learningRecordId:string;overall:number|null;memorization:number|null;tajweed:number|null;fluency:number|null;focus:number|null;strengths:string;improvement:string;homework:string;createdAt:string;approvalStatus:'pending'|'approved'|'rejected'}>;
 teacherReviews:Array<{id:string;studentId:string;teacherId:string;sessionId:string;rating:number;comment:string;isVisible:boolean;createdAt:string}>;
};
export * from './sync-public'

export async function loadAcademyWorkspaceSnapshot():Promise<AcademyWorkspaceSnapshot>{
 const config=readConfig();if(!config)throw new Error(localized('المزامنة السحابية غير مهيأة.','Cloud sync is not configured.'));
 const supabase=getClient(config);const {data:{user},error:authError}=await supabase.auth.getUser();
 if(authError||!user)throw new Error(localized('سجّل الدخول أولًا.','Sign in first.'));
 const q=(table:string,columns:string)=>supabase.from(table).select(columns).eq('academy_id',config.academyId);
 const [directory,halaqat,enrollments,sessions,attendance,learning,assessments,teacherReviews,postponements,academy]=await Promise.all([
  supabase.rpc('academy_visible_people',{p_academy_id:config.academyId}),
  q('halaqat','id,name,teacher_id,capacity,is_active'),
  q('enrollments','id,student_id,halaqa_id,status,starts_on,ends_on'),
  q('sessions','id,halaqa_id,student_id,teacher_id,title,mode,status,starts_at,ends_at,meeting_provider'),
  q('attendance','id,session_id,student_id,status,marked_at'),
  q('learning_records','id,student_id,teacher_id,record_type,surah_from,ayah_from,surah_to,ayah_to,notes,homework,created_at,approval_status'),
  q('recitation_assessments','id,learning_record_id,student_id,teacher_id,overall_score,memorization_score,tajweed_score,fluency_score,focus_score,strengths,improvement_notes,homework,created_at'),
  q('teacher_reviews','id,teacher_id,student_id,session_id,rating,comment,is_visible,created_at'),
  q('postponement_requests','id,session_id,requested_by,proposed_starts_at,reason,status,decision_note,created_at'),
  supabase.schema('quran_academy').from('academies').select('timezone').eq('id',config.academyId).single()
 ]);
 for(const result of [directory,halaqat,enrollments,sessions,attendance,learning,assessments,teacherReviews,postponements,academy])if(result.error)throw new Error(result.error.message);
 const academyTimezone=String(academy.data?.timezone||'').trim();
 if(!academyTimezone)throw new Error(localized('المنطقة الزمنية للأكاديمية غير مهيأة.','The academy timezone is not configured.'));
 const academyDateTime=(value:string)=>{
  const instant=new Date(value);if(!Number.isFinite(instant.getTime()))throw new Error(localized('موعد الحصة غير صالح.','The class time is invalid.'));
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:academyTimezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(instant);
  const part=(type:string)=>parts.find(item=>item.type===type)?.value||'';
  return {date:part('year')+'-'+part('month')+'-'+part('day'),time:part('hour')+':'+part('minute')};
 };
 const people:AcademyWorkspaceSnapshot['people']=(directory.data||[]).map((p:any)=>({id:p.person_id,authUserId:p.user_id,username:p.username,name:p.full_name||localized('مستخدم الأكاديمية','Academy member'),role:p.role==='student'?'طالب':'معلم',email:'',active:Boolean(p.is_active)}));
 const personName=new Map(people.map(p=>[p.id,p.name]));
 const activeEnrollments=(enrollments.data||[]).filter((e:any)=>e.status==='active');
 const groups:AcademyWorkspaceSnapshot['groups']=(halaqat.data||[]).map((h:any)=>{
  const ids=activeEnrollments.filter((e:any)=>e.halaqa_id===h.id).map((e:any)=>e.student_id);
  return {id:h.id,name:h.name,teacherId:h.teacher_id||undefined,teacher:personName.get(h.teacher_id)||localized('غير معيّن','Unassigned'),students:ids.map((id:string)=>personName.get(id)||'').filter(Boolean),studentIds:ids,capacity:h.capacity||undefined,mode:'in_person',days:[],time:'',duration:0,meetingUrl:'',status:h.is_active?'active':'paused'};
 });
 const sessionsOut:AcademyWorkspaceSnapshot['sessions']=(sessions.data||[]).map((s:any)=>{
  const start=new Date(s.starts_at),end=new Date(s.ends_at);const localStart=academyDateTime(s.starts_at);
  return {id:s.id,title:s.title,studentId:s.student_id,student:personName.get(s.student_id)||localized('طالب','Student'),teacherId:s.teacher_id,teacher:personName.get(s.teacher_id)||localized('معلم','Teacher'),groupId:s.halaqa_id||undefined,date:localStart.date,time:localStart.time,startsAt:s.starts_at,endsAt:s.ends_at,duration:Math.max(1,Math.round((end.getTime()-start.getTime())/60000)),academyTimezone,mode:s.mode,meetingUrl:'',meetingProvider:s.meeting_provider,status:s.status};
 });
 const attendanceOut:AcademyWorkspaceSnapshot['attendance']=(attendance.data||[]).map((r:any)=>({id:r.id,sessionId:r.session_id,studentId:r.student_id,student:personName.get(r.student_id)||localized('طالب','Student'),status:r.status,markedAt:r.marked_at}));
 const learningOut:AcademyWorkspaceSnapshot['learning']=(learning.data||[]).map((r:any)=>({id:r.id,studentId:r.student_id,teacherId:r.teacher_id||undefined,date:r.created_at,type:r.record_type,surahFrom:r.surah_from,ayahFrom:r.ayah_from,surahTo:r.surah_to,ayahTo:r.ayah_to,notes:r.notes||'',homework:r.homework||'',approvalStatus:r.approval_status,approvedAt:r.approved_at||undefined}));
 const learningById=new Map(learningOut.map(record=>[record.id,record]));
 const assessmentsOut:AcademyWorkspaceSnapshot['assessments']=(assessments.data||[]).map((r:any)=>({id:r.id,studentId:r.student_id,teacherId:r.teacher_id,learningRecordId:r.learning_record_id,overall:r.overall_score,memorization:r.memorization_score,tajweed:r.tajweed_score,fluency:r.fluency_score,focus:r.focus_score,strengths:r.strengths||'',improvement:r.improvement_notes||'',homework:r.homework||'',createdAt:r.created_at,approvalStatus:learningById.get(r.learning_record_id)?.approvalStatus||'pending'}));
 const teacherReviewsOut:AcademyWorkspaceSnapshot['teacherReviews']=(teacherReviews.data||[]).map((r:any)=>({id:r.id,studentId:r.student_id,teacherId:r.teacher_id,sessionId:r.session_id,rating:r.rating,comment:r.comment||'',isVisible:Boolean(r.is_visible),createdAt:r.created_at}));
 const sessionsById=new Map(sessionsOut.map(session=>[session.id,session]));
 const peopleByAuthId=new Map(people.map(person=>[person.authUserId,person]));
 const postponementsOut:AcademyWorkspaceSnapshot['postponements']=(postponements.data||[]).map((r:any)=>{
  const session=sessionsById.get(r.session_id);
  const student=peopleByAuthId.get(r.requested_by)||people.find(person=>person.id===session?.studentId);
  let proposed={date:session?.date||'',time:session?.time||''};
  if(r.proposed_starts_at){
   const instant=new Date(r.proposed_starts_at);
   if(Number.isFinite(instant.getTime())){
    const parts=new Intl.DateTimeFormat('en-CA',{timeZone:academyTimezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(instant);
    const part=(type:string)=>parts.find(item=>item.type===type)?.value||'';
    proposed={date:part('year')+'-'+part('month')+'-'+part('day'),time:part('hour')+':'+part('minute')};
   }
  }
  return {id:r.id,sessionId:r.session_id,student:student?.name||localized('طالب','Student'),studentId:session?.studentId,sessionTitle:session?.title||localized('حصة','Class'),originalDate:session?.date||'',originalTime:session?.time||'',proposedDate:proposed.date,proposedTime:proposed.time,reason:r.reason||'',status:r.status,reviewNote:r.decision_note||'',createdAt:r.created_at};
 });
 return {academyTimezone,people,groups,sessions:sessionsOut,attendance:attendanceOut,learning:learningOut,assessments:assessmentsOut,teacherReviews:teacherReviewsOut,postponements:postponementsOut};
}


export async function createAcademyPostponementRequest(input:{sessionId:string;proposedDate:string;proposedTime:string;academyTimezone:string;reason:string}):Promise<{id:string;createdAt:string}>{
 const config=readConfig();if(!config)throw new Error(localized('المزامنة السحابية غير مهيأة.','Cloud sync is not configured.'));
 const client=getClient(config);const {data:{user},error:authError}=await client.auth.getUser();
 if(authError||!user)throw new Error(localized('سجّل الدخول أولًا.','Sign in first.'));
 const proposedStartsAt=academyLocalDateTimeToUtc(input.proposedDate+'T'+input.proposedTime,input.academyTimezone);
 const {data,error}=await client.from('postponement_requests').insert({academy_id:config.academyId,session_id:input.sessionId,requested_by:user.id,proposed_starts_at:proposedStartsAt,reason:input.reason.trim()}).select('id,created_at').single();
 if(error||!data?.id)throw new Error(error?.message||localized('تعذر إرسال طلب التأجيل.','Could not submit the postponement request.'));
 return {id:String(data.id),createdAt:String(data.created_at)};
}

export async function decideAcademyPostponementRequest(input:{id:string;decision:'approved'|'rejected';note:string}):Promise<void>{
 const config=readConfig();if(!config)throw new Error(localized('المزامنة السحابية غير مهيأة.','Cloud sync is not configured.'));
 const client=getClient(config);const {data:{user},error:authError}=await client.auth.getUser();
 if(authError||!user)throw new Error(localized('سجّل الدخول بحساب الإدارة.','Sign in with an administrator account.'));
 const {data:request,error:requestReadError}=await client.from('postponement_requests').select('id,session_id,proposed_starts_at,status').eq('academy_id',config.academyId).eq('id',input.id).eq('status','pending').single();
 if(requestReadError||!request)throw new Error(requestReadError?.message||localized('الطلب غير موجود أو تمت مراجعته بالفعل.','The request was not found or has already been reviewed.'));
 let previousSession:{starts_at:string;ends_at:string}|null=null;
 if(input.decision==='approved'){
  if(!request.proposed_starts_at)throw new Error(localized('لا يوجد موعد بديل صالح في الطلب.','The request has no valid proposed time.'));
  const {data:session,error:sessionReadError}=await client.from('sessions').select('starts_at,ends_at').eq('academy_id',config.academyId).eq('id',request.session_id).single();
  if(sessionReadError||!session)throw new Error(sessionReadError?.message||localized('تعذر العثور على الحصة المرتبطة بالطلب.','Could not find the class for this request.'));
  previousSession={starts_at:String(session.starts_at),ends_at:String(session.ends_at)};
  const durationMs=new Date(previousSession.ends_at).getTime()-new Date(previousSession.starts_at).getTime();
  const proposedMs=new Date(request.proposed_starts_at).getTime();
  if(!Number.isFinite(durationMs)||durationMs<=0||!Number.isFinite(proposedMs))throw new Error(localized('بيانات توقيت الحصة غير صالحة.','The class timing data is invalid.'));
  const {error:moveError}=await client.from('sessions').update({starts_at:new Date(proposedMs).toISOString(),ends_at:new Date(proposedMs+durationMs).toISOString()}).eq('academy_id',config.academyId).eq('id',request.session_id);
  if(moveError)throw new Error(moveError.message||localized('تعذر تحديث موعد الحصة.','Could not update the class time.'));
 }
 const {data:updated,error:updateError}=await client.from('postponement_requests').update({status:input.decision,reviewed_by:user.id,reviewed_at:new Date().toISOString(),decision_note:input.note.trim()||null}).eq('academy_id',config.academyId).eq('id',input.id).eq('status','pending').select('id').maybeSingle();
 if(updateError||!updated?.id){
  if(previousSession)await client.from('sessions').update(previousSession).eq('academy_id',config.academyId).eq('id',request.session_id);
  throw new Error(updateError?.message||localized('تعذر حفظ قرار الإدارة. أُعيد الموعد السابق إن أمكن.','Could not save the administrator decision. The original class time was restored if possible.'));
 }
}


export async function loadAcademyPostponements(
 sessions:Array<{id:string;studentId?:string;title:string;date:string;time:string}>,
 people:Array<{id:string;authUserId?:string;name:string}>,
 academyTimezone:string
):Promise<AcademyWorkspaceSnapshot['postponements']>{
 const config=readConfig();if(!config)throw new Error(localized('المزامنة السحابية غير مهيأة.','Cloud sync is not configured.'));
 const client=getClient(config);const {data:{user},error:authError}=await client.auth.getUser();
 if(authError||!user)throw new Error(localized('سجّل الدخول لعرض طلبات التأجيل.','Sign in to view postponement requests.'));
 const {data,error}=await client.from('postponement_requests').select('id,session_id,requested_by,proposed_starts_at,reason,status,decision_note,created_at').eq('academy_id',config.academyId).order('created_at',{ascending:false});
 if(error)throw new Error(error.message||localized('تعذر تحميل طلبات التأجيل.','Could not load postponement requests.'));
 const sessionsById=new Map(sessions.map(session=>[session.id,session]));
 const peopleByAuthId=new Map(people.filter(person=>person.authUserId).map(person=>[person.authUserId!,person]));
 const academyDateTime=(value:string)=>{
  const instant=new Date(value);if(!Number.isFinite(instant.getTime()))throw new Error(localized('موعد الحصة غير صالح.','The class time is invalid.'));
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:academyTimezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(instant);
  const part=(type:string)=>parts.find(item=>item.type===type)?.value||'';
  return {date:part('year')+'-'+part('month')+'-'+part('day'),time:part('hour')+':'+part('minute')};
 };
 return (data||[]).map((r:any)=>{
  const session=sessionsById.get(r.session_id);
  const student=peopleByAuthId.get(r.requested_by)||people.find(person=>person.id===session?.studentId);
  const proposed=r.proposed_starts_at?academyDateTime(r.proposed_starts_at):{date:session?.date||'',time:session?.time||''};
  return {id:r.id,sessionId:r.session_id,student:student?.name||localized('طالب','Student'),studentId:session?.studentId,sessionTitle:session?.title||localized('حصة','Class'),originalDate:session?.date||'',originalTime:session?.time||'',proposedDate:proposed.date,proposedTime:proposed.time,reason:r.reason||'',status:r.status,reviewNote:r.decision_note||'',createdAt:r.created_at};
 });
}

export type AcademyProfileSocial = {introVideoUrl:string;playlist:Array<{id:string;title:string;url:string;isPublished:boolean}>;posts:Array<{id:string;body:string;createdAt:string;isPublished:boolean}>};
function getProfileSocialContext(){const config=readConfig();if(!config)throw new Error(localized('ملف الحساب السحابي غير مهيأ.','Cloud profile is not configured.'));return {client:getClient(config),academyId:config.academyId};}
export async function loadAcademyProfileSocial(ownerUserId:string):Promise<AcademyProfileSocial>{
 const {client,academyId}=getProfileSocialContext();const {data:{user},error:authError}=await client.auth.getUser();if(authError||!user)throw new Error(localized('سجّل الدخول لعرض الملف.','Sign in to view the profile.'));
 const ownProfile=user.id===ownerUserId;
 let postsQuery=client.from('profile_posts').select('id,body,created_at,is_published').eq('academy_id',academyId).eq('owner_user_id',ownerUserId).order('created_at',{ascending:false}).limit(50);
 let videosQuery=client.from('profile_videos').select('id,kind,title,video_url,position,is_published').eq('academy_id',academyId).eq('owner_user_id',ownerUserId).order('position',{ascending:true}).limit(100);
 if(!ownProfile){postsQuery=postsQuery.eq('is_published',true);videosQuery=videosQuery.eq('is_published',true)}
 const [posts,videos]=await Promise.all([postsQuery,videosQuery]);
 if(posts.error)throw new Error(posts.error.message);if(videos.error)throw new Error(videos.error.message);
 const rows=videos.data||[];
 return {introVideoUrl:rows.find((r:any)=>r.kind==='intro')?.video_url||'',playlist:rows.filter((r:any)=>r.kind==='playlist').map((r:any)=>({id:r.id,title:r.title,url:r.video_url,isPublished:Boolean(r.is_published)})),posts:(posts.data||[]).map((r:any)=>({id:r.id,body:r.body,createdAt:r.created_at,isPublished:Boolean(r.is_published)}))};
}
export async function createAcademyProfilePost(body:string):Promise<void>{
 const {client,academyId}=getProfileSocialContext();const {data:{user},error:authError}=await client.auth.getUser();if(authError||!user)throw new Error(localized('سجّل الدخول أولًا.','Sign in first.'));
 const {error}=await client.from('profile_posts').insert({academy_id:academyId,owner_user_id:user.id,body:body.trim(),is_published:false});if(error)throw new Error(error.message);
}
export async function saveAcademyProfileIntroVideo(url:string):Promise<void>{
 const {client,academyId}=getProfileSocialContext();const {data:{user},error:authError}=await client.auth.getUser();if(authError||!user)throw new Error(localized('سجّل الدخول أولًا.','Sign in first.'));
 const {error}=await client.from('profile_videos').upsert({academy_id:academyId,owner_user_id:user.id,kind:'intro',title:localized('الفيديو التعريفي','Introduction video'),video_url:url.trim(),position:0,is_published:false},{onConflict:'academy_id,owner_user_id,kind,position'});if(error)throw new Error(error.message);
}
export async function addAcademyProfilePlaylistVideo(title:string,url:string):Promise<void>{
 const {client,academyId}=getProfileSocialContext();const {data:{user},error:authError}=await client.auth.getUser();if(authError||!user)throw new Error(localized('سجّل الدخول أولًا.','Sign in first.'));
 const {data:last,error:lastError}=await client.from('profile_videos').select('position').eq('academy_id',academyId).eq('owner_user_id',user.id).eq('kind','playlist').order('position',{ascending:false}).limit(1).maybeSingle();if(lastError)throw new Error(lastError.message);
 const {error}=await client.from('profile_videos').insert({academy_id:academyId,owner_user_id:user.id,kind:'playlist',title:title.trim(),video_url:url.trim(),position:(last?.position??0)+1,is_published:false});if(error)throw new Error(error.message);
}
export async function deleteAcademyProfileVideo(id:string):Promise<void>{
 const {client,academyId}=getProfileSocialContext();const {data:{user},error:authError}=await client.auth.getUser();if(authError||!user)throw new Error(localized('سجّل الدخول أولًا.','Sign in first.'));
 const {error}=await client.from('profile_videos').delete().eq('academy_id',academyId).eq('owner_user_id',user.id).eq('id',id);if(error)throw new Error(error.message);
}

export type AcademyProfileModerationItem = {id:string;type:'post'|'video';ownerUserId:string;content:string;title?:string;createdAt:string};
export async function loadAcademyProfileModeration():Promise<AcademyProfileModerationItem[]>{
 const {client,academyId}=getProfileSocialContext();const {data:{user},error:authError}=await client.auth.getUser();
 if(authError||!user)throw new Error(localized('سجّل الدخول أولًا.','Sign in first.'));
 const [posts,videos]=await Promise.all([
  client.from('profile_posts').select('id,owner_user_id,body,created_at').eq('academy_id',academyId).eq('is_published',false).order('created_at',{ascending:true}).limit(100),
  client.from('profile_videos').select('id,owner_user_id,title,video_url,created_at').eq('academy_id',academyId).eq('is_published',false).order('created_at',{ascending:true}).limit(100)
 ]);
 if(posts.error)throw new Error(posts.error.message);if(videos.error)throw new Error(videos.error.message);
 return [
  ...(posts.data||[]).map((r:any)=>({id:r.id,type:'post' as const,ownerUserId:r.owner_user_id,content:r.body,createdAt:r.created_at})),
  ...(videos.data||[]).map((r:any)=>({id:r.id,type:'video' as const,ownerUserId:r.owner_user_id,title:r.title,content:r.video_url,createdAt:r.created_at}))
 ].sort((a,b)=>a.createdAt.localeCompare(b.createdAt));
}
export async function reviewAcademyProfileContent(id:string,type:'post'|'video',isPublished:boolean):Promise<void>{
 const config=readConfig();if(!config)throw new Error(localized('المراجعة السحابية غير مهيأة.','Cloud moderation is not configured.'));
 const client=getClient(config);const {data:{user},error:authError}=await client.auth.getUser();if(authError||!user)throw new Error(localized('سجّل الدخول أولًا.','Sign in first.'));
 const {error}=await client.rpc('admin_set_profile_content_visibility',{p_academy_id:config.academyId,p_content_type:type,p_content_id:id,p_is_published:isPublished});
 if(error)throw new Error(error.message);
}
export async function reviewAcademyLearningRecord(id:string,decision:'approved'|'rejected',note=''):Promise<void>{
 const config=readConfig();if(!config)throw new Error(localized('مراجعة التقييمات السحابية غير مهيأة.','Cloud assessment review is not configured.'));
 const client=getClient(config);const {data:{user},error:authError}=await client.auth.getUser();if(authError||!user)throw new Error(localized('سجّل الدخول أولًا.','Sign in first.'));
 const {error}=await client.rpc('admin_review_learning_record',{p_academy_id:config.academyId,p_learning_record_id:id,p_decision:decision,p_note:note});
 if(error)throw new Error(error.message);
}

export async function reviewAcademyTeacherReview(id:string,isVisible:boolean,note=''):Promise<void>{
 const config=readConfig();if(!config)throw new Error(localized('مراجعة تقييمات المعلمين غير مهيأة.','Teacher review moderation is not configured.'));
 const client=getClient(config);const {data:{user},error:authError}=await client.auth.getUser();if(authError||!user)throw new Error(localized('سجّل الدخول أولًا.','Sign in first.'));
 const {error}=await client.rpc('admin_set_teacher_review_visibility',{p_academy_id:config.academyId,p_review_id:id,p_is_visible:isVisible,p_note:note});
 if(error)throw new Error(error.message);
}


// WIRD-048..052 learning-loop APIs. All reads/writes stay inside the academy RLS boundary.
export type StudentLearningPlan = {
 id:string; studentId:string; teacherId:string; learningPath:'memorization'|'revision'|'recitation';
 dailyTargetAmount:number; dailyTargetUnit:'ayah'|'page'|'juz'|'minute'; startsOn:string; endsOn:string|null; isActive:boolean;
};
export type LearningPlanDay = {
 id:string; planId:string; planDate:string; plannedAmount:number; completedAmount:number;
 status:'planned'|'completed'|'rescheduled'|'skipped'; rescheduledTo:string|null; learnerNote:string|null;
};
export type LearningAssessment = {id:string;studentId:string;teacherId:string;createdAt:string;overallScore:number|null};
export type LearningAssessmentError = {
 id:string;assessmentId:string;surahId:number|null;ayahNumber:number|null;category:string;
 repeatCount:number;correctionPlan:string|null;studentFeedback:string|null;createdAt:string;
};
export type HomeworkPrivateAttachment = {
 id:string;assignmentId:string;studentId:string;fileName:string;mimeType:string;byteSize:number;
 objectPath:string;signedUrl:string;createdAt:string;
};
export async function loadStudentLearningPlans(studentId?:string):Promise<StudentLearningPlan[]>{
 const {client,academyId}=getLearningContext();let query=client.from('student_learning_plans')
  .select('id,student_id,teacher_id,learning_path,daily_target_amount,daily_target_unit,starts_on,ends_on,is_active')
  .eq('academy_id',academyId).order('starts_on',{ascending:false}).limit(300);
 if(studentId)query=query.eq('student_id',studentId);
 const {data,error}=await query;if(error)throw new Error(error.message);
 return (data||[]).map((r:any)=>({id:r.id,studentId:r.student_id,teacherId:r.teacher_id,learningPath:r.learning_path,
  dailyTargetAmount:Number(r.daily_target_amount),dailyTargetUnit:r.daily_target_unit,startsOn:r.starts_on,endsOn:r.ends_on,isActive:r.is_active}));
}
export async function createStudentLearningPlan(input:{studentId:string;teacherId:string;learningPath:StudentLearningPlan['learningPath'];dailyTargetAmount:number;dailyTargetUnit:StudentLearningPlan['dailyTargetUnit'];startsOn:string}):Promise<string>{
 const {client,academyId}=getLearningContext();const {data:{user},error:authError}=await client.auth.getUser();
 if(authError||!user)throw new Error(localized('سجّل الدخول أولًا.','Sign in first.'));
 if(!Number.isFinite(input.dailyTargetAmount)||input.dailyTargetAmount<=0)throw new Error(localized('أدخل مقدارًا يوميًا صحيحًا.','Enter a valid daily target.'));
 const {data,error}=await client.from('student_learning_plans').insert({academy_id:academyId,student_id:input.studentId,teacher_id:input.teacherId,
  learning_path:input.learningPath,daily_target_amount:input.dailyTargetAmount,daily_target_unit:input.dailyTargetUnit,starts_on:input.startsOn,created_by:user.id})
  .select('id').single();
 if(error||!data?.id)throw new Error(error?.message||localized('تعذر إنشاء الخطة.','Could not create the plan.'));
 return data.id;
}
export async function loadLearningPlanDays(planId:string):Promise<LearningPlanDay[]>{
 const {client,academyId}=getLearningContext();const {data,error}=await client.from('learning_plan_days')
  .select('id,plan_id,plan_date,planned_amount,completed_amount,status,rescheduled_to,learner_note')
  .eq('academy_id',academyId).eq('plan_id',planId).order('plan_date',{ascending:true}).limit(100);
 if(error)throw new Error(error.message);
 return (data||[]).map((r:any)=>({id:r.id,planId:r.plan_id,planDate:r.plan_date,plannedAmount:Number(r.planned_amount),
  completedAmount:Number(r.completed_amount),status:r.status,rescheduledTo:r.rescheduled_to,learnerNote:r.learner_note}));
}
export async function saveLearningPlanDay(input:{planId:string;planDate:string;plannedAmount:number;completedAmount:number;status:LearningPlanDay['status'];rescheduledTo?:string|null;learnerNote?:string|null}):Promise<void>{
 const {client,academyId}=getLearningContext();const {data:{user},error:authError}=await client.auth.getUser();
 if(authError||!user)throw new Error(localized('سجّل الدخول أولًا.','Sign in first.'));
 if(input.completedAmount<0||input.plannedAmount<=0)throw new Error(localized('راجع مقدار المخطط والمنجز.','Check planned and completed amounts.'));
 const {error}=await client.from('learning_plan_days').upsert({academy_id:academyId,plan_id:input.planId,plan_date:input.planDate,
  planned_amount:input.plannedAmount,completed_amount:input.completedAmount,status:input.status,
  rescheduled_to:input.status==='rescheduled'?(input.rescheduledTo||null):null,learner_note:input.learnerNote||null,updated_by:user.id},
  {onConflict:'academy_id,plan_id,plan_date'});
 if(error)throw new Error(error.message);
}
export async function loadLearningAssessments(studentId?:string):Promise<LearningAssessment[]>{
 const {client,academyId}=getLearningContext();let query=client.from('recitation_assessments')
  .select('id,student_id,teacher_id,created_at,overall_score').eq('academy_id',academyId).order('created_at',{ascending:false}).limit(200);
 if(studentId)query=query.eq('student_id',studentId);
 const {data,error}=await query;if(error)throw new Error(error.message);
 return (data||[]).map((r:any)=>({id:r.id,studentId:r.student_id,teacherId:r.teacher_id,createdAt:r.created_at,overallScore:r.overall_score===null?null:Number(r.overall_score)}));
}
export async function loadLearningAssessmentErrors(studentId?:string):Promise<LearningAssessmentError[]>{
 const {client,academyId}=getLearningContext();let query=client.from('assessment_errors')
  .select('id,assessment_id,surah_id,ayah_number,error_category,repeat_count,correction_plan,student_feedback,created_at,recitation_assessments!inner(student_id)')
  .eq('academy_id',academyId).order('created_at',{ascending:false}).limit(300);
 if(studentId)query=query.eq('recitation_assessments.student_id',studentId);
 const {data,error}=await query;if(error)throw new Error(error.message);
 return (data||[]).map((r:any)=>({id:r.id,assessmentId:r.assessment_id,surahId:r.surah_id,ayahNumber:r.ayah_number,
  category:r.error_category,repeatCount:Number(r.repeat_count||1),correctionPlan:r.correction_plan,studentFeedback:r.student_feedback,createdAt:r.created_at}));
}
export async function createLearningAssessmentError(input:{assessmentId:string;surahId:number;ayahNumber:number;category:'forgetting'|'tajweed'|'articulation'|'pause'|'other';correctionPlan:string;studentFeedback:string;repeatCount:number;privateNote?:string;teacherId:string}):Promise<void>{
 const {client,academyId}=getLearningContext();const {data:{user},error:authError}=await client.auth.getUser();
 if(authError||!user)throw new Error(localized('سجّل الدخول أولًا.','Sign in first.'));
 const {data,error}=await client.from('assessment_errors').insert({academy_id:academyId,assessment_id:input.assessmentId,
  surah_id:input.surahId,ayah_number:input.ayahNumber,error_category:input.category,repeat_count:Math.max(1,Math.floor(input.repeatCount)),
  correction_plan:input.correctionPlan.trim()||null,student_feedback:input.studentFeedback.trim()||null})
  .select('id').single();
 if(error||!data?.id)throw new Error(error?.message||localized('تعذر حفظ الخطأ.','Could not save the error.'));
 if(input.privateNote?.trim()){
  const {error:noteError}=await client.from('assessment_error_private_notes').insert({academy_id:academyId,assessment_error_id:data.id,
   teacher_id:input.teacherId,author_user_id:user.id,note:input.privateNote.trim()});
  if(noteError)throw new Error(noteError.message);
 }
}
const HOMEWORK_FILE_TYPES=new Set(['audio/mpeg','audio/mp4','audio/wav','audio/webm','image/jpeg','image/png','image/webp','application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document']);
export async function loadHomeworkPrivateAttachments(assignmentId:string):Promise<HomeworkPrivateAttachment[]>{
 const {client,academyId}=getLearningContext();const {data,error}=await client.from('homework_attachments')
  .select('id,assignment_id,student_id,file_name,mime_type,byte_size,object_path,created_at')
  .eq('academy_id',academyId).eq('assignment_id',assignmentId).eq('is_active',true).order('created_at',{ascending:true});
 if(error)throw new Error(error.message);
 return await Promise.all((data||[]).map(async(r:any)=>{
  const {data:signed,error:signedError}=await client.storage.from('homework-private').createSignedUrl(r.object_path,3600);
  if(signedError||!signed?.signedUrl)throw new Error(signedError?.message||localized('تعذر فتح المرفق.','Could not open attachment.'));
  return {id:r.id,assignmentId:r.assignment_id,studentId:r.student_id,fileName:r.file_name,mimeType:r.mime_type,
   byteSize:Number(r.byte_size),objectPath:r.object_path,signedUrl:signed.signedUrl,createdAt:r.created_at};
 }));
}
export async function uploadHomeworkPrivateAttachment(input:{assignmentId:string;studentId:string;file:File}):Promise<string>{
 const {client,academyId}=getLearningContext();const {data:{user},error:authError}=await client.auth.getUser();
 if(authError||!user)throw new Error(localized('سجّل الدخول أولًا.','Sign in first.'));
 const file=input.file;if(!HOMEWORK_FILE_TYPES.has(file.type))throw new Error(localized('نوع الملف غير مسموح.','This file type is not allowed.'));
 if(file.size<1||file.size>10*1024*1024)throw new Error(localized('الحد الأقصى لحجم الملف 10 ميجابايت.','Maximum file size is 10 MB.'));
 const safeName=file.name.normalize('NFKC').replace(/[^a-zA-Z0-9._-]/g,'_').slice(-100)||'attachment';
 const path=academyId+'/'+input.studentId+'/'+input.assignmentId+'/'+crypto.randomUUID()+'-'+safeName;
 const {error:uploadError}=await client.storage.from('homework-private').upload(path,file,{upsert:false,contentType:file.type});
 if(uploadError)throw new Error(uploadError.message);
 const {error:rowError}=await client.from('homework_attachments').insert({academy_id:academyId,assignment_id:input.assignmentId,
  student_id:input.studentId,object_path:path,file_name:file.name.slice(0,180),mime_type:file.type,byte_size:file.size,uploaded_by:user.id});
 if(rowError){await client.storage.from('homework-private').remove([path]);throw new Error(rowError.message);}
 return path;
}
export async function deleteHomeworkPrivateAttachment(attachmentId:string,objectPath:string):Promise<void>{
 const {client,academyId}=getLearningContext();
 const {error:storageError}=await client.storage.from('homework-private').remove([objectPath]);
 if(storageError)throw new Error(storageError.message);
 const {error}=await client.from('homework_attachments').update({is_active:false,deleted_at:new Date().toISOString()})
  .eq('academy_id',academyId).eq('id',attachmentId);
 if(error)throw new Error(error.message);
}

export type AcademyDailyGoalDefault={amount:number|null;unit:'ayah'|'page'|'juz'|'minute'|null};
export async function loadAcademyDailyGoalDefault():Promise<AcademyDailyGoalDefault>{
 const {client,academyId}=getLearningContext();const {data,error}=await client.from('academies')
  .select('default_daily_goal_amount,default_daily_goal_unit').eq('id',academyId).single();
 if(error)throw new Error(error.message);
 return {amount:data.default_daily_goal_amount===null?null:Number(data.default_daily_goal_amount),unit:data.default_daily_goal_unit||null};
}
export async function saveAcademyDailyGoalDefault(amount:number|null,unit:AcademyDailyGoalDefault['unit']):Promise<void>{
 const {client,academyId}=getLearningContext();
 if(amount!==null&&(!Number.isInteger(amount)||amount<=0||!unit))throw new Error(localized('أدخل مقدارًا صحيحًا ووحدة.','Enter a valid amount and unit.'));
 if(amount===null&&unit!==null)throw new Error(localized('احذف المقدار والوحدة معًا.','Clear both amount and unit together.'));
 const {error}=await client.from('academies').update({default_daily_goal_amount:amount,default_daily_goal_unit:unit}).eq('id',academyId);
 if(error)throw new Error(error.message);
}

export type LearningSessionSummary={id:string;studentId:string;teacherId:string;title:string;startsAt:string;status:string};
export type MushafPositionCheckpoint={sessionId:string;teacherId:string;surahId:number;ayahNumber:number;sequence:number;isVisible:boolean;updatedAt:string};
export async function loadLearningSessions():Promise<LearningSessionSummary[]>{
 const {client,academyId}=getLearningContext();const {data,error}=await client.from('sessions')
  .select('id,student_id,teacher_id,title,starts_at,status').eq('academy_id',academyId).in('status',['planned','active'])
  .order('starts_at',{ascending:false}).limit(100);
 if(error)throw new Error(error.message);
 return (data||[]).map((r:any)=>({id:r.id,studentId:r.student_id,teacherId:r.teacher_id,title:r.title,startsAt:r.starts_at,status:r.status}));
}
export async function loadMushafPositionCheckpoint(sessionId:string):Promise<MushafPositionCheckpoint|null>{
 const {client,academyId}=getLearningContext();const {data,error}=await client.from('mushaf_position_checkpoints')
  .select('session_id,teacher_id,surah_id,ayah_number,sequence_number,is_visible,updated_at')
  .eq('academy_id',academyId).eq('session_id',sessionId).maybeSingle();
 if(error)throw new Error(error.message);if(!data)return null;
 return {sessionId:data.session_id,teacherId:data.teacher_id,surahId:Number(data.surah_id),ayahNumber:Number(data.ayah_number),
  sequence:Number(data.sequence_number),isVisible:Boolean(data.is_visible),updatedAt:data.updated_at};
}
export async function saveMushafPositionCheckpoint(input:{sessionId:string;teacherId:string;surahId:number;ayahNumber:number;sequence:number;isVisible:boolean}):Promise<void>{
 const {client,academyId}=getLearningContext();const {data:{user},error:authError}=await client.auth.getUser();
 if(authError||!user)throw new Error(localized('سجّل الدخول أولًا.','Sign in first.'));
 if(!Number.isInteger(input.surahId)||input.surahId<1||input.surahId>114||!Number.isInteger(input.ayahNumber)||input.ayahNumber<1||input.ayahNumber>300||!Number.isSafeInteger(input.sequence)||input.sequence<1)
  throw new Error(localized('موضع القراءة غير صالح.','Invalid reading position.'));
 const {error}=await client.from('mushaf_position_checkpoints').upsert({academy_id:academyId,session_id:input.sessionId,teacher_id:input.teacherId,
  surah_id:input.surahId,ayah_number:input.ayahNumber,sequence_number:input.sequence,is_visible:input.isVisible,updated_by:user.id},
  {onConflict:'academy_id,session_id'});
 if(error)throw new Error(error.message);
}


export type AcademyAuditEntry = {
 id:number; actor_id:string|null; action:string; entity_type:string; entity_id:string|null;
 before_data:Record<string,unknown>|null; after_data:Record<string,unknown>|null; reason:string|null; created_at:string;
}
export type AcademyFinanceLedgerEntry = {
 id:string; invoice_id:string|null; student_id:string|null; teacher_id:string|null;
 entry_type:'manual_receipt'|'reversal'|'teacher_accrual'|'adjustment'; amount:number;
 currency:string; reference:string; reason:string; source_entry_id:string|null; created_by:string; created_at:string;
}
export type AcademyCertificateTemplate = {
 id?:string; template_name:string; title:string; body:string; footer:string; is_default:boolean;
}
export async function loadAcademyAuditLogs():Promise<AcademyAuditEntry[]>{
 const {client,academyId}=getFinanceContext();
 const {data:{user},error:authError}=await client.auth.getUser();
 if(authError||!user)throw new Error('Sign in required');
 const {data,error}=await client.from('audit_logs').select('id,actor_id,action,entity_type,entity_id,before_data,after_data,reason,created_at').eq('academy_id',academyId).order('created_at',{ascending:false}).limit(100);
 if(error)throw new Error(error.message||'Could not load audit log');
 return (data||[]) as AcademyAuditEntry[];
}
export async function loadAcademyFinanceLedger():Promise<AcademyFinanceLedgerEntry[]>{
 const {client,academyId}=getFinanceContext();
 const {data:{user},error:authError}=await client.auth.getUser();
 if(authError||!user)throw new Error('Sign in required');
 const {data,error}=await client.from('finance_ledger_entries').select('id,invoice_id,student_id,teacher_id,entry_type,amount,currency,reference,reason,source_entry_id,created_by,created_at').eq('academy_id',academyId).order('created_at',{ascending:false}).limit(100);
 if(error)throw new Error(error.message||'Could not load finance ledger');
 return (data||[]) as AcademyFinanceLedgerEntry[];
}
export async function reverseAcademyManualInvoicePayment(input:{sourceEntryId:string;reference:string;reason:string;idempotencyKey:string}):Promise<string>{
 const {client,academyId}=getFinanceContext();const {data:{user},error:authError}=await client.auth.getUser()
 if(authError||!user)throw new Error('Sign in required')
 const {data,error}=await client.rpc('reverse_manual_invoice_payment',{
  p_academy_id:academyId,p_source_entry_id:input.sourceEntryId,p_reference:input.reference,
  p_reason:input.reason,p_idempotency_key:input.idempotencyKey
 })
 if(error)throw new Error(error.message||'Could not reverse the manual invoice payment')
 return String(data)
}
export async function recordAcademyManualFinanceEntry(input:{
 entryType:'manual_receipt'|'reversal'|'teacher_accrual'|'adjustment';amount:number;currency:string;
 reference:string;reason:string;idempotencyKey:string;invoiceId?:string;studentId?:string;teacherId?:string;sourceEntryId?:string;
}):Promise<string>{
 const {client,academyId}=getFinanceContext();
 const {data:{user},error:authError}=await client.auth.getUser();
 if(authError||!user)throw new Error('Sign in required');
 const {data,error}=await client.rpc('record_manual_finance_entry',{
  p_academy_id:academyId,p_entry_type:input.entryType,p_amount:input.amount,p_currency:input.currency,
  p_reference:input.reference,p_reason:input.reason,p_idempotency_key:input.idempotencyKey,
  p_invoice_id:input.invoiceId||null,p_student_id:input.studentId||null,p_teacher_id:input.teacherId||null,
  p_source_entry_id:input.sourceEntryId||null
 });
 if(error)throw new Error(error.message||'Could not record manual finance entry');
 return String(data);
}
export async function loadAcademyCertificateTemplate():Promise<AcademyCertificateTemplate|null>{
 const {client,academyId}=getFinanceContext();
 const {data:{user},error:authError}=await client.auth.getUser();
 if(authError||!user)throw new Error('Sign in required');
 const {data,error}=await client.from('certificate_templates').select('id,template_name,title,body,footer,is_default').eq('academy_id',academyId).eq('is_default',true).maybeSingle();
 if(error)throw new Error(error.message||'Could not load certificate template');
 return data as AcademyCertificateTemplate|null;
}
export async function saveAcademyCertificateTemplate(input:AcademyCertificateTemplate):Promise<void>{
 const {client,academyId}=getFinanceContext();
 const {data:{user},error:authError}=await client.auth.getUser();
 if(authError||!user)throw new Error('Sign in required');
 const row={academy_id:academyId,template_name:input.template_name.trim(),title:input.title.trim(),body:input.body.trim(),footer:input.footer.trim(),is_default:true,updated_by:user.id,updated_at:new Date().toISOString()};
 const {data:existing,error:readError}=await client.from('certificate_templates').select('id').eq('academy_id',academyId).eq('is_default',true).maybeSingle();
 if(readError)throw new Error(readError.message||'Could not load certificate template');
 if(existing?.id){
  const {error}=await client.from('certificate_templates').update(row).eq('academy_id',academyId).eq('id',existing.id);
  if(error)throw new Error(error.message||'Could not save certificate template');
 }else{
  const {error}=await client.from('certificate_templates').insert(row);
  if(error)throw new Error(error.message||'Could not save certificate template');
 }
}

// Learning domain services live in a focused module; this facade preserves the public API.
export * from './sync-learning'
