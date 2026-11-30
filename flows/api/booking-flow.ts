import { expect } from "@playwright/test";
import type { BookingApi } from "../../api/booking-api";
import { customer, dateOffset, slotStart } from "../../support/data";

export class BookingApiFlow {
  constructor(
    private readonly api: BookingApi,
    private readonly date: string,
  ) {}

  async expectAvailable(time: string) {
    expect(await this.api.availableStarts(this.date)).toContain(
      slotStart(this.date, time),
    );
  }

  async expectUnavailable(time: string) {
    expect(await this.api.availableStarts(this.date)).not.toContain(
      slotStart(this.date, time),
    );
  }

  async expectOneReservationWins(time: string) {
    const attempts = await Promise.all([
      this.api.reserve(this.date, time, customer()),
      this.api.reserve(this.date, time, customer()),
    ]);
    const [saved, conflict] = attempts.sort(
      (left, right) => left.status() - right.status(),
    );

    expect([saved.status(), conflict.status()]).toEqual([201, 409]);
    expect(await saved.json()).toMatchObject({
      startsAt: slotStart(this.date, time),
      status: "CONFIRMED",
    });
    expect(await conflict.json()).toMatchObject({
      error: { code: "SLOT_UNAVAILABLE" },
    });
  }

  async expectBreakAvailability(
    lastValidStart: string,
    overlappingStart: string,
  ) {
    const starts = await this.api.availableStarts(this.date);
    expect(starts).toContain(slotStart(this.date, lastValidStart));
    expect(starts).not.toContain(slotStart(this.date, overlappingStart));
  }

  async expectOverlappingReservationRejected(time: string) {
    const response = await this.api.reserve(this.date, time, customer());
    expect(response.status()).toBe(409);
    expect(await response.json()).toMatchObject({
      error: { code: "SLOT_UNAVAILABLE" },
    });
  }

  async expectReservationEndsAt(time: string, end: string) {
    const response = await this.api.reserve(this.date, time, customer());
    expect(response.status()).toBe(201);
    expect(await response.json()).toMatchObject({
      endsAt: slotStart(this.date, end),
    });
  }

  async expectMalformedDateRejected() {
    const response = await this.api.slots("not-a-date");
    expect(response.status()).toBe(400);
    expect(await response.json()).toMatchObject({
      error: { code: "INVALID_QUERY" },
    });
  }

  async expectPastDateRejected() {
    const past = dateOffset(-1);
    const availability = await this.api.slots(past);
    const reservation = await this.api.reserve(past, "10:00", customer());

    for (const response of [availability, reservation]) {
      expect(response.status()).toBe(400);
      expect(await response.json()).toMatchObject({
        error: { code: "DATE_OUT_OF_RANGE" },
      });
    }
  }
}
