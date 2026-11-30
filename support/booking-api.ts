import type { APIRequestContext } from "@playwright/test";
import { catalog, slotStart, type customer } from "./data";

export type Contact = ReturnType<typeof customer>;
export type Appointment = {
  id: number;
  startsAt: string;
  endsAt: string;
  status: string;
};
export type BookingFailure = { error: { code: string } };
type Slots = { slots: { startsAt: string; endsAt: string }[] };

export class BookingApi {
  constructor(private readonly request: APIRequestContext) {}

  private query(date: string, barberId: number) {
    return {
      date,
      barberId,
      locationId: catalog.locationId,
      serviceId: catalog.serviceId,
    };
  }

  async slots(date: string, barberId = catalog.owner.id) {
    return this.request.get("/api/booking/slots", {
      params: this.query(date, barberId),
    });
  }

  async availableStarts(date: string, barberId = catalog.owner.id) {
    const response = await this.slots(date, barberId);
    if (!response.ok())
      throw new Error(
        `Slot lookup for ${date} failed with HTTP ${response.status()}.`,
      );
    const body: Slots = await response.json();
    return body.slots.map(({ startsAt }) => startsAt);
  }

  async reserve(
    date: string,
    time: string,
    contact: Contact,
    barberId = catalog.owner.id,
  ) {
    return this.request.post("/api/booking/appointments", {
      data: {
        ...this.query(date, barberId),
        ...contact,
        startsAt: slotStart(date, time),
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
