import { expect, type Page } from "@playwright/test";
import type { BookingPage } from "../../pages/booking-page";
import { expectNoPageOverflow } from "../../pages/controls";
import type { StaffPage } from "../../pages/staff-page";
import type { BookingApi } from "../../api/booking-api";
import { catalog, customer, slotStart } from "../../support/data";

export class BookingLifecycleFlow {
  private readonly client = customer();
  private readonly original: string;
  private readonly moved: string;

  constructor(
    private readonly page: Page,
    private readonly booking: BookingPage,
    private readonly staff: StaffPage,
    private readonly api: BookingApi,
    private readonly date: string,
  ) {
    this.original = slotStart(date, "15:00");
    this.moved = slotStart(date, "16:00");
  }

  async bookAndVerifyConfirmation() {
    await this.booking.openSlots(catalog.ownerId, catalog.serviceId, this.date);
    await expectNoPageOverflow(this.page);
    await this.booking.confirm(this.original, this.client);
    await expect(this.booking.confirmation).toBeVisible();
  }

  async openConfirmedAppointmentAsAdmin() {
    await this.staff.login("ADMIN");
    await this.staff.openCalendar(this.date);
    await expect(this.staff.calendarHeading).toBeVisible();
    await expectNoPageOverflow(this.page);
    await this.staff.clientLink(this.client.name).click();
    await expect(this.staff.startTime).toHaveAttribute(
      "datetime",
      this.original,
    );
    await expect(this.staff.clientDetail(this.client.phone)).toBeVisible();
    await expect(this.staff.clientDetail(this.client.email)).toBeVisible();
    expect(await this.api.availableStarts(this.date)).not.toContain(
      this.original,
    );
  }

  async rescheduleAndVerifyAvailability() {
    await this.staff.openMove();
    await expectNoPageOverflow(this.page);
    await this.staff.moveTo(this.moved);
    await expect(this.staff.startTime).toHaveAttribute("datetime", this.moved);
    const available = await this.api.availableStarts(this.date);
    expect(available).toContain(this.original);
    expect(available).not.toContain(this.moved);
  }

  async cancelAndVerifySlotReleased() {
    await this.staff.cancel();
    await expect(this.staff.status).toHaveText("Скасовано");
    expect(await this.api.availableStarts(this.date)).toContain(this.moved);
  }
}
