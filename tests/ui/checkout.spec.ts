import { test, expect } from '../../fixtures/test';
import { CheckoutPage } from '../../pages/CheckoutPage';

const ITEMS = ['Sauce Labs Backpack', 'Sauce Labs Fleece Jacket'];
const CUSTOMER = { firstName: 'Test', lastName: 'Buyer', postalCode: '10001' };

test.describe('Checkout', () => {
  test('customer can buy two items and totals add up', async ({ loggedIn, cartPage, checkoutPage }) => {
    for (const item of ITEMS) await loggedIn.addToCart(item);
    await loggedIn.openCart();
    await expect(cartPage.itemNames).toHaveText(ITEMS);

    await cartPage.checkout();
    await checkoutPage.fillCustomer(CUSTOMER);

    // The overview must charge exactly the sum of the item prices, plus tax.
    const itemPrices = (await checkoutPage.itemPrices.allTextContents()).map(CheckoutPage.amount);
    const subtotal = CheckoutPage.amount(await checkoutPage.subtotal.textContent());
    const tax = CheckoutPage.amount(await checkoutPage.tax.textContent());
    const total = CheckoutPage.amount(await checkoutPage.total.textContent());

    expect(subtotal).toBeCloseTo(itemPrices.reduce((sum, p) => sum + p, 0), 2);
    expect(total).toBeCloseTo(subtotal + tax, 2);

    await checkoutPage.finish();
    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
  });

  test('checkout stops when postal code is missing', async ({ loggedIn, cartPage, checkoutPage }) => {
    await loggedIn.addToCart(ITEMS[0]);
    await loggedIn.openCart();
    await cartPage.checkout();

    await checkoutPage.fillCustomer({ ...CUSTOMER, postalCode: '' });

    await expect(checkoutPage.error).toHaveText('Error: Postal Code is required');
  });
});
