import { expect, test, type Page } from '@playwright/test';

import { openPickupDetails } from './support/flows';

const MAX_SHEET_HEIGHT_RATIO = 0.5;

async function expectCompactSheet(page: Page): Promise<void> {
  const panel = page.getByTestId('sheet-panel');
  await expect(panel).toBeVisible();

  const box = await panel.boundingBox();
  const viewport = page.viewportSize();

  expect(box).not.toBeNull();
  expect(viewport).not.toBeNull();
  if (!box || !viewport) return;

  expect(box.height, 'sheet takes too much of the map').toBeLessThanOrEqual(
    viewport.height * MAX_SHEET_HEIGHT_RATIO,
  );
  expect(box.y, 'sheet covers the top half of the map').toBeGreaterThanOrEqual(
    viewport.height * MAX_SHEET_HEIGHT_RATIO,
  );
}

async function tapMap(page: Page): Promise<void> {
  // Top-left map area, clear of the floating map hint and controls.
  await page.mouse.click(30, 200);
  await page.waitForTimeout(150);
}

test.describe('Pickup & dropoff location sheets', () => {
  test('sheets stay compact and ignore map taps', async ({ page }) => {
    await openPickupDetails(page);

    for (const trigger of ['pickup-location', 'pickup-dropoff']) {
      await page.getByTestId(trigger).click();
      const search = page.getByTestId('address-picker-search');
      await expect(search).toBeVisible();

      await expectCompactSheet(page);
      await tapMap(page);
      await expect(search).toBeVisible();

      await page.getByTestId('sheet-close').click();
      await expect(search).toBeHidden();
    }

    await page.getByTestId('pickup-mode-station').click();
    await page.getByTestId('pickup-station').click();
    const stationSearch = page.getByTestId('station-picker-search');
    await expect(stationSearch).toBeVisible();

    await expectCompactSheet(page);
    await tapMap(page);
    await expect(stationSearch).toBeVisible();

    await page.getByTestId('sheet-close').click();
    await expect(stationSearch).toBeHidden();
  });
});
