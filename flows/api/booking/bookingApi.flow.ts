import { expect } from '@playwright/test';
import type { BookingModel } from '@/api-methods/booking/bookingModel';
import { catalog } from '@/constants/booking';
import { dateOffset, slotStart } from '@/helpers/booking/time';
import { bookingCases, customer } from '@/test-data/booking';
import type { StaffAppointment } from '@/types/booking';

export class BookingApiFlow {
  constructor(
    private readonly api: BookingModel,
    private readonly date: string,
  ) {}

  async seedStaffAppointments(): Promise<{
    own: StaffAppointment;
    other: StaffAppointment;
  }> {
    const own = customer();
    const other = customer();
    const ownAppointment = await this.api.seedAppointment(
      this.date,
      bookingCases.accessCheckStart,
      own,
      catalog.ownerId,
    );
    const otherAppointment = await this.api.seedAppointment(
      this.date,
      bookingCases.accessCheckStart,
      other,
      catalog.otherId,
    );

    return {
      own: { id: ownAppointment.id, contact: own },
      other: { id: otherAppointment.id, contact: other },
    };
  }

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
    const [first, second] = await Promise.all([
      this.api.reserve(this.date, time, customer()),
      this.api.reserve(this.date, time, customer()),
    ]);
    const [saved, conflict] =
      first.status() <= second.status() ? [first, second] : [second, first];

    expect([saved.status(), conflict.status()]).toEqual([201, 409]);
    expect(await saved.json()).toMatchObject({
      startsAt: slotStart(this.date, time),
      status: 'CONFIRMED',
    });
    expect(await conflict.json()).toMatchObject({
      error: { code: 'SLOT_UNAVAILABLE' },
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
      error: { code: 'SLOT_UNAVAILABLE' },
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
    const response = await this.api.slots('not-a-date');
    expect(response.status()).toBe(400);
    expect(await response.json()).toMatchObject({
      error: { code: 'INVALID_QUERY' },
    });
  }

  async expectPastDateRejected() {
    const past = dateOffset(-1);
    const availability = await this.api.slots(past);
    const reservation = await this.api.reserve(
      past,
      bookingCases.concurrentStart,
      customer(),
    );

    for (const response of [availability, reservation]) {
      expect(response.status()).toBe(400);
      expect(await response.json()).toMatchObject({
        error: { code: 'DATE_OUT_OF_RANGE' },
      });
    }
  }
}
