/**
 * Click an SPA control without Playwright's automatic full-document navigation wait.
 * A main-frame navigation event observes the same-document history transition directly;
 * unlike waitForURL it does not wait for the document's load lifecycle to fire.
 */
export async function clickSpaAndWaitForURL(page, target, predicate, { timeout = 15000 } = {}) {
  await target.waitFor({ state: 'visible', timeout });
  const bounds = await target.boundingBox();
  if (!bounds || bounds.width <= 0 || bounds.height <= 0) {
    throw new Error('SPA navigation control is not visible or has no hit target.');
  }

  const routeChange = page.waitForEvent('framenavigated', {
    predicate: frame => frame === page.mainFrame() && predicate(new URL(frame.url())),
    timeout
  });
  await page.mouse.click(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await routeChange;
  return page.url();
}
