
const { test, expect } = require('@playwright/test');

test('Successful login test', async ({ page }) => {

    // Step 1: Open login page
    await page.goto('https://the-internet.herokuapp.com/login');

    // Step 2: Enter username
    await page.locator('#username').fill('tomsmith');

    // Step 3: Enter password
    await page.locator('#password').fill('SuperSecretPassword!');

    // Step 4: Click Login button
    await page.getByRole('button', {
        name: 'Login'
    }).click();

    // Step 5: Verify successful login
    await expect(page.locator('#flash'))
        .toContainText('You logged into a secure area!');

    console.log('Login successful');

});
