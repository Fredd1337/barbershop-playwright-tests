import type { BookingModel } from '@/api-methods/booking/bookingModel';
import type { FixtureFn } from '@/fixtures/shared/fixtureTypes';
import { BookingApiFlow } from '@/flows/api/booking/bookingApi.flow';
import { bookingDayForAttempt } from '@/helpers/booking/time';

export const bookingApiFlowFixtures: {
  bookingDate: FixtureFn<string>;
  bookingApiFlow: FixtureFn<
    BookingApiFlow,
    { bookingModel: BookingModel; bookingDate: string }
  >;
} = {
  bookingDate: async ({}, use, testInfo) => {
    await use(bookingDayForAttempt(0, testInfo.retry));
  },
  bookingApiFlow: async ({ bookingModel, bookingDate }, use) => {
    await use(new BookingApiFlow(bookingModel, bookingDate));
  },
};
