import { expect, test, type Page } from '@playwright/test';

import { openPickupDetails } from './support/flows';

async function openPriceBid(page: Page): Promise<void> {
  await openPickupDetails(page);
  await page.getByTestId('pickup-continue').click();
  await expect(page.getByTestId('price-bid-input')).toBeVisible();
}

async function openRiderOffers(page: Page): Promise<void> {
  await openPriceBid(page);
  await page.getByTestId('price-bid-submit').click();
  await expect(page.getByTestId('rider-offers-back')).toBeVisible();
}

test.describe('Offer price & rider offers', () => {
  test('price bid formats the offer and opens rider offers', async ({
    page,
  }) => {
    await openPriceBid(page);

    await expect(page.getByTestId('price-bid-input')).toHaveValue('4,500');

    await page.getByTestId('price-bid-input').fill('6000');
    await expect(page.getByTestId('price-bid-input')).toHaveValue('6,000');

    await page.getByTestId('price-bid-submit').click();

    await expect(page.getByTestId('rider-offers-back')).toBeVisible();
    await expect(page.getByText('Rider offers')).toBeVisible();
    await expect(page.getByTestId('rider-offer-accept-offer-1')).toBeVisible();
    await expect(page.getByText('₦4,700').first()).toBeVisible();
  });

  test('accepting a rider offer proceeds to order summary', async ({
    page,
  }) => {
    await openRiderOffers(page);

    await page.getByTestId('rider-offer-accept-offer-1').click();
    await expect(page.getByTestId('order-summary-back')).toBeVisible();
    await expect(
      page.getByText('Order summary', { exact: true }).last(),
    ).toBeVisible();
  });
});
