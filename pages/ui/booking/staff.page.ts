import { expect, type Locator, type Page } from '@playwright/test';
import { credentials } from '@/config/ui/staffAuth';
import { SelectControl } from '@/components/ui/select.component';

import type { StaffRole } from '@/types/booking';

export class StaffPage {
  readonly calendarHeading: Locator;
  readonly startTime: Locator;
  readonly status: Locator;
  private readonly calendarAppointments: Locator;
  private readonly loginEmail: Locator;
  private readonly loginPassword: Locator;
  private readonly loginButton: Locator;
  private readonly moveLink: Locator;
  private readonly moveHeading: Locator;
  private readonly slotSelect: SelectControl;
  private readonly moveButton: Locator;
  private readonly statusSelect: SelectControl;
  private readonly applyStatusButton: Locator;

  constructor(private readonly page: Page) {
    this.calendarHeading = page.getByRole('heading', {
      name: 'Календар записів',
    });
    this.startTime = page.getByTestId('staff-appointment-start');
    this.status = page.getByTestId('staff-appointment-status');
    this.calendarAppointments = page.getByTestId('staff-calendar-appointment');
    this.loginEmail = page.getByLabel('Email');
    this.loginPassword = page.getByLabel('Пароль');
    this.loginButton = page.getByRole('button', {
      name: 'Увійти',
      exact: true,
    });
    this.moveLink = page.getByRole('link', { name: 'Перенести запис' });
    this.moveHeading = page.getByRole('heading', {
      name: /^Перенести запис №/,
    });
    this.slotSelect = new SelectControl(page, 'staff-slot');
    this.moveButton = page.getByRole('button', { name: 'Перенести запис' });
    this.statusSelect = new SelectControl(page, 'staff-status');
    this.applyStatusButton = page.getByRole('button', {
      name: 'Змінити статус',
    });
  }

  clientLink(name: string) {
    return this.calendarAppointments.and(this.page.getByRole('link', { name }));
  }

  appointmentHeading(id: number) {
    return this.page.getByRole('heading', {
      name: `Запис №${id}`,
      exact: true,
    });
  }

  clientDetail(value: string) {
    return this.page.getByText(value, { exact: true });
  }

  openCalendar(date: string) {
    return this.page.goto(`/admin?date=${date}`);
  }

  openAppointment(id: number) {
    return this.page.goto(`/admin/appointments/${id}`);
  }

  async login(role: StaffRole) {
    const account = credentials(role);
    await this.page.goto('/admin/login');
    await this.loginEmail.fill(account.email);
    await this.loginPassword.fill(account.password);
    await this.loginButton.click();
    await expect(this.calendarHeading).toBeVisible();
  }

  async openMove() {
    await this.moveLink.click();
    await this.moveHeading.waitFor();
  }

  async moveTo(startsAt: string) {
    await this.slotSelect.choose(startsAt);
    await this.moveButton.click();
  }

  async cancel() {
    await this.statusSelect.choose('CANCELLED');
    await this.applyStatusButton.click();
  }
}
