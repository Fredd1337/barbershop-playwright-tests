import { randomInt, randomUUID } from 'node:crypto';
import type { Contact } from '@/types/booking';

export function customer(): Contact {
  const identity = randomUUID().slice(0, 12);
  return {
    name: `Test Client ${identity}`,
    phone: `+38000${String(randomInt(10_000_000)).padStart(7, '0')}`,
    email: `${identity}@example.test`,
  };
}

export const bookingCases = {
  concurrentStart: '10:00',
  lastStartBeforeBreak: '12:15',
  overlappingStart: '12:30',
  breakStart: '13:00',
  accessCheckStart: '14:00',
  originalStart: '15:00',
  rescheduledStart: '16:00',
};
