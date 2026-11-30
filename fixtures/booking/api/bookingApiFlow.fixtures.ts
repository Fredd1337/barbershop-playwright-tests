import type { BookingModel } from '@/api-methods/booking/bookingModel';
import type { FixtureFn } from '@/fixtures/shared/fixtureTypes';
import { BookingApiFlow } from '@/flows/api/booking/bookingApi.flow';
import { monday } from '@/helpers/booking/time';

export const bookingApiFlowFixtures: {
  bookingDate: FixtureFn<string>;
  bookingApiFlow: FixtureFn<
    BookingApiFlow,
    { bookingModel: BookingModel; bookingDate: string }
  >;
} = {
  bookingDate: async ({}, use) => {
    await use(monday(0));
  },
  bookingApiFlow: async ({ bookingModel, bookingDate }, use) => {
    await use(new BookingApiFlow(bookingModel, bookingDate));
  },
};
