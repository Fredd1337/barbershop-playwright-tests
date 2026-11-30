import { expect, type Locator, type Page } from "@playwright/test";

export class SelectControl {
  private readonly trigger: Locator;

  constructor(
    private readonly page: Page,
    private readonly testId: string,
  ) {
    this.trigger = page.getByTestId(testId);
  }

  async choose(value: number | string) {
    await this.trigger.click();
    await this.page.getByTestId(`${this.testId}-option-${value}`).click();
  }
}

export async function expectNoPageOverflow(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      ),
    )
    .toBeLessThanOrEqual(0);
}
