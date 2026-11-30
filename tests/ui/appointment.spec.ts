import { expect, test } from "../../fixtures/test";
import { expectNoPageOverflow } from "../../pages/controls";
import { catalog, customer, slotStart } from "../../support/data";

test("Q01-01 · customer books and staff reschedules and cancels", async ({
  page,
  book,
  staff,
  api,
  date,
}) => {
  const client = customer();
  const original = slotStart(date, "15:00");
  const moved = slotStart(date, "16:00");

  await book.openSlots(catalog.owner.name, catalog.serviceName, date);
  await expectNoPageOverflow(page);
  await book.confirm("15:00", client);
  await expect(book.confirmation()).toBeVisible();

  await staff.login("ADMIN");
  await staff.openCalendar(date);
  await expect(staff.calendarHeading()).toBeVisible();
  await expectNoPageOverflow(page);
  await staff.clientLink(client.name).click();
  await expect(staff.startTime()).toHaveAttribute("datetime", original);
  await expect(staff.clientDetail(client.phone)).toBeVisible();
  await expect(staff.clientDetail(client.email)).toBeVisible();
  expect(await api.availableStarts(date)).not.toContain(original);

  await staff.openMove();
  await expectNoPageOverflow(page);
  await staff.moveTo("16:00");
  await expect(staff.startTime()).toHaveAttribute("datetime", moved);
  const afterMove = await api.availableStarts(date);
  expect(afterMove).toContain(original);
  expect(afterMove).not.toContain(moved);

  await staff.cancel();
  await expect(staff.status("Скасовано")).toBeVisible();
  expect(await api.availableStarts(date)).toContain(moved);
});

test("Q01-02 · a barber sees only their appointments and no customer contacts", async ({
  page,
  staff,
  api,
  date,
}) => {
  const ownClient = customer();
  const otherClient = customer();
  const own = await api.seedAppointment(
    date,
    "14:00",
    ownClient,
    catalog.owner.id,
  );
  const other = await api.seedAppointment(
    date,
    "14:00",
    otherClient,
    catalog.other.id,
  );

  await staff.openAppointment(own.id);
  await expect(page).toHaveURL(/\/admin\/login$/);
  await staff.login("BARBER");
  await staff.openCalendar(date);
  await expect(staff.clientLink(ownClient.name)).toBeVisible();
  await expect(staff.clientLink(otherClient.name)).toHaveCount(0);
  await expectNoPageOverflow(page);

  await staff.clientLink(ownClient.name).click();
  await expect(staff.appointmentHeading(own.id)).toBeVisible();
  await expect(staff.clientDetail(ownClient.name)).toBeVisible();
  await expect(staff.clientDetail(ownClient.phone)).toHaveCount(0);
  await expect(staff.clientDetail(ownClient.email)).toHaveCount(0);
  const denied = await staff.openAppointment(other.id);
  expect(denied?.status()).toBe(404);
  await expect(staff.clientDetail(otherClient.name)).toHaveCount(0);
});
