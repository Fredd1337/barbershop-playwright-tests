import { defineConfig } from '@playwright/test';

import { targetUrl } from '@/config/env';
import { uiProjects } from '@/config/ui/projects';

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
    ...uiProjects,
  ],
});
