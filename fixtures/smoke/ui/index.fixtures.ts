import { test as base } from '@playwright/test';
import { SitePage } from '@/pages/ui/smoke/site.page';

export const test = base.extend<{ site: SitePage }>({
  site: async ({ page }, use) => {
    await use(new SitePage(page));
  },
});
