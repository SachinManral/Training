
const { test, expect } = require('@playwright/test');

test('Student registration test', async ({ page }) => {

    // Create HTML content
    await page.setContent(`
        <h1>Student Registration</h1>

        <input id="name" placeholder="Enter your name">

        <button onclick="
            document.getElementById('result').innerText =
            'Welcome ' + document.getElementById('name').value
        ">
            Submit
        </button>

        <p id="result"></p>
    `);

    // Enter name in the textbox
    await page.locator('#name').fill('Rahul');

    // Click Submit button
    await page.getByRole('button', {
        name: 'Submit'
    }).click();

    // Verify the welcome message
    await expect(page.locator('#result'))
        .toHaveText('Welcome Rahul');

    console.log('Registration test passed');

});
