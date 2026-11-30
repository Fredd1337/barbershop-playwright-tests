import type { StaffRole } from '@/types/booking';

export function credentials(role: StaffRole) {
  const email = process.env[`BOOKING_DEMO_${role}_EMAIL`];
  const password = process.env[`BOOKING_DEMO_${role}_PASSWORD`];
  if (!email || !password)
    throw new Error(
      `Set the seeded ${role} credentials before running UI tests.`,
    );
  return { email, password };
}
