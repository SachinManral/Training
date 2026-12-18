# Test cases and acceptance matrix

The unit/business-rule suite is executable with `npm test` (31 automated cases at the current handoff). It uses Node's built-in test runner and a deterministic in-memory LocalStorage substitute, so tests do not modify a real browser profile or depend on the public API.

## Assessment acceptance cases

| ID | Input / action | Expected result | Automated coverage |
|---|---|---|---|
| TC-01 | Submit a ticket without a description | Form blocks submission and shows a field-level message | `ticket form rejects a missing or too-short description` |
| TC-02 | Create multiple tickets, then reconstruct the service | IDs remain unique and sequence resumes after reload | `ticket IDs remain unique after service reconstruction` |
| TC-03 | Create Critical / High / Medium / Low tickets | SLA deadlines are 2 / 8 / 24 / 48 hours after creation | `priority SLA deadlines follow the assessment business rules` |
| TC-04 | A Critical ticket passes its 2-hour deadline | The ticket is marked breached and an audit event is retained | `resolving an overdue ticket records its breach before resolving it` |
| TC-05 | Resolve a ticket after an SLA breach | Resolved status is saved; `wasBreached` and breach timestamp remain | `resolved tickets retain historical breach status` + service test |
| TC-06 | Refresh the application | Locally saved tickets and activity are restored | `initialization seeds local demo records and restores them on refresh` |
| TC-07 | JSONPlaceholder request fails | Promise rejects; UI shows an error and retry; local records remain intact | `failed sample API request rejects cleanly without changing local records` |
| TC-08 | Choose Critical in priority filter | Only Critical records appear | Manual browser check (see below) |
| TC-09 | Update a ticket from Open to Resolved | Resolved count increases and active count decreases | `changing status updates dashboard statistics` |
| TC-10 | Change priority to Low | SLA deadline is recalculated to 48 hours from original creation time | `priority change recalculates the deadline from the original creation time` |
| TC-11 | Import the same external todo twice | Second import skips the duplicate external ID | `sample API import does not add the same external task twice` |
| TC-12 | Search using lowercase letters | Search remains case-insensitive | Manual browser check (search normalizes both sides to lowercase) |
| TC-13 | Enter numeric text such as `"2"` and `"3"` | Convert to numbers before arithmetic; result is 5, not `"23"` | `numeric strings are converted to numbers and never concatenated` |
| TC-14 | Generate IDs from two closure instances | Counters remain independent | `ticket ID generator instances keep independent closure state` |
| TC-15 | Reload after an ID has been generated | Persisted counter provides the next ID | `ID counter is persisted for the next page session` |
| TC-16 | Ticket is at the exact SLA timestamp | State is Due at that instant and Breached only after it | `a ticket is due exactly at the deadline and breached after it` |
| TC-17 | Call a function expression, inspect block/function scope and sum rest arguments | Correct function and scope behaviour; rest values are numerically combined | `JavaScript fundamentals utility demonstrates hoisting, scope chain and rest parameters` |
| TC-18 | Change workflow status using the detail form validation path | Selected status survives validation and is persisted by the service | `workflow status survives the form-validation boundary before service update` |
| TC-19 | Submit an invalid status | Validation rejects the status rather than storing an unknown state | `ticket update validation rejects an unknown status` |
| TC-20 | Mount/render the dashboard more than once | Event handlers and SLA timer are registered once and cleaned up once | `repeated mounts and renders do not register duplicate handlers or SLA timers` |
| TC-21 | Create a ticket with a subscriber and notification callback | Subscribers receive the updated records and notification callback fires | `ticket creation invokes notification callbacks and service subscribers` |

## Manual browser acceptance run

1. Run `npm install` and `npm run dev`.
2. On Overview, confirm the seeded queue, SLA watch, metrics and activity panel render.
3. Search `vpn` in lowercase. Confirm the VPN row remains visible.
4. Change priority to Critical. Confirm only Critical tickets remain in the rendered table.
5. Open a ticket. Change its owner and status, save, and confirm the queue and activity log update.
6. Add an internal note. Confirm it appears in the detail drawer and activity log.
7. Create a ticket with a short description. Confirm inline validation prevents saving. Enter a valid description and create it.
8. Refresh the browser. Confirm created ticket, assignment, status, comment and activity are still present.
9. Open Reports and export CSV. Confirm the downloaded file contains the ticket rows and SLA fields.
10. Use Import sample data. Confirm API records are added once. Import again and confirm duplicates are skipped. For a failure demonstration, temporarily disconnect from the network or block the endpoint, then confirm the error and retry state while existing records remain.

## Test result at build time

The suite includes automated tests for the business rules, API transformation/error handling, filter logic and renderer output. Re-run `npm test` in your environment before submission, and complete the manual browser acceptance run for actual interaction and responsive behaviour.
