import { timezone } from '@/constants/booking';

export function dateOffset(days: number, now = new Date()) {
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: timezone }).format(
    now,
  );
  const utc = new Date(today + 'T00:00:00Z');
  utc.setUTCDate(utc.getUTCDate() + days);
  return utc.toISOString().slice(0, 10);
}

export function bookingDayForAttempt(week: number, retry: number) {
  const now = new Date();
  const earliest = dateOffset(1, now);
  const weekday = new Date(earliest + 'T00:00:00Z').getUTCDay();
  return dateOffset(1 + ((8 - weekday) % 7) + week * 7 + retry, now);
}

export function slotStart(date: string, time: string) {
  const wallClockAsUtc = new Date(`${date}T${time}:00Z`);
  const offset = new Intl.DateTimeFormat('en', {
    timeZone: timezone,
    timeZoneName: 'longOffset',
  })
    .formatToParts(wallClockAsUtc)
    .find(({ type }) => type === 'timeZoneName')?.value;
  if (!offset?.startsWith('GMT+') && !offset?.startsWith('GMT-')) {
    throw new Error(`Expected a UTC offset for ${timezone}; got ${offset}`);
  }
  return new Date(`${date}T${time}:00${offset.slice(3)}`).toISOString();
}
