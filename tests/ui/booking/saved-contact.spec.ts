import { targetUrl } from '@/config/env';
import { catalog } from '@/constants/booking';
import { expect, test } from '@/fixtures/booking/ui/index.fixtures';
import { expectNoPageOverflow } from '@/helpers/ui/uiChecks';
import { customer } from '@/test-data/booking';

const savedContact = customer();

test.use({
  storageState: {
    cookies: [],
    origins: [
      {
        origin: targetUrl,
        localStorage: [
          {
            name: 'barbershop.booking.contacts',
            value: JSON.stringify(savedContact),
          },
        ],
      },
    ],
  },
});

test('Q01-06 · forgetting a saved contact returns keyboard focus to the form', async ({
  bookingDate,
  bookingPage,
  page,
}) => {
  const openSlots = () =>
    bookingPage.openSlots(catalog.ownerId, catalog.serviceId, bookingDate);

  await test.step('Populate the form with the saved contact', async () => {
    await openSlots();
    await bookingPage.fillSavedContactButton.click();
    await expect(bookingPage.nameInput).toHaveValue(savedContact.name);
  });

  await test.step('Forget the stored contact and continue editing with the keyboard', async () => {
    await bookingPage.forgetContactButton.focus();
    await page.keyboard.press('Enter');
    await expect(bookingPage.forgetContactButton).toBeHidden();
    await expect(bookingPage.nameInput).toBeFocused();
    await expect(bookingPage.nameInput).toHaveValue(savedContact.name);
    await expectNoPageOverflow(page);
  });

  await test.step('The contact is unavailable after reopening the form', async () => {
    await openSlots();
    await expect(bookingPage.fillSavedContactButton).toBeHidden();
  });
});
