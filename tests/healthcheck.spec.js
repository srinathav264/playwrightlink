import { test, expect } from '@playwright/test';

test.setTimeout(90_000);
test.use({ permissions: ['microphone'] });

test('Health Check – Cough Assessment', async ({ page }) => {
  // Navigate to app
  await page.goto('https://healthcheck-test.swaasa.ai/#/', {
    waitUntil: 'networkidle',
  });

  // Start cough scanner
  await page.getByRole('button', { name: 'Start Cough Scanner' }).click();

  // Enter phone and OTP
  await page.getByRole('textbox', { name: 'Phone Number' }).fill('9679143126');
  await page.getByRole('button', { name: 'Send OTP' }).click();
  await page.getByRole('textbox').nth(1).fill('123456');

  // Determine if new or existing patient
  const proceedButton = page.getByRole('button', { name: 'Proceed to start assessment' });
  const nameField = page.getByRole('textbox', { name: 'Type Your Name' });

  const flow = await Promise.race([
    proceedButton.waitFor({ state: 'visible' }).then(() => 'existing'),
    nameField.waitFor({ state: 'visible' }).then(() => 'new'),
  ]);

  // New patient: fill details
  if (flow === 'new') {
    await nameField.fill('sri');
    await page.getByText('Male', { exact: true }).click();
    await page.getByPlaceholder('Your Age').fill('28');
    await page.getByRole('combobox').nth(1).selectOption('mobileNumber');
    await page.getByRole('button', { name: 'Continue' }).click();
  }

  // Proceed to assessment
  await proceedButton.waitFor({ state: 'visible' });
  await proceedButton.click();

  // Start recording
  await expect(
    page.getByText('Click on Mic to start assessment')
  ).toBeVisible({ timeout: 10000 });

  await page
    .locator('div')
    .filter({ hasText: 'Click on Mic to start assessment' })
    .getByRole('img')
    .click();

  // Wait for recording
  await page.waitForTimeout(40000);

  // Complete assessment
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByText('Pain in chest').click();
  await page.getByRole('button', { name: 'Submit' }).click();
});
