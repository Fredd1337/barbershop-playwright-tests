import type { BookingModel } from '@/api-methods/booking/bookingModel';
import type { FixtureFn } from '@/fixtures/shared/fixtureTypes';
import { BookingApiFlow } from '@/flows/api/booking/bookingApi.flow';
import { monday } from '@/helpers/booking/time';

const weekByProject = new Map([
  ['api', 0],
  ['chromium', 0],
  ['webkit-393', 1],
  ['webkit-440', 2],
]);

export const bookingApiFlowFixtures: {
  bookingDate: FixtureFn<string>;
  bookingApiFlow: FixtureFn<
    BookingApiFlow,
    { bookingModel: BookingModel; bookingDate: string }
  >;
} = {
  bookingDate: async ({}, use, testInfo) => {
    const week = weekByProject.get(testInfo.project.name);
    if (week === undefined)
      throw new Error(`Assign a booking week to ${testInfo.project.name}.`);
    await use(monday(week));
  },
  bookingApiFlow: async ({ bookingModel, bookingDate }, use) => {
    await use(new BookingApiFlow(bookingModel, bookingDate));
  },
};
