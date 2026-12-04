import { defineConfig, devices } from '@playwright/test';

import { previewMode, targetUrl } from '@/config/env';
import { uiProjects } from '@/config/ui/projects';

export default defineConfig({
  testDir: './tests',
  forbidOnly: Boolean(process.env.CI),
  fullyParallel: true,
  retries: 2,
  workers: previewMode ? 1 : 3,
  ...(process.env.E2E_LOCAL_RESET_SCRIPT && !previewMode
    ? { globalSetup: './config/local/reset.ts' }
    : {}),
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
  ],
  use: {
    baseURL: targetUrl,
    trace: 'retain-on-failure',
  },
  projects: previewMode
    ? [
        {
          name: 'preview',
          testMatch: '**/tests/ui/smoke/public.spec.ts',
          use: { ...devices['Desktop Chrome'], serviceWorkers: 'block' },
        },
      ]
    : [{ name: 'api', testMatch: '**/tests/api/**/*.spec.ts' }, ...uiProjects],
});
