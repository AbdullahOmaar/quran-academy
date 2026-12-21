/**
 * Click an SPA control without Playwright's automatic full-document navigation wait.
 * This uses real pointer input, then explicitly waits for the same-document URL change.
 */
export async function clickSpaAndWaitForURL(page, target, predicate, { timeout = 15000 } = {}) {
  await target.waitFor({ state: 'visible', timeout });
  await target.scrollIntoViewIfNeeded();
  const bounds = await target.boundingBox();
  if (!bounds || bounds.width <= 0 || bounds.height <= 0) {
    throw new Error('SPA navigation control is not visible or has no hit target.');
  }

  const routeChange = page.waitForURL(predicate, { timeout, waitUntil: 'commit' });
  await page.mouse.click(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await routeChange;
  return page.url();
}
