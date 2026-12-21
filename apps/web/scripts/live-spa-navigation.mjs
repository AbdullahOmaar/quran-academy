/**
 * Click an SPA control without waiting for a full-document navigation.
 * Same-document history.pushState does not emit framenavigated; wait for pathname instead.
 */
export async function clickSpaAndWaitForURL(page, target, expectedPath, { timeout = 15000 } = {}) {
  await target.waitFor({ state: 'visible', timeout });

  try {
    await page.waitForFunction(() => {
      const drawer = document.querySelector('#academy-drawer.sidebar.open');
      if (!drawer) return false;

      const style = getComputedStyle(drawer);
      const rect = drawer.getBoundingClientRect();
      const inViewport = rect.width >= 240 && rect.height > 0 &&
        rect.left >= -1 && rect.top >= -1 &&
        rect.right <= window.innerWidth + 1 &&
        rect.bottom <= window.innerHeight + 1;
      const usable = style.visibility === 'visible' &&
        style.display !== 'none' &&
        style.pointerEvents !== 'none';
      const animationsSettled = drawer.getAnimations({ subtree: true }).every(animation =>
        animation.playState === 'finished' || animation.playState === 'idle'
      );

      return usable && inViewport && animationsSettled;
    }, null, { timeout });
  } catch (error) {
    const diagnostics = await page.evaluate(() => {
      const drawer = document.querySelector('#academy-drawer');
      if (!drawer) return { drawerFound: false, viewport: { width: innerWidth, height: innerHeight } };
      const style = getComputedStyle(drawer);
      const rect = drawer.getBoundingClientRect();
      return {
        drawerFound: true,
        className: drawer.className,
        ariaHidden: drawer.getAttribute('aria-hidden'),
        visibility: style.visibility,
        display: style.display,
        pointerEvents: style.pointerEvents,
        transform: style.transform,
        bounds: { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, width: rect.width, height: rect.height },
        viewport: { width: innerWidth, height: innerHeight },
        animations: drawer.getAnimations({ subtree: true }).map(animation => ({
          playState: animation.playState,
          pending: animation.pending,
          currentTime: animation.currentTime
        }))
      };
    }).catch(() => ({ diagnosticsUnavailable: true }));
    throw new Error('SPA drawer did not become visibly usable before navigation: ' +
      JSON.stringify(diagnostics) + '; ' + error.message);
  }

  const bounds = await target.boundingBox();
  if (!bounds || bounds.width <= 0 || bounds.height <= 0) {
    throw new Error('SPA navigation control is not visible or has no hit target.');
  }

  const routeChange = page.waitForFunction(path => window.location.pathname === path, expectedPath, { timeout });
  await page.mouse.click(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await routeChange;
  const actualPath = new URL(page.url()).pathname;
  if (actualPath !== expectedPath) {
    throw new Error('SPA navigation reached an unexpected route: expected ' + expectedPath + ', received ' + actualPath);
  }
  return page.url();
}
