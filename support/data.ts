import { randomInt, randomUUID } from "node:crypto";

export const catalog = {
  locationId: 101,
  serviceId: 101,
  owner: { id: 101, name: "Test Barber One" },
  other: { id: 102, name: "Test Barber Two" },
  serviceName: "Test Haircut",
};
export const timezone = "Europe/Kyiv";

export function dateOffset(days: number, now = new Date()) {
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: timezone }).format(
    now,
  );
  const utc = new Date(today + "T00:00:00Z");
  utc.setUTCDate(utc.getUTCDate() + days);
  return utc.toISOString().slice(0, 10);
}

export function monday(week: number) {
  const now = new Date();
  const earliest = dateOffset(1, now);
  const weekday = new Date(earliest + "T00:00:00Z").getUTCDay();
  return dateOffset(1 + ((8 - weekday) % 7) + week * 7, now);
}

export function slotStart(date: string, time: string) {
  const wallClockAsUtc = new Date(`${date}T${time}:00Z`);
  const offset = new Intl.DateTimeFormat("en", {
    timeZone: timezone,
    timeZoneName: "longOffset",
  })
    .formatToParts(wallClockAsUtc)
    .find(({ type }) => type === "timeZoneName")?.value;
  if (!offset?.startsWith("GMT+") && !offset?.startsWith("GMT-")) {
    throw new Error(`Expected a UTC offset for ${timezone}; got ${offset}`);
  }
  return new Date(`${date}T${time}:00${offset.slice(3)}`).toISOString();
}

export function customer() {
  const identity = randomUUID().slice(0, 12);
  return {
    name: `Test Client ${identity}`,
    phone: `+38000${String(randomInt(10_000_000)).padStart(7, "0")}`,
    email: `${identity}@example.test`,
  };
}

export function credentials(role: "ADMIN" | "BARBER") {
  const email = process.env[`BOOKING_DEMO_${role}_EMAIL`];
  const password = process.env[`BOOKING_DEMO_${role}_PASSWORD`];
  if (!email || !password)
    throw new Error(
      `Set the seeded ${role} credentials before running UI tests.`,
    );
  return { email, password };
}
