import { createClient } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'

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
let client: ReturnType<typeof createClient> | any = null
let activeFlush: Promise<{ state: SyncState; message: string }> | null = null
let lastAuthError: string | null = null

function readConfig(): SyncConfig | null {
  const env = import.meta.env
  const url = env.VITE_SUPABASE_URL?.trim()
  const publishableKey = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
  const schema = env.VITE_SUPABASE_DB_SCHEMA?.trim()
  const academyId = env.VITE_ACADEMY_ID?.trim()
  if (!url || !publishableKey || !schema || !academyId) return null
  return { url, publishableKey, schema, academyId }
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
  const pending = readOutbox().length
  if (!readConfig()) {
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

    let pending = readOutbox()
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

export async function signInAcademy(email: string, password: string): Promise<void> {
  const config = readConfig()
  if (!config) return
  try {
    const supabase = getClient(config)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      lastAuthError = error.message
      console.warn('[Wird sync] Cloud sign-in rejected; demo data remains local.', error.message)
      return
    }
    lastAuthError = null
    await flushLocalOutbox()
  } catch (error) {
    lastAuthError = error instanceof Error ? error.message : 'تعذر الاتصال بخدمة المزامنة'
    console.error('[Wird sync] Academy sign-in failed', error)
  }
}

export async function signOutAcademy(): Promise<void> {
  const config = readConfig()
  if (!config) return
  try { await getClient(config).auth.signOut() } catch { /* local logout continues */ }
}

export function SyncIndicator() {
  const [status, setStatus] = useState(getLocalSyncStatus)
  const [busy, setBusy] = useState(false)
  const refresh = async () => {
    if (busy) return
    setBusy(true)
    try {
      const result = await flushLocalOutbox()
      setStatus({ ...getLocalSyncStatus(), state: result.state, message: result.message })
    } finally {
      setBusy(false)
    }
  }
  useEffect(() => {
    let alive = true
    const sync = async () => {
      const result = await flushLocalOutbox()
      if (alive) setStatus({ ...getLocalSyncStatus(), state: result.state, message: result.message })
    }
    void sync()
    const timer = window.setInterval(() => { void sync() }, 15000)
    const onOnline = () => { void sync() }
    const onStorage = (event: StorageEvent) => {
      if (event.key === OUTBOX_KEY && alive) setStatus(getLocalSyncStatus())
    }
    const onVisibility = () => { if (document.visibilityState === 'visible') void sync() }
    window.addEventListener('online', onOnline)
    window.addEventListener('storage', onStorage)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      alive = false
      window.clearInterval(timer)
      window.removeEventListener('online', onOnline)
      window.removeEventListener('storage', onStorage)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])
  const tone = status.state === 'synced' ? 'sync-ok' : status.state === 'error' ? 'sync-error' : 'sync-pending'
  const label = status.state === 'synced' ? 'تم الإرسال' : status.state === 'not_configured' ? (status.pending ? `محفوظ محليًا · ${status.pending}` : 'محلي فقط') : status.state === 'error' ? 'فشل الإرسال' : status.pending ? `بانتظار الإرسال · ${status.pending}` : 'بانتظار الدخول'
  return <button type="button" className={`sync-indicator ${tone}`} title={status.message} aria-label={status.message} aria-live="polite" onClick={()=>void refresh()} disabled={busy}>
    <span className={`sync-dot ${busy?'sync-dot-busy':''}`} />
    {busy ? 'جارٍ التحقق…' : label}
  </button>
}
