const { test, expect } = require('@playwright/test');

test('Capture a full-page screenshot', async ({ page }) => {
  await page.goto('https://example.com');

  await page.screenshot({
    path: 'homepage.png',
    fullPage: true,
  });

  await expect(page).toHaveTitle('Example Domain');
  console.log('Screenshot saved successfully');
});
