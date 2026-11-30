# cabinet.74 automation | TypeScript + Playwright

[![Checks](https://github.com/Fredd1337/barbershop-playwright-tests/actions/workflows/checks.yml/badge.svg)](https://github.com/Fredd1337/barbershop-playwright-tests/actions/workflows/checks.yml)

A QA automation portfolio covering public appointment booking and staff workflows. The [Python + pytest suite](https://github.com/Fredd1337/barbershop-pytest-tests) covers the same cases against the same application.

## Start with the code

- [Booking lifecycle and staff access](tests/ui/appointment.spec.ts) expresses each journey as business actions and assertions. The booking lifecycle checks that moving or canceling an appointment changes the public availability API.
- [Booking Page Object](pages/booking-page.ts) and [Staff Page Object](pages/staff-page.ts) initialize fixed locators in their constructors and use methods for data-driven locators. [Shared controls](pages/controls.ts) select custom dropdown options by stable test IDs and check for horizontal overflow.
- [Playwright fixtures](fixtures/test.ts) give each test a new browser context or API request context and select the test date for the active project. [Test data helpers](support/data.ts) use the studio’s timezone and generate synthetic contacts.
- [API cases](tests/api/booking.spec.ts) validate the HTTP contract through the [booking client](support/booking-api.ts). The concurrency test sends both requests before awaiting the results.
- [Playwright configuration](playwright.config.ts) defines the browser matrix, report formats, and failure artifacts.

## Coverage

| Case   | What the test verifies                                                                                                                                                         | Desktop Chromium | WebKit 393 × 852 | WebKit 440 × 956 |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :--------------: | :--------------: | :--------------: |
| Q01-01 | Customer books through the public form. Admin finds the appointment in the calendar, reschedules it, and cancels it. Availability releases the correct slot after each change. |        ✓         |        ✓         |        ✓         |
| Q01-02 | Guests are redirected to login. A barber can view their own appointment without customer contacts and receives a 404 for another barber’s appointment.                         |        ✓         |        ✓         |        ✓         |
| Q01-03 | Two simultaneous requests for one slot yield one confirmation and one conflict. The reserved slot disappears from availability.                                                |        ✓         |                  |                  |
| Q01-04 | A service can finish at the start of a break. A booking that overlaps that break is rejected.                                                                                  |        ✓         |                  |                  |
| Q01-05 | Availability rejects malformed dates. Availability and reservation both reject past dates.                                                                                     |        ✓         |                  |                  |

The API cases run once per suite because they exercise the same server for each browser. Both UI cases check horizontal page overflow. WebKit uses iPhone emulation.

Verified on 30 November 2026 against the production build and PostgreSQL 17. All nine test executions passed across the three profiles.

## Test environment

Use a local test instance of cabinet.74 with a fresh PostgreSQL database and synthetic data. The application repository is private. The public workflow runs static checks and collects tests. End-to-end execution runs in the application’s CI and requires an instance with this seed locally.

- HTTP origin in `E2E_BASE_URL` (default `http://localhost:3100`)
- Credentials in `BOOKING_DEMO_ADMIN_EMAIL`, `BOOKING_DEMO_ADMIN_PASSWORD`, `BOOKING_DEMO_BARBER_EMAIL`, and `BOOKING_DEMO_BARBER_PASSWORD`
- Active location ID 101 in `Europe/Kyiv` and active 45-minute service ID 101 named `Test Haircut`
- Two active barbers at the location. ID 101 is `Test Barber One` and ID 102 is `Test Barber Two`. The BARBER account is linked to ID 101.
- Both barbers work Monday–Friday, 10:00–13:00 and 14:00–18:00, with 15-minute slot steps. Keep external calendars disconnected.

The suite generates synthetic customer data and reserves a different Monday for each browser profile. Start with a fresh database for each full run or rerun. Some API scenarios intentionally leave confirmed appointments, and automatic retries are disabled.

## Run locally

Requirements are Node.js 22.13+, npm, and the seeded instance described above. Export the URL and credentials in the shell.

```sh
npm ci
npx playwright install chromium webkit
npm run check
npm test -- --list
npm test
```

On a fresh Linux machine, add `--with-deps` to the browser install command. For a targeted run against a fresh database, use `npm test -- --project=webkit-393 --grep Q01-01`.

Open the HTML report with `npm run report`. JUnit XML is saved to `test-results/junit.xml`. Failed browser tests retain traces and screenshots. Open a trace with `npx playwright show-trace path/to/trace.zip`.
