import test from 'node:test'
import assert from 'node:assert/strict'
import { subscribeWorkspaceRefresh, WORKSPACE_REFRESH_POLL_MS, WORKSPACE_REFRESH_THROTTLE_MS } from '../src/lib/workspace-refresh.ts'

function harness() {
  const listeners = new Map()
  const docListeners = new Map()
  const intervals = new Map()
  let nextInterval = 1
  const win = {
    addEventListener: (name, fn) => listeners.set(name, fn),
    removeEventListener: (name, fn) => { if (listeners.get(name) === fn) listeners.delete(name) },
    setInterval: (fn, ms) => { const id = nextInterval++; intervals.set(id, { fn, ms }); return id },
    clearInterval: id => intervals.delete(id),
  }
  const doc = {
    visibilityState: 'visible',
    addEventListener: (name, fn) => docListeners.set(name, fn),
    removeEventListener: (name, fn) => { if (docListeners.get(name) === fn) docListeners.delete(name) },
  }
  return { win, doc, listeners, docListeners, intervals }
}

test('refreshes on focus, online, visible return and existing in-app event', () => {
  const h = harness()
  let now = 10_000
  const originalNow = Date.now
  Date.now = () => now
  try {
    let count = 0
    subscribeWorkspaceRefresh(() => { count += 1 }, { window: h.win, document: h.doc })
    h.listeners.get('focus')()
    assert.equal(count, 1)
    now += WORKSPACE_REFRESH_THROTTLE_MS + 1
    h.listeners.get('online')()
    assert.equal(count, 2)
    now += WORKSPACE_REFRESH_THROTTLE_MS + 1
    h.docListeners.get('visibilitychange')()
    assert.equal(count, 3)
    now += WORKSPACE_REFRESH_THROTTLE_MS + 1
    h.listeners.get('ward-workspace-refresh')()
    assert.equal(count, 4)
  } finally {
    Date.now = originalNow
  }
})

test('polling is bounded and hidden tabs never refresh', () => {
  const h = harness()
  let count = 0
  subscribeWorkspaceRefresh(() => { count += 1 }, { window: h.win, document: h.doc })
  assert.equal(h.intervals.size, 1)
  const poll = [...h.intervals.values()][0]
  assert.equal(poll.ms, WORKSPACE_REFRESH_POLL_MS)
  h.doc.visibilityState = 'hidden'
  poll.fn()
  assert.equal(count, 0)
  h.doc.visibilityState = 'visible'
  poll.fn()
  assert.equal(count, 1)
})

test('event bursts are throttled and cleanup removes every listener and timer', () => {
  const h = harness()
  const originalNow = Date.now
  Date.now = () => 20_000
  try {
    let count = 0
    const dispose = subscribeWorkspaceRefresh(() => { count += 1 }, { window: h.win, document: h.doc })
    h.listeners.get('focus')()
    h.listeners.get('online')()
    h.listeners.get('ward-workspace-refresh')()
    h.docListeners.get('visibilitychange')()
    assert.equal(count, 1)
    dispose()
    assert.equal(h.listeners.size, 0)
    assert.equal(h.docListeners.size, 0)
    assert.equal(h.intervals.size, 0)
    h.doc.visibilityState = 'visible'
    h.listeners.get('focus')?.()
    assert.equal(count, 1)
  } finally {
    Date.now = originalNow
  }
})
