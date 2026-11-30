import { expect, test as baseTest } from '@playwright/test';
import { bookingApiFlowFixtures } from '@/fixtures/booking/api/bookingApiFlow.fixtures';
import { bookingModelFixtures } from '@/fixtures/booking/api/bookingModel.fixtures';
import type { FixtureValues } from '@/fixtures/shared/fixtureTypes';

const apiFixtures = { ...bookingModelFixtures, ...bookingApiFlowFixtures };

export const test =
  baseTest.extend<FixtureValues<typeof apiFixtures>>(apiFixtures);
export { expect };
