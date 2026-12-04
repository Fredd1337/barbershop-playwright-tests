import type { APIRequestContext } from '@playwright/test';
import { catalog } from '@/constants/booking';
import { slotStart } from '@/helpers/booking/time';
import type { Appointment, AppointmentSlots, Contact } from '@/types/booking';

export class BookingModel {
  constructor(private readonly request: APIRequestContext) {}

  private query(date: string, barberId: number) {
    return {
      date,
      barberId,
      locationId: catalog.locationId,
      serviceId: catalog.serviceId,
    };
  }

  async slots(date: string, barberId = catalog.ownerId) {
    return this.request.get('/api/booking/slots', {
      params: this.query(date, barberId),
    });
  }

  async availableStarts(date: string, barberId = catalog.ownerId) {
    const response = await this.slots(date, barberId);
    if (!response.ok())
      throw new Error(
        `Slot lookup for ${date} failed with HTTP ${response.status()}.`,
      );
    const body: AppointmentSlots = await response.json();
    return body.slots.map(({ startsAt }) => startsAt);
  }

  async reserve(
    date: string,
    time: string,
    contact: Contact,
    barberId = catalog.ownerId,
  ) {
    return this.reserveAt(date, slotStart(date, time), contact, barberId);
  }

  async reserveAt(
    date: string,
    startsAt: string,
    contact: Contact,
    barberId = catalog.ownerId,
  ) {
    return this.request.post('/api/booking/appointments', {
      data: {
        ...this.query(date, barberId),
        ...contact,
        startsAt,
      },
    });
  }

  async seedAppointment(
    date: string,
    time: string,
    contact: Contact,
    barberId: number,
  ): Promise<Appointment> {
    const response = await this.reserve(date, time, contact, barberId);
    if (response.status() !== 201) {
      throw new Error(
        `Could not create appointment fixture for barber ${barberId} at ${date} ${time}: HTTP ${response.status()}.`,
      );
    }
    return response.json();
  }
}
