
const { test, expect } = require('@playwright/test');

test('Invalid login test', async ({ page }) => {

    // Step 1: Open login page
    await page.goto('https://the-internet.herokuapp.com/login');

    // Step 2: Enter username
    await page.locator('#username').fill('tomsmith');

    // Step 3: Enter incorrect password
    await page.locator('#password').fill('wrong123');

    // Step 4: Click Login button
    await page.getByRole('button', {
        name: 'Login'
    }).click();

    // Step 5: Verify error message
    await expect(page.locator('#flash'))
        .toContainText('Your password is invalid!');

    console.log('Invalid login handled correctly');

});
