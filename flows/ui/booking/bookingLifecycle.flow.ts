import { expect, type Page } from '@playwright/test';
import type { BookingModel } from '@/api-methods/booking/bookingModel';
import { catalog } from '@/constants/booking';
import { slotStart } from '@/helpers/booking/time';
import { expectNoPageOverflow } from '@/helpers/ui/uiChecks';
import type { BookingPage } from '@/pages/ui/booking/booking.page';
import type { StaffPage } from '@/pages/ui/booking/staff.page';
import { bookingCases, customer } from '@/test-data/booking';

export class BookingLifecycleFlow {
  private readonly client = customer();
  private readonly original: string;
  private readonly moved: string;

  constructor(
    private readonly page: Page,
    private readonly booking: BookingPage,
    private readonly staff: StaffPage,
    private readonly api: BookingModel,
    private readonly date: string,
  ) {
    this.original = slotStart(date, bookingCases.originalStart);
    this.moved = slotStart(date, bookingCases.rescheduledStart);
  }

  async bookAppointment() {
    await this.booking.openSlots(catalog.ownerId, catalog.serviceId, this.date);
    await expectNoPageOverflow(this.page);
    await this.booking.confirm(this.original, this.client);
  }

  async expectBookingConfirmation() {
    await expect(this.booking.confirmation).toBeVisible();
  }

  async openAppointmentAsAdmin() {
    await this.staff.login('ADMIN');
    await this.staff.openCalendar(this.date);
    await expect(this.staff.calendarHeading).toBeVisible();
    await expectNoPageOverflow(this.page);
    await this.staff.clientLink(this.client.name).click();
  }

  async expectConfirmedAppointment() {
    await expect(this.staff.startTime).toHaveAttribute(
      'datetime',
      this.original,
    );
    await expect(this.staff.clientDetail(this.client.phone)).toBeVisible();
    await expect(this.staff.clientDetail(this.client.email)).toBeVisible();
    expect(await this.api.availableStarts(this.date)).not.toContain(
      this.original,
    );
  }

  async rescheduleAppointment() {
    await this.staff.openMove();
    await expectNoPageOverflow(this.page);
    await this.staff.moveTo(this.moved);
  }

  async expectRescheduledAppointment() {
    await expect(this.staff.startTime).toHaveAttribute('datetime', this.moved);
    const available = await this.api.availableStarts(this.date);
    expect(available).toContain(this.original);
    expect(available).not.toContain(this.moved);
  }

  async cancelAppointment() {
    await this.staff.cancel();
  }

  async expectCancelledAppointment() {
    await expect(this.staff.status).toHaveText('Скасовано');
    expect(await this.api.availableStarts(this.date)).toContain(this.moved);
  }
}
