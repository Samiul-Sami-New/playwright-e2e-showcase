import { test, expect } from '../../fixtures/test';

const BACKPACK = 'Sauce Labs Backpack';
const BIKE_LIGHT = 'Sauce Labs Bike Light';

test.describe('Cart', () => {
  test('badge count follows items added and removed', async ({ loggedIn }) => {
    await expect(loggedIn.cartBadge).toHaveCount(0);

    await loggedIn.addToCart(BACKPACK);
    await expect(loggedIn.cartBadge).toHaveText('1');

    await loggedIn.addToCart(BIKE_LIGHT);
    await expect(loggedIn.cartBadge).toHaveText('2');

    await loggedIn.removeFromCart(BACKPACK);
    await expect(loggedIn.cartBadge).toHaveText('1');
  });

  test('cart keeps its items after a page reload', async ({ loggedIn, cartPage, page }) => {
    await loggedIn.addToCart(BACKPACK);
    await loggedIn.addToCart(BIKE_LIGHT);

    await page.reload();
    await loggedIn.openCart();

    await expect(cartPage.itemNames).toHaveText([BACKPACK, BIKE_LIGHT]);
  });
});
