import { expect, test, type Page } from '@playwright/test';

import { openCreateOrder, openPickupDetails } from './support/flows';
import { saveManifest, saveShot, snapshot } from './support/screen';

/**
 * The kebab is an action of the header, so the header is what gets measured:
 * back glyph on the 16pt gutter, kebab glyph on the opposite edge, title where
 * it was before, and both touch areas at 44pt.
 */
async function headerMetrics(page: Page, prefix: string) {
  const back = page.getByTestId(`${prefix}-back`);
  const menu = page.getByTestId(`${prefix}-menu`);

  await expect(back).toBeVisible();
  await expect(menu).toBeVisible();

  const backBox = await back.boundingBox();
  const menuBox = await menu.boundingBox();
  const backGlyph = await back.locator('svg').boundingBox();
  const menuGlyph = await menu.locator('svg').boundingBox();

  return { backBox, menuBox, backGlyph, menuGlyph };
}

test.describe('Order header — kebab action', () => {
  test('create order: kebab sits opposite the back button', async ({ page }) => {
    await openCreateOrder(page);

    const { backBox, menuBox, backGlyph, menuGlyph } = await headerMetrics(
      page,
      'create-order',
    );

    expect(backBox!.height, 'back touch target').toBeGreaterThanOrEqual(44);
    expect(backBox!.width, 'back touch target').toBeGreaterThanOrEqual(44);
    expect(menuBox!.height, 'kebab touch target').toBeGreaterThanOrEqual(44);
    expect(menuBox!.width, 'kebab touch target').toBeGreaterThanOrEqual(44);

    // Glyphs keep the 16pt gutter rather than the 44pt box.
    expect(backGlyph!.x).toBeGreaterThan(14);
    expect(backGlyph!.x).toBeLessThan(18);
    expect(menuGlyph!.x + menuGlyph!.width).toBeGreaterThan(354);
    expect(menuGlyph!.x + menuGlyph!.width).toBeLessThan(359);

    // Opposite sides, same row.
    const vw = page.viewportSize()!.width;
    expect(backBox!.x + backBox!.width / 2).toBeLessThan(vw / 2);
    expect(menuBox!.x + menuBox!.width / 2).toBeGreaterThan(vw / 2);
    expect(Math.abs(backBox!.y - menuBox!.y)).toBeLessThan(2);

    await saveManifest('create-order', await snapshot(page));
    await saveShot(page, 'create-order');
  });

  test('create order: kebab opens the menu', async ({ page }) => {
    await openCreateOrder(page);
    await page.getByTestId('create-order-menu').click();

    await expect(page.getByText('Schedule delivery', { exact: true })).toBeVisible();
    await expect(
      page.getByText('Save to Incomplete deliveries', { exact: true }),
    ).toBeVisible();

    await page.getByTestId('delivery-options-schedule').click();
    await expect(page.getByText('Schedule delivery', { exact: true })).toBeHidden();
  });

  test('pickup & dropoff: kebab sits opposite the back button', async ({ page }) => {
    await openPickupDetails(page);

    const { backBox, menuBox, backGlyph, menuGlyph } = await headerMetrics(
      page,
      'pickup-details',
    );

    expect(backBox!.height).toBeGreaterThanOrEqual(44);
    expect(menuBox!.height).toBeGreaterThanOrEqual(44);
    expect(backGlyph!.x).toBeGreaterThan(14);
    expect(backGlyph!.x).toBeLessThan(18);
    expect(menuGlyph!.x + menuGlyph!.width).toBeGreaterThan(354);
    expect(menuGlyph!.x + menuGlyph!.width).toBeLessThan(359);

    await saveManifest('pickup-details', await snapshot(page));
    await saveShot(page, 'pickup-details');
  });

  test('pickup & dropoff: kebab opens the menu', async ({ page }) => {
    await openPickupDetails(page);
    await page.getByTestId('pickup-details-menu').click();

    await expect(page.getByText('Schedule delivery', { exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
  });

  test('back still returns to the previous screen', async ({ page }) => {
    await openPickupDetails(page);
    await page.getByTestId('pickup-details-back').click();
    await expect(page.getByTestId('create-order-back')).toBeVisible();
  });

  test('header stays usable on the smallest supported phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await openCreateOrder(page);

    const { scrollW, innerW } = await page.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
    }));

    expect(scrollW, 'header causes horizontal scroll at 320pt').toBeLessThanOrEqual(innerW);
    await expect(page.getByTestId('create-order-back')).toBeInViewport();
    await expect(page.getByTestId('create-order-menu')).toBeInViewport();
    await expect(page.getByText('Create order', { exact: true }).first()).toBeInViewport();
  });
});
