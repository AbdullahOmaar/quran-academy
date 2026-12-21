import test from 'node:test';
import assert from 'node:assert/strict';
import { clickSpaAndWaitForURL } from './live-spa-navigation.mjs';

function createPage({ failReadiness = false } = {}) {
  const events = [];
  let current = new URL('https://wirdacademy.pages.dev/student');
  let routeResolver;
  const page = {
    async waitForFunction(fn, arg, options) {
      events.push(['waitForFunction', arg ?? null, options.timeout]);
      if (arg === null) {
        const predicate = fn.toString();
        assert.match(predicate, /getBoundingClientRect/);
        assert.match(predicate, /pointerEvents/);
        assert.match(predicate, /getAnimations/);
        assert.doesNotMatch(predicate, /DOMMatrixReadOnly|matrix\.m41/);
        if (failReadiness) throw new Error('Timeout 15000ms exceeded');
        return;
      }
      return new Promise(resolve => { routeResolver = resolve; });
    },
    async evaluate(fn) {
      events.push(['diagnostics']);
      return {
        drawerFound: true,
        className: 'sidebar open',
        visibility: 'visible',
        pointerEvents: 'auto',
        bounds: { left: 0, right: 318, width: 318 },
        viewport: { width: 390, height: 844 },
        animations: []
      };
    },
    mouse: {
      async click(x, y) {
        events.push(['mouse.click', x, y]);
        current = new URL('/login', current);
        routeResolver?.();
      }
    },
    url() { return current.href; }
  };
  return { page, events };
}

const target = () => ({
  async waitFor(options) { assert.equal(options.state, 'visible'); },
  async boundingBox() { return { x: 10, y: 20, width: 40, height: 44 }; }
});

test('SPA route click waits for usable on-screen drawer, pointer input, and same-document pathname', async () => {
  const { page, events } = createPage();
  const result = await clickSpaAndWaitForURL(page, target(), '/login');
  assert.equal(result, 'https://wirdacademy.pages.dev/login');
  assert.deepEqual(events, [
    ['waitForFunction', null, 15000],
    ['waitForFunction', '/login', 15000],
    ['mouse.click', 30, 42]
  ]);
});

test('SPA readiness uses visible geometry and settled animations, not transform matrix translation', async () => {
  const { page } = createPage();
  await clickSpaAndWaitForURL(page, target(), '/login');
});

test('SPA readiness timeout reports sanitized drawer diagnostics and does not click through', async () => {
  const { page, events } = createPage({ failReadiness: true });
  await assert.rejects(
    clickSpaAndWaitForURL(page, target(), '/login'),
    error => {
      assert.match(error.message, /drawer did not become visibly usable/);
      assert.match(error.message, /pointerEvents/);
      assert.doesNotMatch(error.message, /password|access_token|refresh_token/i);
      return true;
    }
  );
  assert.deepEqual(events, [['waitForFunction', null, 15000], ['diagnostics']]);
});

test('SPA route click rejects a missing hit target before triggering navigation', async () => {
  const { page } = createPage();
  const noTarget = { async waitFor() {}, async boundingBox() { return null; } };
  await assert.rejects(
    clickSpaAndWaitForURL(page, noTarget, '/login'),
    /not visible or has no hit target/
  );
});
