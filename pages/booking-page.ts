import type { Page } from "@playwright/test";
import type { Contact } from "../support/booking-api";
import { chooseOption } from "./controls";

export class BookingPage {
  constructor(private readonly page: Page) {}

  confirmation = () =>
    this.page.getByRole("heading", { name: "Запис підтверджено" });

  async openSlots(barber: string, service: string, date: string) {
    await this.page.goto("/booking");
    await chooseOption(this.page, "Майстер", barber);
    await chooseOption(this.page, "Послуга", service);
    const selected = await this.page.locator('input[name="date"]').inputValue();
    await this.page.getByRole("button", { name: /^Дата / }).click();
    if (selected.slice(0, 7) !== date.slice(0, 7)) {
      await this.page.getByRole("button", { name: "Наступний місяць" }).click();
    }
    const label = await this.page.evaluate(
      (iso) =>
        new Intl.DateTimeFormat("uk-UA", {
          dateStyle: "full",
          timeZone: "UTC",
        }).format(new Date(iso)),
      date,
    );
    await this.page.getByRole("button", { name: label, exact: true }).click();
    await this.page.getByRole("button", { name: "Знайти вільний час" }).click();
    await this.page.getByRole("group", { name: "Час і контакти" }).waitFor();
  }

  async confirm(time: string, contact: Contact) {
    await this.page.getByText(time, { exact: true }).click();
    await this.page.getByLabel("Ім’я", { exact: true }).fill(contact.name);
    await this.page
      .getByLabel("Телефон", { exact: true })
      .fill(contact.phone.slice(4));
    await this.page
      .getByLabel("Електронна пошта (необов’язково)")
      .fill(contact.email);
    await this.page.getByRole("button", { name: "Підтвердити запис" }).click();
  }
}
