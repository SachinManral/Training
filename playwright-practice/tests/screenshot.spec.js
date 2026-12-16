
const { test } = require('@playwright/test');

test('Capture screenshot', async ({ page }) => {

    // Step 1: Open website
    await page.goto('https://example.com');

    // Step 2: Capture screenshot
    await page.screenshot({
        path: 'homepage.png',
        fullPage: true
    });

    console.log('Screenshot saved successfully');

});
