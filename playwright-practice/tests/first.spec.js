
const { test } = require('@playwright/test');

test('Open a website', async ({ page }) => {

    await page.goto('https://google.com');

    console.log('Website opened successfully');

});
