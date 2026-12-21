import test from 'node:test';
import assert from 'node:assert/strict';
import { clickSpaAndWaitForURL } from './live-spa-navigation.mjs';

test('SPA route click waits for drawer transform, uses pointer input, and observes same-document pathname', async () => {
  const events = [];
  let current = new URL('https://wirdacademy.pages.dev/student');
  let resolveRoute;
  const page = {
    async waitForFunction(fn, arg, options) {
      events.push(['waitForFunction', arg ?? null, options.timeout]);
      if (arg === null) return;
      return new Promise(resolve => { resolveRoute = resolve; });
    },
    mouse: {
      async click(x, y) {
        events.push(['mouse.click', x, y]);
        current = new URL('/login', current);
        resolveRoute?.();
      }
    },
    url() { return current.href; }
  };
  const target = {
    async waitFor(options) { events.push(['waitFor', options.state]); },
    async boundingBox() { events.push(['boundingBox']); return { x: 10, y: 20, width: 40, height: 44 }; }
  };
  const result = await clickSpaAndWaitForURL(page, target, '/login');
  assert.equal(result, 'https://wirdacademy.pages.dev/login');
  assert.deepEqual(events, [
    ['waitFor', 'visible'],
    ['waitForFunction', null, 15000],
    ['boundingBox'],
    ['waitForFunction', '/login', 15000],
    ['mouse.click', 30, 42]
  ]);
});

test('SPA route click rejects a missing hit target before triggering navigation', async () => {
  const target = { async waitFor() {}, async boundingBox() { return null; } };
  const page = {
    async waitForFunction() {},
    url() { return 'https://wirdacademy.pages.dev/student'; },
    mouse: { async click() { throw new Error('no pointer click expected'); } }
  };
  await assert.rejects(
    clickSpaAndWaitForURL(page, target, '/login'),
    /not visible or has no hit target/
  );
});
