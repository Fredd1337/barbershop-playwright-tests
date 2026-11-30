import { test as booking } from '@/fixtures/booking/ui/index.fixtures';
import { SitePage } from '@/pages/ui/smoke/site.page';

export const test = booking.extend<{ site: SitePage }>({
  site: async ({ page }, use) => {
    await use(new SitePage(page));
  },
});
