import { expect, type Page } from "@playwright/test";

export async function chooseOption(
  page: Page,
  label: string,
  option: string | RegExp,
) {
  await page.getByRole("button", { name: new RegExp(`^${label} `) }).click();
  await page
    .getByRole("option", { name: option, exact: typeof option === "string" })
    .click();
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
