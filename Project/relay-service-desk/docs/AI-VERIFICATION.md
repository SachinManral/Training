# AI integration and debugging verification

This report includes corrected JavaScript examples for the common assessment tasks and one project-specific SLA verification. AI assistance was used for drafting and reviewing this project. **ChatGPT was used in this workspace; GitHub Copilot was not.** The assessment's requested Copilot evidence must be produced from the student's own Copilot session and honestly attached if required by the assessor.

## Task A — asynchronous programming

### Faulty version

```js
async function loadData() {
  const response = fetch(API_URL);
  const data = response.json();
  return data;
}
```

### What is wrong

`fetch()` returns a Promise. Without `await`, `response` is a Promise rather than a `Response`, so it does not have the expected `json()` method. JSON parsing is asynchronous too, and the function must await it. The faulty version also does not check the HTTP status, so an HTTP 404/500 response could be treated as a successful request if it did return JSON.

### Corrected version

```js
export async function loadData(url, fetchImpl = fetch) {
  try {
    const response = await fetchImpl(url, {
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    // Preserve a useful error for the caller to display and retry.
    throw new Error(
      error instanceof Error ? error.message : "Network request failed",
    );
  }
}
```

Execution: call `fetch` → await the `Response` → check `response.ok` → await `response.json()` → return the parsed data. `src/services/api.js` follows this pattern and validates that the response is an array.

## Task B — closure and scope

### Faulty version

```js
function createHandlers() {
  const handlers = [];
  for (var i = 0; i < 3; i++) {
    handlers.push(function () { return i; });
  }
  return handlers;
}

const handlers = createHandlers();
console.log(handlers[0]());
console.log(handlers[1]());
console.log(handlers[2]());
```

### Predicted and verified behaviour

The output is `3`, `3`, `3`. `var` is function-scoped, so all three functions close over the same `i`. The loop finishes with `i === 3` before the callbacks are invoked.

### Corrected version

```js
function createHandlers() {
  const handlers = [];
  for (let i = 0; i < 3; i++) {
    handlers.push(() => i);
  }
  return handlers;
}

const handlers = createHandlers();
console.log(handlers[0]()); // 0
console.log(handlers[1]()); // 1
console.log(handlers[2]()); // 2
```

`let` creates a fresh block-scoped binding for each loop iteration. Each closure retains its iteration's value. Relay uses the same closure principle for its ID generator: each call advances private counter state, and separate generator instances do not share a counter (`tests/validation-and-id.test.js`).

## Task C — type coercion

### Faulty version

```js
const quantity = "2";
const additionalQuantity = "3";
const total = quantity + additionalQuantity;
console.log(total); // "23"
```

The `+` operator concatenates strings when both operands are strings. That would corrupt a business calculation.

### Corrected version

```js
function addQuantities(firstValue, secondValue) {
  const first = Number(firstValue);
  const second = Number(secondValue);

  if (!Number.isFinite(first) || !Number.isFinite(second)) {
    throw new TypeError("Quantities must be valid numbers.");
  }
  if (first < 0 || second < 0) {
    throw new RangeError("Quantities cannot be negative.");
  }

  return first + second;
}

console.log(addQuantities("2", "3")); // 5
```

Relay's form validation converts numeric input before arithmetic and rejects blank, non-finite, fractional or non-positive quantities where applicable.

## Task D — project-specific AI verification sample

**Example prompt used for review:**

> Review this SLA state function for an IT service desk. The assessment says Critical tickets have a 2-hour limit, High 8 hours, Medium 24 hours and Low 48 hours. A ticket should be flagged due at its deadline and breached only after the deadline. It can also be shown as at risk during a warning window. Identify edge cases and write deterministic tests.

### Common generated bug to guard against

A tempting but incorrect shortcut is:

```js
if (remaining <= 2 * 60 * 60 * 1000) return "breached";
```

This labels every ticket inside the two-hour warning window as breached, including tickets with time remaining. It also does not distinguish the exact deadline from the period after it.

### Corrected implementation used in the project

```js
export const getSlaState = (ticket, now = Date.now()) => {
  if (ticket.status === "Resolved") {
    return ticket.wasBreached || ticket.slaBreachedAt
      ? "breached-history"
      : "resolved";
  }

  const dueTime = new Date(ticket.dueAt).getTime();
  if (!Number.isFinite(dueTime)) return "unknown";

  const remaining = dueTime - now;
  if (remaining < 0) return "breached";
  if (remaining === 0) return "due";
  if (remaining <= 2 * 60 * 60 * 1000) return "due-soon";
  return "on-track";
};
```

### Verification cases

| Input | Expected | Actual in test suite |
|---|---|---|
| Due timestamp is one millisecond in the future | `due-soon` | Pass |
| Current time equals due timestamp | `due` | Pass |
| Current time is one millisecond after deadline | `breached` | Pass |
| Resolved ticket has `wasBreached: true` | `breached-history` | Pass |
| Invalid priority is used to calculate a deadline | Reject with an error | Pass |
| Overdue ticket is resolved | Keep breach timestamp and append breach activity | Pass |

### Test execution

Run:

```bash
npm test
```

The domain suite covers SLA rules, closure independence, persisted IDs, form validation, browser-data restoration, duplicate API import, API failure and dashboard metrics. The exact count can change when additional tests are added, so use the output from the final run rather than copying an old count into the submission.

## AI disclosure / evidence checklist

- Tool used during this project build: ChatGPT.
- GitHub Copilot: not used in this workspace; no Copilot output is claimed.
- Student verification still required: run the project, execute the tests, review any AI suggestion, and record the student's own input, expected result, actual result and explanation.
- Never submit generated code as personally authored without disclosing the assistance required by your course or institution.
