import type { Page } from '@playwright/test';

import { openApp } from './screen';

/**
 * Drives the real sign-up flow so order screens can be tested as a user
 * reaches them: user type → account → OTP → home.
 */
export async function signInAsConsumer(page: Page): Promise<void> {
  await openApp(page, { awaitText: 'Who are you?' });

  await page.getByText('Individual/Merchant', { exact: true }).first().click();
  await page.getByText('Individual', { exact: true }).first().click();

  await page.getByTestId('account-creation-name').waitFor({ timeout: 30_000 });
  await page.getByTestId('account-creation-name').fill('Tunde Adeyemi');
  await page.getByTestId('account-creation-email').fill('tunde@example.com');
  await page.getByTestId('account-creation-phone').fill('7035646829');
  await page.getByTestId('account-creation-password').fill('password123');

  // Terms default to accepted for some account types, so only toggle when
  // the checkbox is actually unchecked — clicking blindly would fail the form.
  const terms = page.getByTestId('account-creation-terms');
  if ((await terms.getAttribute('aria-checked')) !== 'true') {
    await terms.click();
  }

  await page.getByTestId('account-creation-submit').click();

  await page.getByTestId('otp-input').waitFor({ timeout: 30_000 });
  await page.getByTestId('otp-input').fill('123456');
  await page.getByTestId('otp-submit').click();

  await page.getByTestId('home-send-parcel').waitFor({ timeout: 30_000 });
}

export async function openCreateOrder(page: Page): Promise<void> {
  await signInAsConsumer(page);
  await page.getByTestId('home-send-parcel').click();
  await page.getByTestId('create-order-back').waitFor({ timeout: 30_000 });
}

export async function openPickupDetails(page: Page): Promise<void> {
  await openCreateOrder(page);
  await page.getByTestId('create-order-continue').click();
  await page.getByTestId('pickup-details-back').waitFor({ timeout: 30_000 });
}
