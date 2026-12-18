# Relay — IT Service Desk

A frontend-only service desk application built for **Project 03 / Enterprise IT Services** in the *JavaScript Industry-Oriented Project Assessment*. Relay gives an IT support team one place to register incidents, assign engineers, track progress and monitor service-level commitments.

> **Why Project 03 was selected:** it has the richest operational workflow in the assessment. Ticket creation and assignment are only the beginning; priority-based SLA deadlines, due/overdue states, resolution history, an audit trail and performance reporting give the project meaningful business logic to demonstrate. The implementation follows the brief on PDF pages 5–6, with the shared submission requirements from page 8.

## Product direction

Relay is designed as a small internal operations tool, not a generic admin template. The interface uses a restrained forest / mineral palette, compact operational typography, a left workspace rail, a queue-first layout and a dedicated SLA watch panel. Ticket detail is handled in a side drawer so the queue remains the centre of the workflow. The design is responsive and includes keyboard focus states and reduced-motion support.

## Selection analysis

A comparison of all three assessment problems, the reason Project 03 was selected, requirement mapping, SLA state rules, assumptions and scope limits is in [`docs/selection-analysis.md`](docs/selection-analysis.md).

## Features

- **Operations overview:** active queue, tickets at SLA risk, recorded breaches, resolution rate, recent activity and a seven-day incoming-work pulse.
- **Ticket queue:** searchable ticket IDs, issue titles, requesters and owners; filter by category, priority, status and engineer; quick views for active, unassigned, resolved and breached work.
- **Ticket lifecycle:** create, assign, reprioritise, move between Open / In Progress / Pending / Resolved, and reopen resolved tickets.
- **SLA monitoring:** deadlines are calculated from ticket creation time and priority. The monitor distinguishes *due soon*, *due now* and *breached* instead of labelling the entire warning window as a breach.
- **Breach history:** an overdue ticket is marked breached once. Resolving it does not erase its breach record; reopening it retains the original SLA history.
- **Activity trail:** creation, ownership, status, priority, note, import and breach events are logged with actor and timestamp.
- **Internal notes:** add comments to the ticket history.
- **Reports:** service-level summary, ticket mix by status/category and engineer workload; export the ticket register as CSV.
- **Sample API integration:** import fictional tasks from JSONPlaceholder Todos. API failures show a retry path and do not overwrite saved local records. Duplicate external task IDs are skipped.
- **Persistence:** locally created, updated and imported tickets remain in browser LocalStorage after refresh.

## SLA rules

These rules are taken from Project 03, page 6 of the assessment PDF:

| Priority | Maximum resolution time |
|---|---:|
| Critical | 2 hours |
| High | 8 hours |
| Medium | 24 hours |
| Low | 48 hours |

The deadline is `createdAt + priority SLA`. A ticket becomes **Due now** at its deadline and **Breached** only after that deadline. The overview uses a separate two-hour warning window to surface approaching deadlines. When a breach occurs, the system stores `wasBreached` and `slaBreachedAt`. If the ticket is later resolved, this history remains visible in the ticket record and metrics.

Changing priority recalculates the deadline using the original creation time and the new priority allowance. This is a deliberate demo rule; a production service desk might instead preserve the original commitment or require an audited SLA override.

## Technology

- HTML, CSS and modern JavaScript (ES modules)
- Vite for the development server and production build
- Browser LocalStorage for local tickets, IDs, imported task references and activity history
- Fetch API with `async` / `await`, HTTP response checks and error handling
- Node's built-in test runner for domain/business-rule tests

There is **no backend, login system, shared database or multi-user sync**. Data belongs to the current browser profile. The demo uses fictional names and records only.

## Run locally

Requirements: Node.js 20.19+ or 22.12+ and npm. The project uses Vite 8.4.x.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

```bash
npm test       # run the domain/business-rule tests
npm run build  # create the production bundle in dist/
npm run preview
```

Run `npm install` once to resolve the Vite dependency tree and refresh the bootstrap `package-lock.json` with exact package integrity data for your platform. Do not commit `node_modules/` or `dist/`.

## Project structure

```text
relay-service-desk/
├── index.html
├── package.json
├── package-lock.json (bootstrap; resolve with npm install)
├── .gitignore
├── public/
│   └── assets/relay-mark.svg
├── src/
│   ├── main.js
│   ├── app.js
│   ├── styles.css
│   ├── modules/
│   │   ├── activity.js
│   │   ├── dashboard.js
│   │   ├── management.js
│   │   ├── reports.js
│   │   ├── ticket-detail.js
│   │   ├── ticket-form.js
│   │   └── validation.js
│   ├── services/
│   │   ├── api.js
│   │   ├── storage.js
│   │   └── ticket-service.js
│   └── utils/
│       ├── constants.js
│       ├── dom.js
│       ├── formatters.js
│       ├── id-generator.js
│       ├── js-fundamentals.js
│       ├── sla.js
│       └── validation.js
├── tests/
│   ├── fixtures.js
│   ├── sla.test.js
│   ├── ticket-service.test.js
│   ├── ui-smoke.test.js
│   ├── api.test.js
│   └── validation-and-id.test.js
└── docs/
    ├── AI-VERIFICATION.md
    ├── selection-analysis.md
    ├── architecture.md
    ├── demo-and-viva.md
    └── test-cases.md
```

## API integration

The application uses the assessment's suggested endpoint:

`https://jsonplaceholder.typicode.com/todos?_limit=12`

The response is transformed into fictional service tickets with local IDs, category, priority, assignee and SLA fields. Imported rows are tagged with `source: "api"` and retain their source `externalId`; they are separate from locally created tickets. Importing again skips external IDs already imported. A failed request leaves existing tickets untouched and presents a retry action.

## Acceptance coverage

The project-specific acceptance matrix is in [`docs/test-cases.md`](docs/test-cases.md). Business-rule tests run with `npm test`. The documented cases cover missing descriptions, unique IDs across reload, priority deadlines, breach detection, resolving overdue tickets, persistence, API failure, critical-priority filtering, numeric conversion and dashboard updates.

## JavaScript assessment coverage

| Assessment topic | Implementation location |
|---|---|
| `let` / `const` / `var`, function declarations/expressions, hoisting and scope chains | `src/utils/js-fundamentals.js` |
| Closure-based ID generator with independent state | `src/utils/id-generator.js` |
| Callback-based notifications and subscriptions | `src/services/ticket-service.js` |
| DOM traversal and event delegation | `RelayApp` in `src/app.js` (`closest`, one root listener per event type) |
| Form validation and dynamic form events | `src/modules/validation.js`, `src/app.js` |
| Template literals, destructuring, spread/rest | Across renderers and service methods; rest demo in `js-fundamentals.js` |
| Fetch, Promise/async-await, `try/catch` | `src/services/api.js`, `src/app.js` |
| JSON parsing and LocalStorage | `src/services/storage.js` |
| `map`, `filter`, `reduce`, `sort` | Dashboard, management and analytics modules |
| Interval-based SLA monitoring and cleanup | `src/app.js` (`setInterval`, `clearInterval`) |
| Import/export and npm scripts | ES modules and `package.json` |

## AI-assisted verification

See [`docs/AI-VERIFICATION.md`](docs/AI-VERIFICATION.md) for corrected asynchronous code, closure and type-coercion examples, plus a project-specific SLA boundary check. AI assistance was used during development and test drafting. This workspace did **not** use GitHub Copilot; the report does not claim that it did. If your assessor specifically requires Copilot evidence, run the listed prompt in your own Copilot session, compare its output with the tested implementation and append your genuine prompt/output/results before submission.

## Before submission

1. Run the app and exercise the flows in `docs/demo-and-viva.md`.
2. Run `npm test` and `npm run build` locally after `npm install`.
3. Capture screenshots from your own running browser and add them under `docs/screenshots/`.
4. Push the project to your GitHub repository and deploy the Vite `dist/` output to Vercel or Netlify.
5. Include the real repository URL and live deployment URL in your final submission. No repository or deployment has been created by this ZIP.
