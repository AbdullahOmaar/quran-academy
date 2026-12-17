import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import ts from 'typescript'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const refreshSource = read('../src/lib/workspace-refresh.ts')
const app = read('../src/App.tsx')

const runtime = await (async () => {
  const compiled = ts.transpile(refreshSource, { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext })
  return import('data:text/javascript;base64,' + Buffer.from(compiled).toString('base64'))
})()

test('workspace refresh is rate-limited to one minute and coalesces lifecycle bursts', () => {
  assert.equal(runtime.WORKSPACE_REFRESH_POLL_MS, 60_000)
  assert.equal(runtime.WORKSPACE_REFRESH_COOLDOWN_MS, 15_000)
  assert.equal(runtime.canRequestWorkspaceRefresh({
    now: 30_000,
    lastRequestedAt: 0,
    inFlight: false,
    visible: true,
    online: true,
  }), true)
  assert.equal(runtime.canRequestWorkspaceRefresh({
    now: 10_000,
    lastRequestedAt: 0,
    inFlight: false,
    visible: true,
    online: true,
  }), false)
})

test('hidden, offline, or in-flight workspace states never start another refresh', () => {
  const base = { now: 90_000, lastRequestedAt: 0, inFlight: false, visible: true, online: true }
  assert.equal(runtime.canRequestWorkspaceRefresh({ ...base, visible: false }), false)
  assert.equal(runtime.canRequestWorkspaceRefresh({ ...base, online: false }), false)
  assert.equal(runtime.canRequestWorkspaceRefresh({ ...base, inFlight: true }), false)
})

test('explicit retry bypasses cooldown but never bypasses visibility, connectivity, or in-flight guards', () => {
  const base = { now: 10_000, lastRequestedAt: 0, inFlight: false, visible: true, online: true, force: true }
  assert.equal(runtime.canRequestWorkspaceRefresh(base), true)
  assert.equal(runtime.canRequestWorkspaceRefresh({ ...base, inFlight: true }), false)
  assert.equal(runtime.canRequestWorkspaceRefresh({ ...base, visible: false }), false)
  assert.equal(runtime.canRequestWorkspaceRefresh({ ...base, online: false }), false)
})

test('authenticated app shell refreshes the existing snapshot on resume, visibility and reconnect', () => {
  assert.match(app, /window\.addEventListener\('focus',refresh\)/)
  assert.match(app, /document\.addEventListener\('visibilitychange',onVisibilityChange\)/)
  assert.match(app, /window\.addEventListener\('online',refresh\)/)
  assert.match(app, /window\.addEventListener\('ward-workspace-refresh',refreshExplicitly\)/)
  assert.match(app, /window\.setInterval\(refresh,WORKSPACE_REFRESH_POLL_MS\)/)
  assert.match(app, /window\.clearInterval\(timer\)/)
  assert.match(app, /document\.removeEventListener\('visibilitychange',onVisibilityChange\)/)
  assert.match(app, /window\.removeEventListener\('online',refresh\)/)
  assert.match(app, /requestWorkspaceRefresh\(true\)/)
  assert.equal((app.match(/loadAcademyWorkspaceSnapshot\(\)/g) || []).length, 1)
})

test('refreshes reuse the single snapshot loader and do not add client worker secrets or a second queue', () => {
  assert.match(app, /workspaceLoadInFlightRef=useRef\(false\)/)
  assert.match(app, /workspaceLoadInFlightRef\.current=false/)
  assert.match(app, /canRequestWorkspaceRefresh\(/)
  assert.doesNotMatch(app, /OS207_WORKER_SECRET/)
  assert.doesNotMatch(refreshSource, /OS207_WORKER_SECRET|enqueueAcademyOperation|create.*queue/i)
})
