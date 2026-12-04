import type { Page } from '@playwright/test';
import type { BookingModel } from '@/api-methods/booking/bookingModel';
import type { FixtureFn } from '@/fixtures/shared/fixtureTypes';
import { BookingLifecycleFlow } from '@/flows/ui/booking/bookingLifecycle.flow';
import { StaffAccessFlow } from '@/flows/ui/booking/staffAccess.flow';
import { bookingDayForAttempt } from '@/helpers/booking/time';
import { BookingPage } from '@/pages/ui/booking/booking.page';
import { StaffPage } from '@/pages/ui/booking/staff.page';

const weekByProject = new Map([
  ['chromium', 0],
  ['webkit-393', 1],
  ['webkit-440', 2],
]);

export const appointmentFixtures: {
  bookingDate: FixtureFn<string>;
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
  bookingDate: async ({}, use, testInfo) => {
    const week = weekByProject.get(testInfo.project.name);
    if (week === undefined)
      throw new Error(`Assign a booking week to ${testInfo.project.name}.`);
    await use(bookingDayForAttempt(week, testInfo.retry));
  },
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
