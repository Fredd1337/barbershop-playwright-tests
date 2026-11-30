import { test } from "../../fixtures/ui";

test("Q01-01 · customer books and staff reschedules and cancels", async ({
  bookingLifecycle,
}) => {
  await test.step("The customer books a slot and sees confirmation", () =>
    bookingLifecycle.bookAndVerifyConfirmation());
  await test.step("The administrator finds the confirmed booking in the calendar", () =>
    bookingLifecycle.openConfirmedAppointmentAsAdmin());
  await test.step("Rescheduling releases the original slot and reserves the new one", () =>
    bookingLifecycle.rescheduleAndVerifyAvailability());
  await test.step("Cancellation releases the new slot", () =>
    bookingLifecycle.cancelAndVerifySlotReleased());
});

test("Q01-02 · a barber sees only their appointments and no customer contacts", async ({
  staffAccess,
}) => {
  const { ownId, otherId } =
    await test.step("Prepare an appointment for each barber", () =>
      staffAccess.seedAppointments());

  await test.step("A guest is redirected to staff sign-in", () =>
    staffAccess.expectGuestRedirect(ownId));
  await test.step("The barber sees only their own appointment in the calendar", () =>
    staffAccess.openCalendarAndVerifyBarberScope());
  await test.step("The barber can open their appointment with contact details hidden", () =>
    staffAccess.expectOwnAppointmentWithoutContacts(ownId));
  await test.step("Opening the other barber’s appointment returns 404", () =>
    staffAccess.expectOtherAppointmentDenied(otherId));
});
