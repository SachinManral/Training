# Demonstration flow and viva notes

## Suggested 5–7 minute demonstration

1. **Overview:** explain the four operational metrics and how the SLA watch separates upcoming deadlines from recorded breaches.
2. **Ticket queue:** search by a lowercase issue fragment, filter by priority and open an issue without leaving the queue.
3. **Ticket management:** change the engineer, adjust priority and status, then save. Point out that a priority change recalculates the due time from the original ticket creation timestamp.
4. **Internal note:** add a short note and show the activity history update.
5. **New request:** create a ticket with invalid input first, show validation, then create a valid ticket and explain the generated `RLY-` ID and calculated deadline.
6. **Persistence:** refresh the browser and show that local changes remain.
7. **SLA history:** open a breached ticket, explain `wasBreached` / `slaBreachedAt`, and show how resolution does not erase the historical breach.
8. **Reports / API:** export a CSV report and, while online, import JSONPlaceholder sample tasks. Explain retry and duplicate protection.

## Viva questions to prepare

**Why use LocalStorage?** The brief specifically requires local persistence. It is sufficient for a single-browser demonstration, but not a secure or shared production database.

**Why keep the API and local records separate?** The brief says to transform the public API sample data and preserve local records. API rows are tagged with `source: "api"` and `externalId`, while user-created rows are tagged `source: "local"`.

**Why is the SLA warning different from a breach?** The brief says to flag a ticket due at the deadline and breached after it. The two-hour notice is only an early-warning view; it is not a breach.

**Why use a closure for IDs?** The counter is private to each generator instance. Persisting the counter lets the next browser session continue the sequence.

**How are repeated timers avoided?** The app creates one SLA `setInterval` during mount and clears it during teardown. Re-rendering replaces markup but does not register another timer.

**What happens if the API is unavailable?** The request throws a meaningful error. The UI shows an error and retry control, and existing LocalStorage data is left untouched.

**What would change for production?** Add authenticated roles, a server-side database, audit-log immutability, multi-user concurrency, server-owned SLA clocks, notifications, pagination, monitoring, backups and privacy/security controls.
