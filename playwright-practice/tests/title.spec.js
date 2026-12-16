const { test } = require('@playwright/test');

test('Display website title', async ({ page }) => {
  await page.goto('https://example.com');

  const title = await page.title();

  console.log('Website Title:', title);
});
