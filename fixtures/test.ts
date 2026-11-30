import { test as base } from "@playwright/test";
import { BookingPage } from "../pages/booking-page";
import { StaffPage } from "../pages/staff-page";
import { BookingApi } from "../support/booking-api";
import { monday } from "../support/data";

const weeksByProject = new Map([
  ["chromium", 0],
  ["webkit-393", 1],
  ["webkit-440", 2],
]);

export const test = base.extend<{
  book: BookingPage;
  staff: StaffPage;
  api: BookingApi;
  date: string;
}>({
  book: async ({ page }, use) => use(new BookingPage(page)),
  staff: async ({ page }, use) => use(new StaffPage(page)),
  api: async ({ request }, use) => use(new BookingApi(request)),
  date: async ({}, use, testInfo) => {
    const week = weeksByProject.get(testInfo.project.name);
    if (week === undefined)
      throw new Error(`Assign a booking week to ${testInfo.project.name}.`);
    await use(monday(week));
  },
});

export { expect } from "@playwright/test";
