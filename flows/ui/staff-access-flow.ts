import { expect, type Page } from "@playwright/test";
import { expectNoPageOverflow } from "../../pages/controls";
import type { StaffPage } from "../../pages/staff-page";
import type { BookingApi } from "../../api/booking-api";
import { catalog, customer } from "../../support/data";

export class StaffAccessFlow {
  private readonly ownClient = customer();
  private readonly otherClient = customer();

  constructor(
    private readonly page: Page,
    private readonly staff: StaffPage,
    private readonly api: BookingApi,
    private readonly date: string,
  ) {}

  async seedAppointments() {
    const own = await this.api.seedAppointment(
      this.date,
      "14:00",
      this.ownClient,
      catalog.ownerId,
    );
    const other = await this.api.seedAppointment(
      this.date,
      "14:00",
      this.otherClient,
      catalog.otherId,
    );
    return { ownId: own.id, otherId: other.id };
  }

  async expectGuestRedirect(appointmentId: number) {
    await this.staff.openAppointment(appointmentId);
    await expect(this.page).toHaveURL(/\/admin\/login$/);
  }

  async openCalendarAndVerifyBarberScope() {
    await this.staff.login("BARBER");
    await this.staff.openCalendar(this.date);
    await expect(this.staff.clientLink(this.ownClient.name)).toBeVisible();
    await expect(this.staff.clientLink(this.otherClient.name)).toHaveCount(0);
    await expectNoPageOverflow(this.page);
  }

  async expectOwnAppointmentWithoutContacts(appointmentId: number) {
    await this.staff.clientLink(this.ownClient.name).click();
    await expect(this.staff.appointmentHeading(appointmentId)).toBeVisible();
    await expect(this.staff.clientDetail(this.ownClient.name)).toBeVisible();
    await expect(this.staff.clientDetail(this.ownClient.phone)).toHaveCount(0);
    await expect(this.staff.clientDetail(this.ownClient.email)).toHaveCount(0);
  }

  async expectOtherAppointmentDenied(appointmentId: number) {
    const denied = await this.staff.openAppointment(appointmentId);
    expect(denied?.status()).toBe(404);
    await expect(this.staff.clientDetail(this.otherClient.name)).toHaveCount(0);
  }
}
