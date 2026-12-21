import test from 'node:test';
import assert from 'node:assert/strict';
import { clickSpaAndWaitForURL } from './live-spa-navigation.mjs';

test('SPA route click waits for drawer transform, uses pointer input, and observes same-document navigation', async () => {
  const events = [];
  let current = new URL('https://wirdacademy.pages.dev/student');
  let resolveRoute;
  const frame = { url: () => current.href };
  const page = {
    mainFrame: () => frame,
    async waitForFunction(fn, arg, options) { events.push(['waitForFunction', options.timeout]); },
    mouse: {
      async click(x, y) {
        events.push(['mouse.click', x, y]);
        current = new URL('/login', current);
        resolveRoute?.();
      }
    },
    waitForEvent(name, options) {
      events.push(['waitForEvent', name, options.timeout]);
      return new Promise((resolve, reject) => {
        resolveRoute = () => {
          try {
            if (options.predicate(frame)) resolve(frame);
            else reject(new Error('unexpected route'));
          } catch (error) { reject(error); }
        };
      });
    },
    url() { return current.href; }
  };
  const target = {
    async waitFor(options) { events.push(['waitFor', options.state]); },
    async boundingBox() { events.push(['boundingBox']); return { x: 10, y: 20, width: 40, height: 44 }; }
  };
  const result = await clickSpaAndWaitForURL(page, target, url => url.pathname === '/login');
  assert.equal(result, 'https://wirdacademy.pages.dev/login');
  assert.deepEqual(events, [
    ['waitFor', 'visible'],
    ['waitForFunction', 15000],
    ['boundingBox'],
    ['waitForEvent', 'framenavigated', 15000],
    ['mouse.click', 30, 42]
  ]);
});

test('SPA route click rejects a missing hit target before triggering navigation', async () => {
  const target = { async waitFor() {}, async boundingBox() { return null; } };
  const page = {
    async waitForFunction() {},
    waitForEvent() { throw new Error('route wait must not start without a hit target'); },
    mainFrame() { throw new Error('main frame must not be read without a hit target'); },
    mouse: { async click() { throw new Error('no pointer click expected'); } }
  };
  await assert.rejects(
    clickSpaAndWaitForURL(page, target, () => true),
    /not visible or has no hit target/
  );
});
