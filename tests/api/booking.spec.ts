import { expect, test } from "../../fixtures/test";
import type { Appointment, BookingFailure } from "../../support/booking-api";
import { customer, dateOffset, slotStart } from "../../support/data";

test("Q01-03 · concurrent requests produce one appointment and one conflict", async ({
  api,
  date,
}) => {
  const startsAt = slotStart(date, "10:00");
  expect(await api.availableStarts(date)).toContain(startsAt);
  const responses = await Promise.all([
    api.reserve(date, "10:00", customer()),
    api.reserve(date, "10:00", customer()),
  ]);
  responses.sort((left, right) => left.status() - right.status());
  expect(responses.map((response) => response.status())).toEqual([201, 409]);
  const saved: Appointment = await responses[0].json();
  const conflict: BookingFailure = await responses[1].json();
  expect(saved).toMatchObject({ startsAt, status: "CONFIRMED" });
  expect(conflict.error.code).toBe("SLOT_UNAVAILABLE");
  expect(await api.availableStarts(date)).not.toContain(startsAt);
});

test("Q01-04 · a service may end at closing but cannot cross a break", async ({
  api,
  date,
}) => {
  const starts = await api.availableStarts(date);
  expect(starts).toContain(slotStart(date, "12:15"));
  expect(starts).not.toContain(slotStart(date, "12:30"));
  const rejected = await api.reserve(date, "12:30", customer());
  expect(rejected.status()).toBe(409);
  expect(await rejected.json()).toMatchObject({
    error: { code: "SLOT_UNAVAILABLE" },
  });
  const accepted = await api.reserve(date, "12:15", customer());
  expect(accepted.status()).toBe(201);
  expect(await accepted.json()).toMatchObject({
    endsAt: slotStart(date, "13:00"),
  });
});

test("Q01-05 · rejects malformed and past booking dates", async ({ api }) => {
  const malformed = await api.slots("not-a-date");
  expect(malformed.status()).toBe(400);
  expect(await malformed.json()).toMatchObject({
    error: { code: "INVALID_QUERY" },
  });
  const past = dateOffset(-1);
  const availability = await api.slots(past);
  const reservation = await api.reserve(past, "10:00", customer());
  for (const response of [availability, reservation]) {
    expect(response.status()).toBe(400);
    expect(await response.json()).toMatchObject({
      error: { code: "DATE_OUT_OF_RANGE" },
    });
  }
});
