
const { test } = require('@playwright/test');

test('Open a website', async ({ page }) => {

    await page.goto('https://example.com');

    console.log('Website opened successfully');

});
