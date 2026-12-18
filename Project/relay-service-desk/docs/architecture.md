# Architecture

## Runtime shape

```mermaid
flowchart TD
  Browser[Browser / index.html] --> Main[src/main.js]
  Main --> App[RelayApp / app.js]
  App --> Modules[UI modules]
  Modules --> Dashboard[dashboard.js]
  Modules --> Queue[management.js]
  Modules --> Detail[ticket-detail.js]
  Modules --> Reports[reports.js]
  Modules --> Validation[validation.js]
  App --> Service[TicketService]
  Service --> Storage[StorageService]
  Storage --> LS[(Browser LocalStorage)]
  Service --> API[JSONPlaceholder Todos API]
  Service --> Domain[utils: SLA, IDs, validation, formatters]
```

## Responsibilities

- **`app.js`** is the application coordinator. It owns the current page, filters, selected ticket, modal, API state and notification state. It installs a single delegated click/submit/change/input handler on the stable application root and one SLA interval on mount.
- **`modules/`** contains pure HTML renderers for the overview, queue, ticket form/detail, activity feed and reports. Renderers escape user-supplied text before inserting it into markup.
- **`TicketService`** owns business transitions: creating/updating tickets, recalculating priority deadlines, recording SLA breaches, writing activity, importing API records and computing dashboard metrics.
- **`StorageService`** is the only module that reads/writes application records in LocalStorage. JSON parsing is guarded so corrupt data falls back safely.
- **`api.js`** owns the external request and rejects HTTP and response-shape failures. Imported API data is transformed into the local ticket shape.
- **`utils/`** contains constants and deterministic domain helpers. `sla.js` does not mutate tickets; `ticket-service.js` persists a breach when it observes one. `js-fundamentals.js` is a small executable demonstration of hoisting, `var` / `let` / `const`, function expressions and declarations, scope chains and rest parameters.

## Ticket lifecycle

```mermaid
stateDiagram-v2
  [*] --> Open: ticket created
  Open --> InProgress: engineer starts work
  Open --> Pending: waiting for input
  InProgress --> Pending: waiting for input
  Pending --> InProgress: work resumes
  InProgress --> Resolved: issue fixed
  Pending --> Resolved: issue fixed
  Open --> Resolved: issue fixed
  Resolved --> Open: reopened
```

SLA state is tracked alongside lifecycle status. A due/overdue condition does not automatically resolve or close a ticket. If an active ticket passes its due timestamp, `wasBreached` and `slaBreachedAt` are set once and an activity event is appended. A resolved ticket can therefore display either a clean resolution or a historical breach.

## Persistence model

LocalStorage keys are versioned:

- `relay.tickets.v1`: complete ticket records, including `createdAt`, `dueAt`, `resolvedAt`, `wasBreached`, `slaBreachedAt`, source and comments.
- `relay.activity.v1`: append-first audit records with ticket ID, event type, actor and timestamp.
- `relay.id-counter.v1`: persisted numeric ID sequence (`RLY-0001`, `RLY-0002`, ...).
- `relay.imported-todos.v1`: JSONPlaceholder external IDs already imported.

The app is a single-browser demonstration. LocalStorage is not a secure store and is not suitable for production authentication, personal data or multi-user workflows.
