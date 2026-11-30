import { test as base } from "@playwright/test";
import { BookingApi } from "../api/booking-api";

export const bookingApiTest = base.extend<{ bookingApi: BookingApi }>({
  bookingApi: async ({ request }, use) => use(new BookingApi(request)),
});
