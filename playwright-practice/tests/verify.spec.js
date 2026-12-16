
const { test, expect } = require('@playwright/test');

test('Verify website title', async ({ page }) => {

    await page.goto('https://example.com');

    await expect(page).toHaveTitle('Example Domain');

    console.log('Title verified successfully');

});
