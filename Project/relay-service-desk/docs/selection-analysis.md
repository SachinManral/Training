# Problem selection and project analysis

## Executive decision

**Selected: Project 03 — IT Service Desk and Ticket Management System.**

The choice is based on depth of workflow, clarity of business rules, demonstrable JavaScript concepts and the ability to create a focused, credible interface. The assessment PDF's Project 03 brief on pages 5–6 defines more than record management: it specifies ownership, priority, time-bound service commitments, resolution/reopening, historical breach tracking and operational analytics. Its most important business rules are numeric and explicit, which makes them testable.

## Comparison of all three assessment choices

| Criterion | Project 01 — Smart Inventory | Project 02 — Recruitment Tracker | Project 03 — Service Desk |
|---|---|---|---|
| Main workflow | Products → inventory → order → invoice → stock deduction | Vacancy → applicant → skill match → stages → interview → report | Ticket → priority/SLA → engineer → progress → resolution/reopen → audit/report |
| Distinctive business logic | Stock validation, discount closure, tax/invoice calculation | Required-skill percentage and recruitment stage changes | Priority deadlines, due/overdue boundary, breach history, resolution analytics |
| Data/API source | DummyJSON Products | JSONPlaceholder Users | JSONPlaceholder Todos |
| Main persistence need | Products and orders | Jobs and candidates | Tickets and activity history |
| Strongest demo moment | Validated order with invoice and stock deduction | Explainable skill match with stage progression | Live SLA warning, breach, resolution and retained audit history |
| Main ambiguity / risk | Discount rules and tax assumptions; exercise specifies tax as assumed | Score must support human review only; fictional candidate data only | SLA clock and state transitions must be defined and tested |

### Why Project 01 was not selected

The retail problem is practical and demonstrates important transactional logic. It has a clear order flow, invoice and stock deduction, and a meaningful acceptance case where an invalid order must not change stock. However, several business details are exercise-specific or underdefined: discount rule precedence, tax policy and inventory reservation/rollback behaviour. It can be excellent, but its strongest demonstration is concentrated around checkout and stock correctness.

### Why Project 02 was not selected

The recruitment tracker offers a coherent workflow and a transparent matching formula. It also has clear acceptance tests for duplicate applications, zero required skills and match percentages. However, the PDF explicitly limits skill matching to recruiter support and says not to make automatic employment decisions. A careful project must communicate this clearly and avoid implying that the score alone determines candidate quality. Its core value is workflow and reporting rather than time-sensitive operational logic.

### Why Project 03 is the strongest choice

1. **Explicit rules:** Critical 2h, High 8h, Medium 24h and Low 48h. A High ticket opened five hours earlier has three hours left. This supports exact, deterministic tests.
2. **Stateful workflow:** tickets can be opened, assigned, moved through statuses, resolved and reopened. The system must not equate a ticket's workflow status with its SLA condition.
3. **Audit requirement:** the PDF explicitly says to keep breach history after resolution. This gives the data model a reason to store both current status and historical SLA fields.
4. **Operations dashboard:** open, pending, resolved, overdue, notifications, activity history, resolution rate and average resolution time all serve the same user goal.
5. **Assessment alignment:** the project naturally demonstrates closures for ticket IDs, callbacks for notifications, DOM event delegation, async API loading, `setInterval` / `clearInterval`, LocalStorage and array analytics.
6. **UI potential:** an SLA watch panel, urgency-sorted queue, engineer ownership and audit drawer make the interface feel like a purpose-built internal tool rather than a form-and-table CRUD template.

## Requirements translated into product behaviour

| PDF requirement | Product behaviour in Relay |
|---|---|
| Ticket creation | Create an issue with title, description, category, requester and priority |
| Ticket assignment | Assign to one of the listed support engineers or leave unassigned |
| Ticket management | Edit fields, change status, resolve and reopen |
| Priority management | Critical / High / Medium / Low labels |
| SLA monitoring | Calculate due timestamp from creation timestamp and priority allowance |
| Live dashboard | Active, at-risk, breached and resolution indicators; refresh SLA checks every 30 seconds |
| Search / filters | Search text; filter by category, priority, status and engineer; quick views |
| Notifications | Visible SLA watch and toast notifications for ticket changes |
| Activity history | Log create, assign, edit, priority, status, comment, import and breach events |
| Analytics | Resolution rate, average resolution time, status/category mix and engineer workload |
| Suggested API | Import JSONPlaceholder Todos as fictional support tasks with added ticket fields |
| Persistence | Store tickets, activity, ID counter and imported source IDs in LocalStorage |

## Business rules and explicit assumptions

### SLA state machine

- `on-track`: more than two hours remain.
- `due-soon`: a positive amount of time remains, but it is inside the two-hour warning window.
- `due`: the current time equals the deadline.
- `breached`: the deadline has passed and the ticket is still active.
- `resolved`: the ticket was resolved without an SLA breach.
- `breached-history`: the ticket is resolved but a breach was recorded earlier.

The `due-soon` state is a product warning, not an SLA breach. The official boundary remains the PDF rule: due at the deadline, breached after it.

### Data model

Each ticket stores a stable local ID, title, description, requester, category, priority, status, assignee, creation/update timestamps, due timestamp, optional resolution timestamp, breach flag/timestamp, source label and internal notes. The activity log is stored separately so status and assignment history are not lost when a ticket record changes.

### Priority-change assumption

When a manager changes a ticket's priority, Relay recalculates the due time from the original `createdAt` using the newly selected allowance. This is a demo policy chosen to keep the calculation transparent. A production environment should define whether priority changes reset, preserve or require approval to override the original SLA commitment.

### Resolution-rate assumption

Resolution rate is `resolved tickets / all tickets × 100`, matching the style of the assessment's example. Average resolution time is computed from `createdAt` to `resolvedAt` for resolved records that have both timestamps.

### Data boundary

The API supplies sample todos only. API records are transformed and tagged as API-originated; local ticket records remain independent. LocalStorage is per browser and is not a shared enterprise data store.

## Scope boundary

**Included:** frontend ticket workflows, local persistence, API import, SLA calculations, activity log, dashboard and CSV export.

**Not claimed:** user authentication, role-based permissions, shared multi-user access, email/SMS notifications, a production database, a real SLA calendar with business hours/holidays, or a service desk backend. Those belong in a future full-stack version, not this JavaScript assessment prototype.

## Rubric alignment strategy

The PDF's shared 100-mark rubric gives the largest individual weight to asynchronous JavaScript/API integration (15 marks). JavaScript fundamentals, closures/scope, DOM handling, ES6 modules, JSON/data transformation, business correctness and AI debugging each have explicit weight. Relay keeps the implementation in plain JavaScript modules so those fundamentals remain visible. The test suite and AI verification document provide evidence of correctness rather than relying only on a polished screen.
