import { test as setup, expect } from '@playwright/test';
import fs from 'fs';

const authFile = '.auth/owner.json';
const EMAIL = process.env.LAKHI_EMAIL || 'owner@lakhi.local';
const PASSWORD = process.env.LAKHI_PASSWORD;

setup('authenticate as Owner/Admin', async ({ page }) => {
  if (!PASSWORD) {
    throw new Error('Set LAKHI_PASSWORD (and optionally LAKHI_EMAIL) in the environment before running.');
  }

  await page.goto('/welcome');

  // Step 1: email
  const email = page.getByPlaceholder('Email');
  await expect(email).toBeVisible();
  await email.fill(EMAIL);
  await page.getByRole('button', { name: /continue/i }).click();

  // Step 2: password
  const password = page.locator('input[type="password"]');
  await expect(password.first()).toBeVisible({ timeout: 20_000 });
  await password.first().fill(PASSWORD);
  await page.getByRole('button', { name: /continue|sign in|log in/i }).click();

  // Landed in the app (left the auth flow)
  await page.waitForURL((url) => !/\/welcome|\/verify|\/sign/.test(url.pathname), {
    timeout: 30_000,
  });
  // Confirm an authenticated page loads
  await page.goto('/objects/people');
  await expect(page.getByText('All People')).toBeVisible({ timeout: 30_000 });

  fs.mkdirSync('.auth', { recursive: true });
  await page.context().storageState({ path: authFile });
});
