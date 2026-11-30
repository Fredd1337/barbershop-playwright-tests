import type { Page } from '@playwright/test';
import type { BookingModel } from '@/api-methods/booking/bookingModel';
import type { FixtureFn } from '@/fixtures/shared/fixtureTypes';
import { BookingLifecycleFlow } from '@/flows/booking/bookingLifecycle.flow';
import { StaffAccessFlow } from '@/flows/booking/staffAccess.flow';
import { BookingPage } from '@/pages/booking/booking.page';
import { StaffPage } from '@/pages/booking/staff.page';

export const appointmentFixtures: {
  bookingPage: FixtureFn<BookingPage, { page: Page }>;
  staffPage: FixtureFn<StaffPage, { page: Page }>;
  bookingLifecycle: FixtureFn<
    BookingLifecycleFlow,
    {
      page: Page;
      bookingPage: BookingPage;
      staffPage: StaffPage;
      bookingModel: BookingModel;
      bookingDate: string;
    }
  >;
  staffAccess: FixtureFn<
    StaffAccessFlow,
    { page: Page; staffPage: StaffPage; bookingDate: string }
  >;
} = {
  bookingPage: async ({ page }, use) => {
    await use(new BookingPage(page));
  },
  staffPage: async ({ page }, use) => {
    await use(new StaffPage(page));
  },
  bookingLifecycle: async (
    { page, bookingPage, staffPage, bookingModel, bookingDate },
    use,
  ) => {
    await use(
      new BookingLifecycleFlow(
        page,
        bookingPage,
        staffPage,
        bookingModel,
        bookingDate,
      ),
    );
  },
  staffAccess: async ({ page, staffPage, bookingDate }, use) => {
    await use(new StaffAccessFlow(page, staffPage, bookingDate));
  },
};
