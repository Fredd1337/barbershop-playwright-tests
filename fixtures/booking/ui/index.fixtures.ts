import { expect, test as apiTest } from '@/fixtures/booking/api/index.fixtures';
import { appointmentFixtures } from '@/fixtures/booking/ui/appointment.fixtures';
import type { FixtureValues } from '@/fixtures/shared/fixtureTypes';

export const test =
  apiTest.extend<FixtureValues<typeof appointmentFixtures>>(
    appointmentFixtures,
  );
export { expect };
