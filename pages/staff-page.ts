import { expect, type Page } from "@playwright/test";
import { credentials } from "../support/data";
import { chooseOption } from "./controls";

export class StaffPage {
  constructor(private readonly page: Page) {}

  calendarHeading = () =>
    this.page.getByRole("heading", { name: "Календар записів" });
  clientLink = (name: string) =>
    this.page.getByRole("link", { name: new RegExp(name) });
  appointmentHeading = (id: number) =>
    this.page.getByRole("heading", { name: `Запис №${id}`, exact: true });
  startTime = () => this.page.locator("main time");
  status = (label: string) =>
    this.page.locator("main dd").getByText(label, { exact: true });
  clientDetail = (value: string) => this.page.getByText(value, { exact: true });

  openCalendar(date: string) {
    return this.page.goto(`/admin?date=${date}`);
  }

  openAppointment(id: number) {
    return this.page.goto(`/admin/appointments/${id}`);
  }

  async login(role: "ADMIN" | "BARBER") {
    const account = credentials(role);
    await this.page.goto("/admin/login");
    await this.page.getByLabel("Email").fill(account.email);
    await this.page.getByLabel("Пароль").fill(account.password);
    await this.page
      .getByRole("button", { name: "Увійти", exact: true })
      .click();
    await expect(this.calendarHeading()).toBeVisible();
  }

  async openMove() {
    await this.page.getByRole("link", { name: "Перенести запис" }).click();
    await this.page
      .getByRole("heading", { name: /^Перенести запис №/ })
      .waitFor();
  }

  async moveTo(time: string) {
    await chooseOption(this.page, "Час", new RegExp(`^${time} `));
    await this.page.getByRole("button", { name: "Перенести запис" }).click();
  }

  async cancel() {
    await chooseOption(this.page, "Новий статус", "Скасовано");
    await this.page.getByRole("button", { name: "Змінити статус" }).click();
  }
}
