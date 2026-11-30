import { defineConfig, devices } from "@playwright/test";

const target = new URL(process.env.E2E_BASE_URL ?? "http://localhost:3100");
if (
  target.protocol !== "http:" ||
  !["127.0.0.1", "localhost"].includes(target.hostname) ||
  target.href !== target.origin + "/"
) {
  throw new Error(
    "E2E_BASE_URL must be a local HTTP origin for a disposable test instance.",
  );
}

export default defineConfig({
  testDir: "./tests",
  forbidOnly: Boolean(process.env.CI),
  fullyParallel: true,
  workers: 3,
  reporter: [
    ["list"],
    ["html", { open: "never" }],
    ["junit", { outputFile: "test-results/junit.xml" }],
  ],
  use: {
    baseURL: target.origin,
    locale: "uk-UA",
    timezoneId: "Europe/Kyiv",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    {
      name: "webkit-393",
      testMatch: "**/ui/*.spec.ts",
      use: {
        ...devices["iPhone 14 Pro"],
        defaultBrowserType: "webkit",
        viewport: { width: 393, height: 852 },
      },
    },
    {
      name: "webkit-440",
      testMatch: "**/ui/*.spec.ts",
      use: {
        ...devices["iPhone 14 Pro"],
        defaultBrowserType: "webkit",
        viewport: { width: 440, height: 956 },
      },
    },
  ],
});
