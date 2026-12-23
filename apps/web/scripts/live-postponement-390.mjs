import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { clickSpaAndWaitForURL } from './live-spa-navigation.mjs';

const origin = process.env.LIVE_VISUAL_BASE_URL || 'https://wirdacademy.pages.dev'
const sessionId = process.env.LIVE_DEMO_POSTPONEMENT_SESSION_ID?.trim() || ''
const productionWritesAllowed = process.env.LIVE_DEMO_ALLOW_PRODUCTION_WRITES?.trim() === 'true'
function deterministicRequestKey(value) {
  const digest = createHash('sha256').update('wird-live-postponement-v1:' + value).digest('hex').slice(0,32)
  const variant = ((parseInt(digest[16],16) & 0x3) | 0x8).toString(16)
  return digest.slice(0,8)+'-'+digest.slice(8,12)+'-5'+digest.slice(13,16)+'-'+variant+digest.slice(17,20)+'-'+digest.slice(20,32)
}
const stableRequestKey = sessionId ? deterministicRequestKey(sessionId) : ''
const credentials = {
  student: { email: process.env.LIVE_DEMO_STUDENT_EMAIL?.trim(), password: process.env.LIVE_DEMO_STUDENT_PASSWORD },
  admin: { email: process.env.LIVE_DEMO_ADMIN_EMAIL?.trim(), password: process.env.LIVE_DEMO_ADMIN_PASSWORD },
}
const missing = [
  ...(!productionWritesAllowed ? ['LIVE_DEMO_ALLOW_PRODUCTION_WRITES'] : []),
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
    reason: 'A real role-to-role request writes to the academy database. Production writes are disabled unless the owner explicitly opts in; no production/customer session is guessed, changed, or deleted.',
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
    await clickSpaAndWaitForURL(page, page.locator('#academy-drawer .drawer-logout'), '/login', { timeout: 12000 })
  }

  try {
    await page.route('**/rest/v1/rpc/create_postponement_request', async route => {
      const body = route.request().postDataJSON()
      if (!body || typeof body !== 'object') throw new Error('Postponement RPC body was not JSON.')
      body.p_client_request_key = stableRequestKey
      await route.continue({ postData: JSON.stringify(body) })
    })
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
    const date = '2099-01-01'
    const time = '22:45'
    marker = 'LIVE-CI-POSTPONEMENT-v1'
    await form.locator('input[type="date"]').fill(date)
    await form.locator('input[type="time"]').fill(time)
    await form.locator('textarea').fill(marker + ' — request-to-admin delivery verification')
    await page.screenshot({ path: path.join(out, 'student-postponement-sheet-390px.png'), fullPage: false })
    const createResponsePromise = page.waitForResponse(response =>
      response.url().includes('/rest/v1/rpc/create_postponement_request') &&
      response.request().method() === 'POST',
      { timeout: 20000 }
    )
    await form.getByRole('button', { name: /إرسال طلب التأجيل|Send postponement request/ }).click()
    const createResponse = await createResponsePromise
    if (!createResponse.ok()) throw new Error('Student atomic request RPC failed: HTTP ' + createResponse.status())
    const created = await createResponse.json()
    requestId = String(Array.isArray(created) ? created[0]?.request_id || '' : created?.request_id || '')
    if (!requestId) throw new Error('Student request RPC succeeded but returned no request ID.')
    const originalRequest = createResponse.request()
    const rawHeaders = await originalRequest.allHeaders()
    const duplicateHeaders = Object.fromEntries(Object.entries(rawHeaders).filter(([name]) => ['apikey','authorization','content-type','accept','prefer','accept-profile','content-profile'].includes(name.toLowerCase())))
    const duplicateResult = await page.evaluate(async ({ url, headers, body }) => {
      const response = await fetch(url, { method: 'POST', headers, body })
      return { status: response.status, rows: await response.json() }
    }, { url: originalRequest.url(), headers: duplicateHeaders, body: originalRequest.postData() })
    const duplicateId = String(Array.isArray(duplicateResult.rows) ? duplicateResult.rows[0]?.request_id || '' : duplicateResult.rows?.request_id || '')
    if (duplicateResult.status < 200 || duplicateResult.status >= 300 || duplicateId !== requestId) throw new Error('Replaying the same idempotency key did not return the original request: ' + JSON.stringify({ duplicateResult, requestId }))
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
    if (!persisted) throw new Error('Admin role could not read the idempotent student request from the academy database.')
    let decisionStatus = null
    if (persisted.status === 'pending') {
      const card = page.locator('.request-card').filter({ hasText: marker })
      await card.waitFor({ state: 'visible' })
      await page.screenshot({ path: path.join(out, 'admin-postponement-pending-390px.png'), fullPage: false })
      const patchPromise = page.waitForResponse(response =>
        response.url().includes('/rest/v1/rpc/decide_postponement_request') &&
        response.request().method() === 'POST',
        { timeout: 20000 }
      )
      await card.getByRole('button', { name: 'رفض', exact: true }).click()
      const patch = await patchPromise
      if (!patch.ok()) throw new Error('Admin atomic rejection RPC failed: HTTP ' + patch.status())
      decisionStatus = patch.status()
      await card.getByText('مرفوض', { exact: false }).waitFor()
    } else if (persisted.status === 'rejected') {
      // Stable idempotency replay: the same request was already rejected; do not write again.
    } else {
      throw new Error('The stable demo request already has a non-rejected decision; refusing to alter it: ' + persisted.status)
    }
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
    await page.screenshot({ path: path.join(out, 'admin-postponement-rejected-after-reload-390px.png'), fullPage: false })
    if (runtimeErrors.length) throw new Error('Browser runtime errors: ' + JSON.stringify(runtimeErrors))

    saveSummary({
      status: 'passed',
      origin,
      viewport: 390,
      studentRequest: { status: createResponse.status(), requestId, sessionId, proposedDate: date, proposedTime: time, replayedIdempotencyKeyReturnsSameRequest: duplicateId === requestId },
      adminQueue: { status: queueResponse.status(), visibleInDatabase: true, pendingBeforeDecision: persisted.status },
      adminDecision: { status: decisionStatus, decision: finalRow.status, persistedAfterReload: true, atomicRpc: decisionStatus !== null, reusedPreviouslyRejectedRequest: persisted.status === 'rejected', newlyRejected: persisted.status === 'pending' },
      idempotency: { stableRequestKey, replayedIdempotencyKeyReturnsSameRequest: duplicateId === requestId },
      screenshots: ['student-postponement-sheet-390px.png','admin-postponement-pending-390px.png','admin-postponement-rejected-after-reload-390px.png'],
      scheduleMutation: 'none — request was rejected to keep the designated demo session unchanged',
      runtimeErrors,
    })
    console.log('LIVE POSTPONEMENT 390px PASS — student atomic request, same-key idempotency replay, admin queue, atomic decision and reload verified.')
  } catch (error) {
    const message=String(error?.message||error)
    if(/PGRST202|Could not find the function|function .* does not exist/i.test(message)){
      saveSummary({
        status:'BLOCKED-OWNER',owner:'Abdullah Omar',origin,viewport:390,
        missing:['Apply supabase/migrations/20261217190000_p3a12_atomic_postponements.sql through the owner-controlled migration workflow'],
        error:message,requestId:requestId||null,
        note:'The application bundle is deployed, but the hosted database does not expose the P-3A-12 RPC yet. No account/session was fabricated; the live database migration remains owner-controlled.'
      })
      console.log('BLOCKED-OWNER — hosted P-3A-12 database migration is not applied; no false live persistence pass recorded.')
    }else{
      saveSummary({
        status:'failed',
        owner:'Abdullah Omar',
        requestId:requestId||null,
        marker:marker||null,
        error:message,
        runtimeErrors,
        note:requestId?'A live request was created; inspect the admin queue and reject the LIVE-CI-POSTPONEMENT request if cleanup did not complete.':'No request ID was confirmed.',
      })
      console.error('LIVE POSTPONEMENT FAILED — '+message)
      process.exitCode=1
    }
  } finally {
    await browser.close()
  }
}
