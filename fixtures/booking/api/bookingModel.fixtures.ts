import type { APIRequestContext } from '@playwright/test';
import { BookingModel } from '@/api-methods/booking/bookingModel';
import type { FixtureFn } from '@/fixtures/shared/fixtureTypes';

export const bookingModelFixtures: {
  bookingModel: FixtureFn<BookingModel, { request: APIRequestContext }>;
} = {
  bookingModel: async ({ request }, use) => {
    await use(new BookingModel(request));
  },
};
