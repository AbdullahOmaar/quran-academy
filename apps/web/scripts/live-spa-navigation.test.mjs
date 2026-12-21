import test from 'node:test';
import assert from 'node:assert/strict';
import { clickSpaAndWaitForURL } from './live-spa-navigation.mjs';

test('SPA route click uses real pointer input and waits for same-document URL change', async () => {
  const events = [];
  let current = new URL('https://wirdacademy.pages.dev/student');
  let resolveRoute;
  const target = {
    async waitFor(options) { events.push(['waitFor', options.state]); },
    async scrollIntoViewIfNeeded() { events.push(['scrollIntoViewIfNeeded']); },
    async boundingBox() { events.push(['boundingBox']); return { x: 10, y: 20, width: 40, height: 44 }; }
  };
  const page = {
    mouse: {
      async click(x, y) {
        events.push(['mouse.click', x, y]);
        current = new URL('/login', current);
        resolveRoute?.();
      }
    },
    waitForURL(predicate, options) {
      events.push(['waitForURL', options.timeout, options.waitUntil]);
      return new Promise((resolve, reject) => {
        resolveRoute = () => predicate(current) ? resolve() : reject(new Error('unexpected route'));
      });
    },
    url() { return current.href; }
  };

  const result = await clickSpaAndWaitForURL(page, target, url => url.pathname === '/login');
  assert.equal(result, 'https://wirdacademy.pages.dev/login');
  assert.deepEqual(events, [
    ['waitFor', 'visible'],
    ['scrollIntoViewIfNeeded'],
    ['boundingBox'],
    ['waitForURL', 15000, 'commit'],
    ['mouse.click', 30, 42]
  ]);
});

test('SPA route click rejects a missing hit target before triggering navigation', async () => {
  const target = {
    async waitFor() {},
    async scrollIntoViewIfNeeded() {},
    async boundingBox() { return null; }
  };
  const page = {
    waitForURL() { throw new Error('route wait must not start without a hit target'); },
    mouse: { async click() { throw new Error('no pointer click expected'); } }
  };
  await assert.rejects(
    clickSpaAndWaitForURL(page, target, () => true),
    /not visible or has no hit target/
  );
});
