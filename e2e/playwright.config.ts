import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright E2E config for the Lakhi CRM (Twenty) local dev instance.
 * Target: http://localhost:3000 (Docker stack must be up).
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:3000',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    ignoreHTTPSErrors: true,
  },
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    {
      name: 'smoke',
      use: { ...devices['Desktop Chrome'], storageState: '.auth/owner.json' },
      dependencies: ['setup'],
      testMatch: /.*\.spec\.ts/,
    },
  ],
});
