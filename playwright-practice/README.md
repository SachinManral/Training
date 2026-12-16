# Playwright Practice

Beginner-friendly browser automation examples using JavaScript and Playwright Test.

## Requirements

- Node.js 20 or later
- npm
- Visual Studio Code (optional)

## Setup

From this directory, install dependencies and browser binaries:

```powershell
npm ci
npx playwright install
```

On Linux CI environments, install browser system dependencies with:

```bash
npx playwright install --with-deps
```

## Run Tests

Run all tests:

```powershell
npm test
```

Run tests in Chromium:

```powershell
npm run test:chromium
```

Run with a visible browser:

```powershell
npm run test:headed
```

Run one practical:

```powershell
npx playwright test tests/first.spec.js --project=chromium --headed
```

Open the HTML report:

```powershell
npm run report
```

Record browser actions and generate code:

```powershell
npm run codegen
```

## Examples

| File | What it demonstrates |
| --- | --- |
| `tests/first.spec.js` | Open a website |
| `tests/title.spec.js` | Read a page title |
| `tests/verify.spec.js` | Verify a page title with an assertion |
| `tests/form.spec.js` | Fill a form, click a button, and verify the result |
| `tests/login.spec.js` | Successful login on a public demo site |
| `tests/invalidlogin.spec.js` | Verify that invalid credentials are rejected |
| `tests/screenshot.spec.js` | Capture a screenshot |
| `tests/example.spec.js` | Playwright starter examples |

## Configuration

The browser projects and shared test settings are defined in `playwright.config.js`.

The demo login test uses publicly documented practice-site credentials. Do not put personal account credentials or secrets in test files.

## Useful Commands

```powershell
npx playwright test --debug
npx playwright test --ui
npx playwright codegen https://example.com
```
