import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const origin = process.env.LIVE_VISUAL_BASE_URL || 'https://wirdacademy.pages.dev'
const sessionId = process.env.LIVE_DEMO_POSTPONEMENT_SESSION_ID?.trim() || ''
const credentials = {
  student: { email: process.env.LIVE_DEMO_STUDENT_EMAIL?.trim(), password: process.env.LIVE_DEMO_STUDENT_PASSWORD },
  admin: { email: process.env.LIVE_DEMO_ADMIN_EMAIL?.trim(), password: process.env.LIVE_DEMO_ADMIN_PASSWORD },
}
const missing = [
  ...(!credentials.student.email ? ['LIVE_DEMO_STUDENT_EMAIL'] : []),
  ...(!credentials.student.password ? ['LIVE_DEMO_STUDENT_PASSWORD'] : []),
  ...(!credentials.admin.email ? ['LIVE_DEMO_ADMIN_EMAIL'] : []),
  ...(!credentials.admin.password ? ['LIVE_DEMO_ADMIN_PASSWORD'] : []),
  ...(!sessionId ? ['LIVE_DEMO_POSTPONEMENT_SESSION_ID'] : []),
]
const out = path.resolve('artifacts/live-postponement-390')
fs.mkdirSync(out, { recursive: true })
const summaryPath = path.join(out, 'summary.json')
const saveSummary = value => fs.writeFileSync(summaryPath, JSON.stringify(value, null, 2))

if (missing.length) {
  saveSummary({
    status: 'BLOCKED-OWNER',
    owner: 'Abdullah Omar',
    missing,
    origin,
    viewport: 390,
    reason: 'A real role-to-role request writes to the academy database. No production/customer session is guessed or mutated; provide the designated disposable demo session and demo credentials.',
  })
  console.log('BLOCKED-OWNER — live postponement proof requires: ' + missing.join(', '))
} else {
  const browser = await chromium.launch({ headless: true })
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } })
  const page = await context.newPage()
  page.setDefaultTimeout(12000)
  page.setDefaultNavigationTimeout(20000)
  const runtimeErrors = []
  page.on('pageerror', error => runtimeErrors.push(error.message))
  let requestId = ''
  let marker = ''

  async function login(role) {
    const account = credentials[role]
    await page.goto(origin + '/login', { waitUntil: 'domcontentloaded' })
    await page.locator('.login-card input[type="email"]').fill(account.email)
    await page.locator('.login-card input[type="password"]').fill(account.password)
    const auth = page.waitForResponse(response =>
      response.url().includes('/auth/v1/token') &&
      response.request().method() === 'POST' && response.status() === 200,
      { timeout: 15000 }
    )
    await page.locator('.login-card button[type="submit"]').click()
    const response = await auth
    const payload = await response.json()
    if (!payload?.user?.id || String(payload.user.email || '').toLowerCase() !== account.email.toLowerCase()) {
      throw new Error(role + ' login did not return the expected authenticated user.')
    }
    const route = role === 'student' ? '/student' : '/admin'
    await page.waitForURL(url => url.pathname === route || url.pathname.startsWith(route + '/'))
    await page.locator('.app-topbar .top-actions').waitFor()
    return payload.user.id
  }

  async function logout() {
    await page.locator('.top-avatar-button').click()
    await page.locator('#academy-drawer .drawer-logout').click()
    await page.waitForURL('**/login', { timeout: 12000 })
  }

  try {
    await login('student')
    const sessionsResponsePromise = page.waitForResponse(response =>
      response.url().includes('/rest/v1/sessions') && response.request().method() === 'GET',
      { timeout: 15000 }
    )
    await page.goto(origin + '/student?tab=classes', { waitUntil: 'domcontentloaded' })
    const sessionsResponse = await sessionsResponsePromise
    if (!sessionsResponse.ok()) throw new Error('Student sessions read failed: HTTP ' + sessionsResponse.status())
    const sessions = await sessionsResponse.json()
    const target = Array.isArray(sessions) ? sessions.find(row => row.id === sessionId && row.status === 'planned') : null
    if (!target) throw new Error('The owner-designated postponement session is not a planned session visible to the student account.')
    if (!target.starts_at || new Date(target.starts_at).getTime() <= Date.now()) throw new Error('The owner-designated postponement session must be in the future.')

    const disclosure = page.locator('details.form-disclosure').filter({ hasText: 'طلب تأجيل حصة' }).first()
    await disclosure.locator('summary').click()
    const form = disclosure.locator('form.admin-form')
    await form.waitFor({ state: 'visible' })
    await form.locator('select').first().selectOption(sessionId)
    const proposed = new Date()
    proposed.setDate(proposed.getDate() + 365)
    const date = proposed.getFullYear() + '-' + String(proposed.getMonth() + 1).padStart(2, '0') + '-' + String(proposed.getDate()).padStart(2, '0')
    const time = '22:45'
    marker = 'LIVE-CI-POSTPONEMENT-' + Date.now()
    await form.locator('input[type="date"]').fill(date)
    await form.locator('input[type="time"]').fill(time)
    await form.locator('textarea').fill(marker + ' — request-to-admin delivery verification')
    const createResponsePromise = page.waitForResponse(response =>
      response.url().includes('/rest/v1/postponement_requests') &&
      response.request().method() === 'POST',
      { timeout: 20000 }
    )
    await form.getByRole('button', { name: /إرسال طلب التأجيل|Send postponement request/ }).click()
    const createResponse = await createResponsePromise
    if (!createResponse.ok()) throw new Error('Student request insert failed: HTTP ' + createResponse.status())
    const created = await createResponse.json()
    requestId = String(Array.isArray(created) ? created[0]?.id || '' : created?.id || '')
    if (!requestId) throw new Error('Student request insert succeeded but returned no request ID.')
    await page.getByText(marker, { exact: false }).waitFor()

    await logout()
    await login('admin')
    const queueResponsePromise = page.waitForResponse(response =>
      response.url().includes('/rest/v1/postponement_requests') &&
      response.request().method() === 'GET',
      { timeout: 20000 }
    )
    await page.goto(origin + '/admin?tab=postponements', { waitUntil: 'domcontentloaded' })
    const queueResponse = await queueResponsePromise
    if (!queueResponse.ok()) throw new Error('Admin postponement queue read failed: HTTP ' + queueResponse.status())
    const rows = await queueResponse.json()
    const persisted = Array.isArray(rows) ? rows.find(row => row.id === requestId && row.reason?.includes(marker)) : null
    if (!persisted || persisted.status !== 'pending') {
      throw new Error('Admin role could not read the student pending request from the academy database.')
    }
    const card = page.locator('.request-card').filter({ hasText: marker })
    await card.waitFor({ state: 'visible' })
    const patchPromise = page.waitForResponse(response =>
      response.url().includes('/rest/v1/postponement_requests') &&
      response.request().method() === 'PATCH',
      { timeout: 20000 }
    )
    await card.getByRole('button', { name: 'رفض', exact: true }).click()
    const patch = await patchPromise
    if (!patch.ok()) throw new Error('Admin rejection persistence failed: HTTP ' + patch.status())
    await card.getByText('مرفوض', { exact: false }).waitFor()
    const refreshedPromise = page.waitForResponse(response =>
      response.url().includes('/rest/v1/postponement_requests') &&
      response.request().method() === 'GET',
      { timeout: 20000 }
    )
    await page.reload({ waitUntil: 'domcontentloaded' })
    const refreshed = await refreshedPromise
    if (!refreshed.ok()) throw new Error('Admin verification reload failed: HTTP ' + refreshed.status())
    const after = await refreshed.json()
    const finalRow = Array.isArray(after) ? after.find(row => row.id === requestId) : null
    if (finalRow?.status !== 'rejected') throw new Error('Admin decision was not persisted after reload.')
    if (runtimeErrors.length) throw new Error('Browser runtime errors: ' + JSON.stringify(runtimeErrors))

    saveSummary({
      status: 'passed',
      origin,
      viewport: 390,
      studentRequest: { status: createResponse.status(), requestId, sessionId, proposedDate: date, proposedTime: time },
      adminQueue: { status: queueResponse.status(), visibleInDatabase: true, pendingBeforeDecision: persisted.status },
      adminDecision: { status: patch.status(), decision: finalRow.status, persistedAfterReload: true },
      scheduleMutation: 'none — request was rejected to keep the designated demo session unchanged',
      runtimeErrors,
    })
    console.log('LIVE POSTPONEMENT 390px PASS — student insert, admin queue visibility, persisted rejection verified.')
  } catch (error) {
    saveSummary({
      status: 'failed',
      owner: 'Abdullah Omar',
      requestId: requestId || null,
      marker: marker || null,
      error: String(error?.message || error),
      runtimeErrors,
      note: requestId ? 'A live request was created; inspect the admin queue and reject the LIVE-CI-POSTPONEMENT request if cleanup did not complete.' : 'No request ID was confirmed.',
    })
    console.error('LIVE POSTPONEMENT FAILED — ' + String(error?.message || error))
    process.exitCode = 1
  } finally {
    await browser.close()
  }
}
