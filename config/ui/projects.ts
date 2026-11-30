import { devices, type Project } from '@playwright/test';

import { timezone } from '@/constants/booking';

const uiSpecMatch = '**/tests/ui/**/*.spec.ts';

const uiUse = {
  locale: 'uk-UA',
  timezoneId: timezone,
  screenshot: 'only-on-failure',
} as const;

export const uiProjects: Project[] = [
  {
    name: 'chromium',
    testMatch: uiSpecMatch,
    use: { ...uiUse, ...devices['Desktop Chrome'] },
  },
  {
    name: 'webkit-393',
    testMatch: uiSpecMatch,
    use: {
      ...uiUse,
      ...devices['iPhone 14 Pro'],
      defaultBrowserType: 'webkit',
      viewport: { width: 393, height: 852 },
    },
  },
  {
    name: 'webkit-440',
    testMatch: uiSpecMatch,
    use: {
      ...uiUse,
      ...devices['iPhone 14 Pro'],
      defaultBrowserType: 'webkit',
      viewport: { width: 440, height: 956 },
    },
  },
];
