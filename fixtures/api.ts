import { BookingApiFlow } from "../flows/api/booking-flow";
import { monday } from "../support/data";
import { bookingApiTest } from "./booking-api";

export const test = bookingApiTest.extend<{ bookingApiFlow: BookingApiFlow }>({
  bookingApiFlow: async ({ bookingApi }, use) => {
    await use(new BookingApiFlow(bookingApi, monday(0)));
  },
});
