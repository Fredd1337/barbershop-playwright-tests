import { test } from "../../fixtures/api";

test("Q01-03 · concurrent requests produce one appointment and one conflict", async ({
  bookingApiFlow,
}) => {
  const time = "10:00";

  await test.step("The barber has a free slot", () =>
    bookingApiFlow.expectAvailable(time));
  await test.step("Only one simultaneous reservation succeeds", () =>
    bookingApiFlow.expectOneReservationWins(time));
  await test.step("The reserved slot disappears from availability", () =>
    bookingApiFlow.expectUnavailable(time));
});

test("Q01-04 · a service may end at closing but cannot cross a break", async ({
  bookingApiFlow,
}) => {
  const lastValidStart = "12:15";
  const overlappingStart = "12:30";

  await test.step("Availability stops at the start of the break", () =>
    bookingApiFlow.expectBreakAvailability(lastValidStart, overlappingStart));
  await test.step("A reservation crossing the break is rejected", () =>
    bookingApiFlow.expectOverlappingReservationRejected(overlappingStart));
  await test.step("A reservation ending exactly at the break succeeds", () =>
    bookingApiFlow.expectReservationEndsAt(lastValidStart, "13:00"));
});

test("Q01-05 · rejects malformed and past booking dates", async ({
  bookingApiFlow,
}) => {
  await test.step("Availability rejects a malformed date", () =>
    bookingApiFlow.expectMalformedDateRejected());
  await test.step("Availability and reservation both reject a past date", () =>
    bookingApiFlow.expectPastDateRejected());
});
