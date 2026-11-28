import { test, expect } from '../../fixtures/test';
import { requireEnv } from '../../utils/env';

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user can log in and sees the product list', async ({ loginPage, inventoryPage, page }) => {
    await loginPage.login(requireEnv('SAUCE_USERNAME'), requireEnv('SAUCE_PASSWORD'));

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.items).toHaveCount(6);
  });

  test('locked-out user sees a clear error', async ({ loginPage, page }) => {
    await loginPage.login('locked_out_user', requireEnv('SAUCE_PASSWORD'));

    await expect(loginPage.error).toHaveText('Epic sadface: Sorry, this user has been locked out.');
    await expect(page).not.toHaveURL(/inventory\.html/);
  });

  test('wrong password is rejected', async ({ loginPage }) => {
    await loginPage.login(requireEnv('SAUCE_USERNAME'), 'not-the-password');

    await expect(loginPage.error).toContainText('Username and password do not match');
  });

  test('empty username is rejected', async ({ loginPage }) => {
    await loginPage.login('', requireEnv('SAUCE_PASSWORD'));

    await expect(loginPage.error).toHaveText('Epic sadface: Username is required');
  });
});
