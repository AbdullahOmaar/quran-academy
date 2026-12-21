/**
 * Click an SPA control without waiting for a full-document navigation.
 * Same-document history.pushState does not emit framenavigated; wait for pathname instead.
 */
export async function clickSpaAndWaitForURL(page, target, expectedPath, { timeout = 15000 } = {}) {
  await target.waitFor({ state: 'visible', timeout });
  await page.waitForFunction(() => {
    const drawer = document.querySelector('#academy-drawer');
    if (!drawer?.classList.contains('open')) return false;
    const transform = getComputedStyle(drawer).transform;
    const matrix = new DOMMatrixReadOnly(transform);
    return Math.abs(matrix.m41) < 1;
  }, null, { timeout });

  const bounds = await target.boundingBox();
  if (!bounds || bounds.width <= 0 || bounds.height <= 0) {
    throw new Error('SPA navigation control is not visible or has no hit target.');
  }

  const routeChange = page.waitForFunction(path => window.location.pathname === path, expectedPath, { timeout });
  await page.mouse.click(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await routeChange;
  return page.url();
}