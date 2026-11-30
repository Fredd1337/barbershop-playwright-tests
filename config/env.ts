import type { StaffRole } from '@/types/booking';

const target = new URL(process.env.E2E_BASE_URL ?? 'http://localhost:3100');
if (
  target.protocol !== 'http:' ||
  !['127.0.0.1', 'localhost'].includes(target.hostname) ||
  target.href !== target.origin + '/'
) {
  throw new Error(
    'E2E_BASE_URL must be a local HTTP origin for a disposable test instance.',
  );
}

export const targetUrl = target.origin;

export function credentials(role: StaffRole) {
  const email = process.env[`BOOKING_DEMO_${role}_EMAIL`];
  const password = process.env[`BOOKING_DEMO_${role}_PASSWORD`];
  if (!email || !password)
    throw new Error(
      `Set the seeded ${role} credentials before running UI tests.`,
    );
  return { email, password };
}
