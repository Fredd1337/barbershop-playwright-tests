import { expect, type Page } from '@playwright/test';
import { expectNoPageOverflow } from '@/helpers/common/uiChecks';
import type { StaffPage } from '@/pages/booking/staff.page';
import type { StaffAppointment } from '@/types/booking';

export class StaffAccessFlow {
  constructor(
    private readonly page: Page,
    private readonly staff: StaffPage,
    private readonly date: string,
  ) {}

  async expectGuestRedirect(appointmentId: number) {
    await this.staff.openAppointment(appointmentId);
    await expect(this.page).toHaveURL(/\/admin\/login$/);
  }

  async openCalendarAndVerifyBarberScope(
    own: StaffAppointment,
    other: StaffAppointment,
  ) {
    await this.staff.login('BARBER');
    await this.staff.openCalendar(this.date);
    await expect(this.staff.clientLink(own.contact.name)).toBeVisible();
    await expect(this.staff.clientLink(other.contact.name)).toHaveCount(0);
    await expectNoPageOverflow(this.page);
  }

  async expectOwnAppointmentWithoutContacts(own: StaffAppointment) {
    await this.staff.clientLink(own.contact.name).click();
    await expect(this.staff.appointmentHeading(own.id)).toBeVisible();
    await expect(this.staff.clientDetail(own.contact.name)).toBeVisible();
    await expect(this.staff.clientDetail(own.contact.phone)).toHaveCount(0);
    await expect(this.staff.clientDetail(own.contact.email)).toHaveCount(0);
  }

  async expectOtherAppointmentDenied(other: StaffAppointment) {
    const denied = await this.staff.openAppointment(other.id);
    expect(denied?.status()).toBe(404);
    await expect(this.staff.clientDetail(other.contact.name)).toHaveCount(0);
  }
}
