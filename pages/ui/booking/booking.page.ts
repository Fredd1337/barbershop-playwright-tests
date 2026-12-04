import type { Locator, Page } from '@playwright/test';
import type { Contact } from '@/types/booking';
import { SelectControl } from '@/components/ui/select.component';

export class BookingPage {
  readonly confirmation: Locator;
  readonly nameInput: Locator;
  readonly fillSavedContactButton: Locator;
  readonly forgetContactButton: Locator;
  private readonly barberSelect: SelectControl;
  private readonly serviceSelect: SelectControl;
  private readonly dateValue: Locator;
  private readonly dateTrigger: Locator;
  private readonly nextMonth: Locator;
  private readonly findSlotsButton: Locator;
  private readonly contactGroup: Locator;
  private readonly phoneInput: Locator;
  private readonly emailInput: Locator;
  private readonly confirmButton: Locator;

  constructor(private readonly page: Page) {
    this.confirmation = page.getByRole('heading', {
      name: 'Запис підтверджено',
    });
    this.barberSelect = new SelectControl(page, 'booking-barber');
    this.serviceSelect = new SelectControl(page, 'booking-service');
    this.dateValue = page.getByTestId('booking-date-value');
    this.dateTrigger = page.getByTestId('booking-date');
    this.nextMonth = page.getByTestId('booking-date-next-month');
    this.findSlotsButton = page.getByRole('button', {
      name: 'Знайти вільний час',
    });
    this.contactGroup = page.getByRole('group', { name: 'Час і контакти' });
    this.nameInput = page.getByLabel('Ім’я', { exact: true });
    this.fillSavedContactButton = page.getByRole('button', {
      name: 'Підставити збережені контакти',
    });
    this.forgetContactButton = page.getByRole('button', {
      name: 'Забути контакти',
    });
    this.phoneInput = page.getByLabel('Телефон', { exact: true });
    this.emailInput = page.getByLabel('Електронна пошта (необов’язково)');
    this.confirmButton = page.getByRole('button', {
      name: 'Підтвердити запис',
    });
  }

  async openSlots(barberId: number, serviceId: number, date: string) {
    await this.page.goto('/booking');
    await this.barberSelect.choose(barberId);
    await this.serviceSelect.choose(serviceId);

    const selected = await this.dateValue.inputValue();
    await this.dateTrigger.click();
    if (selected.slice(0, 7) !== date.slice(0, 7)) {
      await this.nextMonth.click();
    }
    await this.dateOption(date).click();
    await this.findSlotsButton.click();
    await this.contactGroup.waitFor();
  }

  async confirm(startsAt: string, contact: Contact) {
    await this.slot(startsAt).click();
    await this.nameInput.fill(contact.name);
    await this.phoneInput.fill(contact.phone.slice(4));
    await this.emailInput.fill(contact.email);
    await this.confirmButton.click();
  }

  private dateOption(date: string) {
    return this.page.getByTestId(`booking-date-day-${date}`);
  }

  private slot(startsAt: string) {
    return this.page.getByTestId(`booking-slot-${startsAt}`);
  }
}
