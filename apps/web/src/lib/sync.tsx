import { createClient } from '@supabase/supabase-js'
import { useEffect } from 'react'
import { createOperation } from './operations.js'
import type { AcademyOperation, AcademyOperationType } from './operations.js'

type SyncState = 'not_configured' | 'waiting_for_auth' | 'pending' | 'synced' | 'error'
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
}

const OUTBOX_KEY = 'ward-sync-outbox-v1'
const TYPED_OUTBOX_KEY = 'ward-typed-outbox-v1'
type PendingTypedOperation = { operation: AcademyOperation; authUserId: string; accepted: boolean; attempts: number; nextAttemptAt?: string; lastError?: string }
let client: ReturnType<typeof createClient> | any = null
let activeFlush: Promise<{ state: SyncState; message: string }> | null = null
let activeTypedFlush: Promise<{ state: SyncState; message: string }> | null = null
let lastAuthError: string | null = null
let activeAuthUserId: string | null = null

function readConfig(): SyncConfig | null {
  const env = import.meta.env
  const url = env.VITE_SUPABASE_URL?.trim()
  const publishableKey = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
  const schema = env.VITE_SUPABASE_DB_SCHEMA?.trim()
  const academyId = env.VITE_ACADEMY_ID?.trim()
  if (!url || !publishableKey || !schema || !academyId) return null
  return { url, publishableKey, schema, academyId }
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

async function resolveAcademyIdentity(supabase: any, authUser: { id: string; email?: string | null }, config: SyncConfig): Promise<AcademyAuthIdentity> {
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id,full_name')
    .eq('id', authUser.id)
    .maybeSingle()
  if (profileError || !profile?.full_name) throw new Error('تعذر تحميل ملف الحساب الأكاديمي.')

  const { data: membership, error: membershipError } = await supabase
    .from('academy_memberships')
    .select('id,role,is_active')
    .eq('academy_id', config.academyId)
    .eq('user_id', authUser.id)
    .eq('is_active', true)
    .maybeSingle()
  if (membershipError || !membership?.id || !membership.is_active) throw new Error('هذا الحساب غير مرتبط بعضوية نشطة في الأكاديمية.')

  const role = membership.role === 'owner' || membership.role === 'admin' ? 'admin' : membership.role
  if (role !== 'student' && role !== 'teacher' && role !== 'admin') {
    throw new Error('نوع الحساب غير مدعوم في واجهة الأكاديمية الحالية.')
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
    if (personError || !person?.id) throw new Error('ملف الدور الأكاديمي غير مكتمل؛ تواصل مع إدارة الأكاديمية.')
    personId = person.id
  }

  return {
    id: personId,
    authUserId: authUser.id,
    name: profile.full_name,
    role,
    email: authUser.email || '',
    title: role === 'admin' ? 'إدارة الأكاديمية' : role === 'teacher' ? 'معلّم القرآن الكريم' : 'طالب',
  }
}

function getClient(config: SyncConfig): any {
  if (!client) {
    client = createClient(config.url, config.publishableKey, {
      db: { schema: config.schema },
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  }
  return client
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
    if (!config) return { state: 'not_configured' as const, message: 'المزامنة السحابية غير مهيأة.' }
    const supabase = getClient(config)
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError) return { state: 'error' as const, message: authError.message }
    if (!user) return { state: 'waiting_for_auth' as const, message: 'سجّل الدخول بحساب أكاديمي حقيقي لإرسال العمليات.' }

    let items = readTypedOutbox()
    const owned = items.filter(item => item.authUserId === user.id)
    for (const item of owned) {
      if (item.nextAttemptAt && Date.parse(item.nextAttemptAt) > Date.now()) continue
      const operation = item.operation
      const lookup = () => supabase.from('offline_operations')
        .select('status,last_error_message,error_message')
        .eq('academy_id', config.academyId)
        .eq('client_operation_id', operation.id)
        .maybeSingle()
      let { data: existing, error: lookupError } = await lookup()
      if (lookupError) return { state: 'error' as const, message: lookupError.message }

      if (!existing) {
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
          return { state: 'error' as const, message: 'تعذر إرسال عملية المزامنة؛ ستتم إعادة المحاولة تلقائيًا.' }
        }
        const lookupAfterInsert = await lookup()
        existing = lookupAfterInsert.data
        lookupError = lookupAfterInsert.error
        if (lookupError) return { state: 'error' as const, message: lookupError.message }
      }

      if (existing?.status === 'applied' || existing?.status === 'synced') {
        items = items.filter(current => current.operation.id !== operation.id)
      } else if (existing?.status === 'conflict' || existing?.status === 'failed') {
        item.accepted = true
        item.lastError = existing.last_error_message || existing.error_message || 'تعذر تطبيق العملية؛ تحتاج مراجعة.'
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
      return { state: 'error' as const, message: 'توجد عملية لم تُطبق؛ راجع سبب التعارض قبل إعادة المحاولة.' }
    }
    return remaining.length
      ? { state: 'pending' as const, message: 'تم استلام العمليات في الطابور؛ في انتظار تأكيد تطبيقها على سجلات الأكاديمية.' }
      : { state: 'synced' as const, message: 'أكدت المعالجة الخلفية تطبيق العمليات على سجلات الأكاديمية.' }
  })().finally(() => { activeTypedFlush = null })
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
    return { state: 'not_configured', pending, message: 'المزامنة السحابية غير مهيأة؛ البيانات محفوظة على هذا الجهاز.' }
  }
  if (pending && lastAuthError) return { state: 'error', pending, message: `فشل تسجيل الدخول السحابي: ${lastAuthError}` }
  return pending
    ? { state: 'pending', pending, message: `في انتظار المزامنة: ${pending} عنصر` }
    : { state: 'waiting_for_auth', pending: 0, message: 'جاهز للمزامنة بعد تسجيل الدخول بحساب أكاديمي حقيقي.' }
}

/**
 * Uploads idempotent snapshots to the protected offline_operations inbox.
 * A server-side worker must validate and apply these operations to domain tables;
 * this browser client never receives or uses a service-role key.
 */
export function flushLocalOutbox(): Promise<{ state: SyncState; message: string }> {
  if (activeFlush) return activeFlush
  activeFlush = (async () => {
    const config = readConfig()
    if (!config) {
      return { state: 'not_configured' as const, message: 'أضف إعدادات Supabase المطلوبة لتفعيل المزامنة.' }
    }

    const supabase = getClient(config)
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError) { lastAuthError = authError.message; return { state: 'error' as const, message: authError.message } }
    if (!user) return lastAuthError
      ? { state: 'error' as const, message: `فشل تسجيل الدخول السحابي: ${lastAuthError}` }
      : { state: 'waiting_for_auth' as const, message: 'سجّل الدخول بحساب أكاديمي حقيقي لبدء المزامنة.' }
    lastAuthError = null

    const userScope = `-auth-${user.id}`
    let pending = readOutbox().filter(item => item.storageKey.includes(userScope))
    if (!pending.length) return { state: 'synced' as const, message: 'تم إرسال التغييرات المحلية إلى صندوق المزامنة؛ تطبيقها على سجلات الأكاديمية يعتمد على المعالجة الخلفية.' }

    for (const item of pending) {
      const { error } = await supabase.from('offline_operations').upsert({
        academy_id: config.academyId,
        client_operation_id: item.id,
        operation_type: 'ui_state_snapshot',
        payload: {
          storage_key: item.storageKey,
          snapshot: item.payload,
          captured_at: item.createdAt,
        },
        status: 'queued',
        created_by: user.id,
      }, { onConflict: 'academy_id,client_operation_id' })

      if (error) return { state: 'error' as const, message: error.message }
      pending = pending.filter(current => current.id !== item.id)
      writeOutbox(pending)
    }
    return { state: 'synced' as const, message: 'تم إرسال التغييرات إلى صندوق المزامنة؛ لم يتم تأكيد تطبيقها على جداول الأكاديمية.' }
  })().finally(() => { activeFlush = null })
  return activeFlush
}

export async function signInAcademy(email: string, password: string): Promise<AcademyAuthIdentity> {
  const config = readConfig()
  if (!config) throw new Error('تسجيل الدخول الأكاديمي الحقيقي غير مهيأ على هذه البيئة.')
  const supabase = getClient(config)
  const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
  if (error || !data.user) throw new Error('البريد الإلكتروني أو كلمة المرور غير صحيحة.')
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
  if (!config) throw new Error('إنشاء الحسابات الحقيقية يحتاج إعدادات Supabase.')
  const { data, error } = await getClient(config).functions.invoke('admin-create-member', { body: input })
  if (error) throw new Error(error.message || 'تعذر إرسال دعوة الحساب.')
  if (!data?.personId || !data?.authUserId || !data?.invitationSent) {
    throw new Error('استجابة إنشاء الحساب غير مكتملة؛ راجع سجل الوظيفة قبل إعادة المحاولة.')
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
