import { defineConfig, devices } from '@playwright/test';

import { targetUrl } from '@/config/env';
import { timezone } from '@/constants/booking';

const uiUse = {
  locale: 'uk-UA',
  timezoneId: timezone,
  screenshot: 'only-on-failure',
} as const;

export default defineConfig({
  testDir: './tests',
  forbidOnly: Boolean(process.env.CI),
  fullyParallel: true,
  workers: 3,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
  ],
  use: {
    baseURL: targetUrl,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'api', testMatch: '**/tests/api/**/*.spec.ts' },
    {
      name: 'chromium',
      testMatch: '**/tests/booking/**/*.spec.ts',
      use: { ...uiUse, ...devices['Desktop Chrome'] },
    },
    {
      name: 'webkit-393',
      testMatch: '**/tests/booking/**/*.spec.ts',
      use: {
        ...uiUse,
        ...devices['iPhone 14 Pro'],
        defaultBrowserType: 'webkit',
        viewport: { width: 393, height: 852 },
      },
    },
    {
      name: 'webkit-440',
      testMatch: '**/tests/booking/**/*.spec.ts',
      use: {
        ...uiUse,
        ...devices['iPhone 14 Pro'],
        defaultBrowserType: 'webkit',
        viewport: { width: 440, height: 956 },
      },
    },
  ],
});
