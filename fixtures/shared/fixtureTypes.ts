import type { TestInfo } from '@playwright/test';

export type FixtureFn<Value, Dependencies extends object = object> = (
  dependencies: Dependencies,
  use: (value: Value) => Promise<void>,
  testInfo: TestInfo,
) => Promise<void>;

export type FixtureValues<Fixtures> = {
  [Key in keyof Fixtures]: Fixtures[Key] extends FixtureFn<infer Value, never>
    ? Value
    : never;
};
