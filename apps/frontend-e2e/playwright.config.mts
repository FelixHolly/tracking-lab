import { defineConfig, devices } from '@playwright/test';
import { nxE2EPreset } from '@nx/playwright/preset';

const LOGS_SPEC = '**/privacy/logs.spec.ts';

export default defineConfig({
  ...nxE2EPreset(import.meta.dirname, { testDir: './src' }),
  globalSetup: './src/global-setup.ts',
  use: {
    baseURL: 'https://lab.localhost',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      testIgnore: LOGS_SPEC,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      testIgnore: LOGS_SPEC,
      // Playwright's Firefox has no way to trust the local authority, and it caches either way.
      use: { ...devices['Desktop Firefox'], ignoreHTTPSErrors: true },
    },
    {
      name: 'webkit',
      testIgnore: LOGS_SPEC,
      use: { ...devices['Desktop Safari'] },
    },
    {
      // Restarts the backend, so it runs alone after everything else.
      name: 'logs',
      testMatch: LOGS_SPEC,
      dependencies: ['chromium', 'firefox', 'webkit'],
      workers: 1,
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
