import { BookingLifecycleFlow } from "../flows/ui/booking-lifecycle-flow";
import { StaffAccessFlow } from "../flows/ui/staff-access-flow";
import { BookingPage } from "../pages/booking-page";
import { StaffPage } from "../pages/staff-page";
import { monday } from "../support/data";
import { bookingApiTest } from "./booking-api";

const weeksByProject = new Map([
  ["chromium", 0],
  ["webkit-393", 1],
  ["webkit-440", 2],
]);

export const test = bookingApiTest.extend<{
  bookingLifecycle: BookingLifecycleFlow;
  staffAccess: StaffAccessFlow;
  date: string;
}>({
  date: async ({}, use, testInfo) => {
    const week = weeksByProject.get(testInfo.project.name);
    if (week === undefined)
      throw new Error(`Assign a booking week to ${testInfo.project.name}.`);
    await use(monday(week));
  },
  bookingLifecycle: async ({ page, bookingApi, date }, use) => {
    await use(
      new BookingLifecycleFlow(
        page,
        new BookingPage(page),
        new StaffPage(page),
        bookingApi,
        date,
      ),
    );
  },
  staffAccess: async ({ page, bookingApi, date }, use) => {
    await use(new StaffAccessFlow(page, new StaffPage(page), bookingApi, date));
  },
});
