import { waitForSupabaseAuthSuccess } from './live-auth-retry.mjs';
import { chromium } from 'playwright'
import fs from 'node:fs/promises'
import path from 'node:path'

const origin = (process.env.VISUAL_BASE_URL || process.env.LIVE_VISUAL_BASE_URL || 'https://wirdacademy.pages.dev').replace(/\/$/, '')
const output = path.resolve('artifacts/live-mushaf-390')
await fs.mkdir(output, { recursive: true })
// A dedicated disposable session is required: never mutate an arbitrary real lesson during a sync proof.
const required = ['LIVE_DEMO_STUDENT_EMAIL', 'LIVE_DEMO_STUDENT_PASSWORD', 'LIVE_DEMO_TEACHER_EMAIL', 'LIVE_DEMO_TEACHER_PASSWORD', 'LIVE_DEMO_MUSHAF_SESSION_ID']
const missing = required.filter(key => !process.env[key]?.trim())
if (missing.length) {
  await fs.writeFile(path.join(output, 'summary.json'), JSON.stringify({
    status: 'blocked_missing_owner_managed_credentials',
    origin,
    viewport: 390,
    required,
    missing,
    persistedAfterReload: false,
    note: 'BLOCKED-OWNER: authenticated two-account same-word reload proof was not run because owner-managed LIVE_DEMO_* values are missing. This is not a failed restore or a passed live proof.'
  }, null, 2))
  console.log('OWNER BLOCKER — authenticated Quran.ws same-word reload proof not run; missing:', missing.join(', '))
  process.exit(1)
}
const browser = await chromium.launch({ headless: true })
const contexts = { student: await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 }), teacher: await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 }) }
const pages = { student: await contexts.student.newPage(), teacher: await contexts.teacher.newPage() }
const errors = { student: [], teacher: [] }
const identities = { student: null, teacher: null }
const networkEvents = { student: [], teacher: [] }
function requestAuthSubject(request) {
  const authorization = request.headers().authorization || ''
  const token = authorization.replace(/^Bearer\s+/i, '')
  const payload = token.split('.')[1]
  if (!payload) return null
  try { return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')).sub || null } catch { return null }
}
function safeRequestPath(request) {
  try { return new URL(request.url()).pathname } catch { return '' }
}
for (const role of ['student', 'teacher']) {
  pages[role].on('pageerror', error => errors[role].push(error.message))
  pages[role].on('request', request => {
    if (safeRequestPath(request) === '/rest/v1/sessions') {
      networkEvents[role].push({ event: 'request', method: request.method(), path: '/rest/v1/sessions', subject: requestAuthSubject(request) })
    }
  })
  pages[role].on('response', response => {
    if (safeRequestPath(response.request()) === '/rest/v1/sessions') {
      networkEvents[role].push({ event: 'response', method: response.request().method(), path: '/rest/v1/sessions', status: response.status(), subject: requestAuthSubject(response.request()) })
    }
  })
  pages[role].on('requestfailed', request => {
    if (safeRequestPath(request) === '/rest/v1/sessions') {
      networkEvents[role].push({ event: 'requestfailed', method: request.method(), path: '/rest/v1/sessions', subject: requestAuthSubject(request), failure: request.failure()?.errorText || 'unknown' })
    }
  })
}

async function summary(value) { await fs.writeFile(path.join(output, 'summary.json'), JSON.stringify(value, null, 2)) }
async function route(page, target) {
  await page.evaluate(path => { history.pushState({}, '', path); dispatchEvent(new PopStateEvent('popstate', { state: null })) }, target)
}
async function login(role) {
  const page = pages[role]
  const email = process.env[`LIVE_DEMO_${role.toUpperCase()}_EMAIL`]?.trim()
  const password = process.env[`LIVE_DEMO_${role.toUpperCase()}_PASSWORD`]
  await page.goto(origin + '/login', { waitUntil: 'domcontentloaded' })
  // React may hydrate after DOMContentLoaded; wait until the real form is interactive.
  await page.locator('#root > *').first().waitFor({ state: 'visible', timeout: 15000 })
  await page.locator('.login-card').waitFor({ state: 'visible', timeout: 15000 })
  const emailInput = page.locator('.login-card input[type="email"]')
  const passwordInput = page.locator('.login-card input[type="password"]')
  const submitButton = page.locator('.login-card button[type="submit"]')
  await emailInput.waitFor({ state: 'visible' })
  await passwordInput.waitFor({ state: 'visible' })
  await submitButton.waitFor({ state: 'visible' })
  await emailInput.fill(email)
  await passwordInput.fill(password)
  const personPromise = page.waitForResponse(response =>
    response.url().includes('/rest/v1/rpc/academy_visible_people') && response.request().method() === 'POST',
    { timeout: 45000 }
  ).catch(() => null)
  // Arm the sessions waiter before submitting the login form. The app's first authenticated
  // workspace bootstrap performs both RLS-scoped reads; waiting until after login and
  // dispatching a second refresh races the app's refresh throttle and can time out.
  const sessionsPromise = page.waitForResponse(response =>
    safeRequestPath(response.request()) === '/rest/v1/sessions' &&
    response.request().method() === 'GET',
    { timeout: 60000 }
  )
  const authResponse = await waitForSupabaseAuthSuccess(page,()=>page.locator('.login-card').evaluate(form=>form.requestSubmit()),{role,timeoutMs:30000,maxAttempts:5})
  if (authResponse.status() !== 200) throw new Error(`${role} Supabase Auth returned HTTP ${authResponse.status()}; credentials are not logged.`)
  const auth = await authResponse.json()
  if (!auth?.user?.id || String(auth.user.email || '').toLowerCase() !== email.toLowerCase()) throw new Error(`${role} login did not return the expected authenticated user`)
  await page.waitForURL(url => url.pathname === `/${role}` || url.pathname.startsWith(`/${role}/`), { timeout: 60000 })
  await page.locator('.app-topbar .top-actions').waitFor({ state: 'attached', timeout: 20000 })
  await page.waitForFunction(() => { const loader = document.querySelector('.academy-loader'); return !loader || getComputedStyle(loader).visibility === 'hidden' || getComputedStyle(loader).opacity === '0' }, null, { timeout: 25000 })
  // Consume the sessions response from the first auth-triggered workspace bootstrap.
  const [personResponse, sessionsResponse] = await Promise.all([personPromise, sessionsPromise])
  if (requestAuthSubject(sessionsResponse.request()) !== auth.user.id) {
    throw new Error(`${role} initial sessions bootstrap was not scoped to the authenticated Supabase subject; safe network evidence: ${JSON.stringify(networkEvents[role].slice(-12))}`)
  }
  if (!personResponse?.ok()) throw new Error(`${role} authenticated academy directory lookup failed; refusing to infer a person from list order.`)
  if (!sessionsResponse.ok()) throw new Error(`${role} authenticated sessions read returned HTTP ${sessionsResponse.status()}.`)
  const directory = await personResponse.json()
  const person = Array.isArray(directory) ? directory.find(row => row?.user_id === auth.user.id && row?.role === role) : null
  if (!person?.person_id) throw new Error(`${role} authenticated account is not mapped to an active academy person.`)
  const sessions = await sessionsResponse.json()
  if (!Array.isArray(sessions)) throw new Error(`${role} authenticated sessions response was not a row array.`)
  return { userId: auth.user.id, personId: person.person_id, sessions }
}
async function getSessions(role) {
  const identity = identities[role]
  if (!identity?.userId || !Array.isArray(identity.sessions)) {
    throw new Error(`${role} has no captured authenticated sessions snapshot; network evidence: ${JSON.stringify(networkEvents[role].slice(-12))}`)
  }
  return identity.sessions
}
async function canvasVisible(sheet) {
  await sheet.locator('canvas').waitFor({ state: 'visible', timeout: 15000 })
  if (!(await sheet.evaluate(element => element.open))) throw new Error('Mushaf Bottom Sheet did not open through its keyboard-accessible summary')
}
async function openReader(role, sessionId) {
  const page = pages[role]
  const identity = identities[role]
  if (!identity?.userId) throw new Error(`${role} has no authenticated identity for the lesson bootstrap.`)
  // Login's first workspace bootstrap can finish before a class created by the preceding
  // live-class proof is committed to the app's in-memory workspace. Explicitly refresh
  // after login and wait for the exact RLS-scoped session row before opening the route.
  const sessionsPromise = page.waitForResponse(response =>
    safeRequestPath(response.request()) === '/rest/v1/sessions' &&
    response.request().method() === 'GET' &&
    requestAuthSubject(response.request()) === identity.userId,
    { timeout: 60000 }
  )
  await page.evaluate(() => window.dispatchEvent(new Event('ward-workspace-refresh')))
  await page.locator('.workspace-state').waitFor({ state: 'visible', timeout: 15000 })
  const sessionsResponse = await sessionsPromise
  if (!sessionsResponse.ok()) throw new Error(`${role} authenticated sessions refresh returned HTTP ${sessionsResponse.status()}.`)
  const refreshedSessions = await sessionsResponse.json()
  if (!Array.isArray(refreshedSessions) || !refreshedSessions.some(row => row.id === sessionId)) {
    throw new Error(`${role} authenticated sessions refresh did not include the exact class ${sessionId}; rows=${Array.isArray(refreshedSessions) ? refreshedSessions.length : 'invalid'}`)
  }
  await page.locator('.workspace-state').waitFor({ state: 'hidden', timeout: 60000 })
  await route(page, `/${role}/session/${sessionId}`)
  await page.locator('.lesson-detail-hero').waitFor({ state: 'visible', timeout: 25000 }).catch(async error => {
    const diagnostic = await page.evaluate(() => ({
      url: location.pathname + location.search,
      workspaceState: document.querySelector('.workspace-state')?.innerText || '',
      hero: document.querySelector('.lesson-detail-hero')?.innerText || '',
      body: (document.body.innerText || '').slice(0, 1200)
    }))
    throw new Error(`${role} lesson route did not render after authenticated session refresh: ${JSON.stringify(diagnostic)}; ${error.message}`)
  })
  const sheet = page.locator('.live-mushaf-sheet')
  await sheet.waitFor({ state: 'attached', timeout: 10000 })
  const readerSummary = sheet.locator(':scope > summary')
  if (!(await sheet.evaluate(element => element.open))) await readerSummary.press('Enter')
  await canvasVisible(sheet)
  const canvas = sheet.locator('canvas')
  await canvas.waitFor({ state: 'visible', timeout: 15000 })
  await page.locator('.live-mushaf-connection.is-connected').waitFor({ state: 'visible', timeout: 20000 })
  await page.waitForFunction(() => {
    const element = document.querySelector('.live-mushaf-sheet canvas')
    if (!element || element.width < 100 || element.height < 100) return false
    try {
      const points = JSON.parse(element.dataset.wordHitpoints || '[]')
      const data = element.getContext('2d')?.getImageData(0, 0, element.width, element.height).data
      if (!data || points.length < 2) return false
      let ink = 0
      for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 0 && (data[i] < 245 || data[i + 1] < 245 || data[i + 2] < 245)) ink++
      return ink > 1000
    } catch { return false }
  }, null, { timeout: 20000 })
  const geometry = await sheet.evaluate(element => {
    const nav = document.querySelector('.mobile-bottom-nav')
    return { sheetZ: Number(getComputedStyle(element).zIndex), navZ: nav ? Number(getComputedStyle(nav).zIndex) : null, navVisible: !!nav && getComputedStyle(nav).display !== 'none' }
  })
  if (geometry.navVisible && !(geometry.sheetZ < geometry.navZ)) throw new Error(`${role} Mushaf sheet is not behind the mobile bottom bar: ${JSON.stringify(geometry)}`)
  return { sheet, canvas, geometry }
}
async function canvasState(canvas) {
  return canvas.evaluate(element => {
    const context = element.getContext('2d')
    if (!context) return null
    const pixels = context.getImageData(0, 0, element.width, element.height).data
    let inkPixels = 0
    for (let i = 0; i < pixels.length; i += 4) if (pixels[i + 3] > 0 && (pixels[i] < 245 || pixels[i + 1] < 245 || pixels[i + 2] < 245)) inkPixels++
    return { pageNumber: Number(element.dataset.pageNumber), selectedWordId: element.dataset.selectedWordId || '', wordHitpoints: JSON.parse(element.dataset.wordHitpoints || '[]').length, inkPixels, width: element.width, height: element.height }
  })
}
async function readCheckpointAfterReopen(role, sessionId, expectedWordId) {
  const page = pages[role]
  const responsePromise = page.waitForResponse(response =>
    response.url().includes('/rest/v1/mushaf_position_checkpoints') && response.request().method() === 'GET',
    { timeout: 30000 }
  )
  const reader = await openReader(role, sessionId)
  const response = await responsePromise
  if (!response.ok()) throw new Error(`${role} authoritative Mushaf checkpoint readback returned HTTP ${response.status()}`)
  const rows = await response.json()
  const row = Array.isArray(rows) ? rows.find(item => item.session_id === sessionId) : null
  if (!row || row.word_id !== expectedWordId || Number(row.sequence_number) < 1 ||
      Number(row.page_number) !== (await canvasState(reader.canvas)).pageNumber) {
    throw new Error(`${role} reopened lesson did not restore the expected server checkpoint: ${JSON.stringify({
      expectedWordId, checkpointFound: Boolean(row),
      savedWordId: row?.word_id || null, sequence: row?.sequence_number ?? null,
      pageNumber: row?.page_number ?? null
    })}`)
  }
  return { reader, checkpoint: { wordId: row.word_id, sequence: Number(row.sequence_number), pageNumber: Number(row.page_number), updatedAt: row.updated_at } }
}

async function capture(role, canvas, name) {
  const page = pages[role]
  const state = await canvasState(canvas)
  const metrics = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth, body: document.body.scrollWidth }))
  if (!state || state.pageNumber < 1 || state.pageNumber > 604 || state.wordHitpoints < 1 || state.inkPixels < 1000) throw new Error(`${role} actual Hafs page content is missing: ${JSON.stringify(state)}`)
  if (metrics.viewport !== 390 || metrics.document > 390 || metrics.body > 390) throw new Error(`${role} Mushaf overflows 390px: ${JSON.stringify(metrics)}`)
  await page.screenshot({ path: path.join(output, name), fullPage: true })
  return { ...state, ...metrics, screenshot: name }
}

try {
  if (missing.length) {
    await pages.student.goto(origin + '/login', { waitUntil: 'domcontentloaded' })
    await pages.student.screenshot({ path: path.join(output, 'live-mushaf-missing-owner-secrets-390.png'), fullPage: true })
    await summary({
      status: 'blocked_missing_owner_managed_credentials',
      origin,
      viewport: 390,
      missing,
      required,
      persistedAfterReload: false,
      evidence: 'not_available_without_owner_managed_credentials',
      note: 'CI authenticated student/teacher proof was not available because owner-managed GitHub Actions secrets are absent. No demo/localStorage login or account mutation was attempted.'
    })
    console.log('BLOCKED — authenticated Quran.ws CI proof unavailable: missing owner-managed secrets ' + missing.join(', '))
    await Promise.all(Object.values(contexts).map(context => context.close()))
    await browser.close()
    process.exit(0)
  }
  const [studentIdentity, teacherIdentity] = await Promise.all([login('student'), login('teacher')])
  identities.student = studentIdentity
  identities.teacher = teacherIdentity
  const studentUserId = studentIdentity.userId
  const teacherUserId = teacherIdentity.userId
  const [studentSessions, teacherSessions] = await Promise.all([getSessions('student'), getSessions('teacher')])
  const requestedSessionId = process.env.LIVE_DEMO_MUSHAF_SESSION_ID?.trim()
  const shared = studentSessions.filter(studentSession => teacherSessions.some(teacherSession => teacherSession.id === studentSession.id))
  const session = requestedSessionId
    ? shared.find(row => row.id === requestedSessionId && ['planned', 'active'].includes(row.status) &&
      row.teacher_id === teacherIdentity.personId && row.student_id === studentIdentity.personId)
    : null
  if (!session) throw new Error(`No shared planned/active session matched the exact authenticated teacher/student directory identities${requestedSessionId ? ' for LIVE_DEMO_MUSHAF_SESSION_ID' : ''}; no session was created or modified.`)
  if (!session.teacher_id || !session.student_id) throw new Error('Shared active session is missing its assigned teacher/student IDs')

  let student = await openReader('student', session.id)
  let teacher = await openReader('teacher', session.id)
  const before = await canvasState(teacher.canvas)
  const hitpoints = await teacher.canvas.evaluate(element => JSON.parse(element.dataset.wordHitpoints || '[]'))
  const targetIndex = hitpoints.findIndex(point => point.id !== before.selectedWordId)
  const target = targetIndex >= 0 ? hitpoints[targetIndex] : null
  if (!target) throw new Error('No different Quran word is available for a repeatable teacher sync proof: ' + JSON.stringify({ before, hitpoints }))
  const stage = pages.teacher.locator('.live-mushaf-canvas-stage')
  await stage.scrollIntoViewIfNeeded()
  await stage.focus()
  await stage.press('Home')
  for (let index = 0; index < targetIndex; index++) await stage.press('ArrowLeft')
  await pages.teacher.waitForFunction(expected => document.querySelector('.live-mushaf-sheet canvas')?.dataset.selectedWordId === expected, target.id, { timeout: 12000 })
  await stage.press('Enter')
  await pages.student.waitForFunction(expected => document.querySelector('.live-mushaf-sheet canvas')?.dataset.selectedWordId === expected, target.id, { timeout: 30000 }).catch(async error => {
    const state = await canvasState(student.canvas).catch(() => null)
    const teacherState = await canvasState(teacher.canvas).catch(() => null)
    const status = await pages.teacher.locator('.live-mushaf-connection').textContent().catch(() => '')
    const hint = await pages.teacher.locator('.live-mushaf-sheet .form-hint').textContent().catch(() => '')
    throw new Error(`Student did not receive teacher's keyboard-selected Quran word: ${JSON.stringify({ target, teacher: teacherState, student: state, status, hint, error: error.message })}`)
  })

  // Disconnect only the student browser context while the teacher advances the persisted checkpoint.
  await contexts.student.setOffline(true)
  const offlineHitpoints = await teacher.canvas.evaluate(element => JSON.parse(element.dataset.wordHitpoints || '[]'))
  const offlineTargetIndex = offlineHitpoints.findIndex(point => point.id !== target.id)
  const offlineTarget = offlineTargetIndex >= 0 ? offlineHitpoints[offlineTargetIndex] : null
  if (!offlineTarget) throw new Error('No second Quran word is available for offline reconnect proof')
  await stage.press('Home')
  for (let index = 0; index < offlineTargetIndex; index++) await stage.press('ArrowLeft')
  await pages.teacher.waitForFunction(expected => document.querySelector('.live-mushaf-sheet canvas')?.dataset.selectedWordId === expected, offlineTarget.id, { timeout: 12000 })
  await stage.press('Enter')
  await pages.student.waitForTimeout(1200)
  const studentOfflineState = await canvasState(student.canvas)
  if (studentOfflineState.selectedWordId === offlineTarget.id) throw new Error('Student received a live update while its browser context was offline')
  await contexts.student.setOffline(false)
  await pages.student.waitForFunction(expected => document.querySelector('.live-mushaf-sheet canvas')?.dataset.selectedWordId === expected, offlineTarget.id, { timeout: 30000 })
  const reconnectState = await canvasState(student.canvas)
  if (reconnectState.selectedWordId !== offlineTarget.id) throw new Error('Student did not recover the newer server checkpoint after reconnect: ' + JSON.stringify(reconnectState))
  // Remove local cache first so this proves the server-side checkpoint restores the position.
  await pages.teacher.evaluate(id => localStorage.removeItem(`wird-mushaf-position-v2:${id}`), session.id)
  await pages.student.evaluate(id => localStorage.removeItem(`wird-mushaf-position-v2:${id}`), session.id)
  // Tear down each authenticated app instance, reauthenticate the independent account, and reopen the same lesson.
  // This forces a fresh workspace/session bootstrap without losing the server-side Quran checkpoint to an auth-hydration race.
  await login('teacher')
  const teacherRestore = await readCheckpointAfterReopen('teacher', session.id, offlineTarget.id)
  teacher = teacherRestore.reader
  await pages.teacher.waitForFunction(expected => document.querySelector('.live-mushaf-sheet canvas')?.dataset.selectedWordId === expected, offlineTarget.id, { timeout: 15000 })
  await login('student')
  const studentRestore = await readCheckpointAfterReopen('student', session.id, offlineTarget.id)
  student = studentRestore.reader
  await pages.student.waitForFunction(expected => document.querySelector('.live-mushaf-sheet canvas')?.dataset.selectedWordId === expected, offlineTarget.id, { timeout: 15000 })

  const teacherEvidence = await capture('teacher', teacher.canvas, 'teacher-hafs-quran-page-390.png')
  const studentEvidence = await capture('student', student.canvas, 'student-hafs-quran-page-390.png')
  if (teacherEvidence.pageNumber !== studentEvidence.pageNumber || teacherEvidence.selectedWordId !== studentEvidence.selectedWordId || teacherEvidence.selectedWordId !== offlineTarget.id) {
    throw new Error('Teacher/student Quran page or selected word diverged: ' + JSON.stringify({ teacherEvidence, studentEvidence, expected: target.id }))
  }
  if (errors.student.length || errors.teacher.length) throw new Error('Browser runtime errors: ' + JSON.stringify(errors))
  await summary({ status: 'passed', origin, viewport: 390, authentication: 'owner-managed Supabase student and teacher accounts', studentUserId, teacherUserId, sessionId: session.id, sharedLessonStatus: session.status, persistedAfterReload: true, authoritativeCheckpointReadback: { teacher: teacherRestore.checkpoint, student: studentRestore.checkpoint }, pageNumber: teacherEvidence.pageNumber, selectedWordId: teacherEvidence.selectedWordId, offlineReconnect: { studentWentOffline: true, teacherAdvancedCheckpoint: true, studentRecoveredAfterReconnect: reconnectState.selectedWordId }, teacher: teacherEvidence, student: studentEvidence, runtimeErrors: errors, note: 'Both roles rendered the actual same-origin Hafs page vectors; teacher word selection was persisted and reached the student over the private session channel.' })
  console.log('LIVE QURAN.WS MUSHAF 390px PASS — teacher and student show the same Hafs page and word')
} catch (error) {
  await summary({ status: 'failed_or_blocked', origin, viewport: 390, error: String(error?.stack || error), runtimeErrors: errors, safeSessionNetworkEvents: networkEvents })
  console.error('LIVE QURAN.WS MUSHAF 390px FAILED: ' + String(error?.message || error))
  process.exitCode = 1
} finally {
  await Promise.all(Object.values(contexts).map(context => context.close()))
  await browser.close()
}
