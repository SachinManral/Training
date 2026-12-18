import test from "node:test";
import assert from "node:assert/strict";
import { RelayApp } from "../src/app.js";
import { filterTickets } from "../src/modules/management.js";
import { TicketService, createDemoData } from "../src/services/ticket-service.js";
import { createTestStorage } from "./fixtures.js";

const makeRoot = () => ({
  innerHTML: "",
  addEventListener() {},
  contains() { return true; },
  querySelector() { return null; },
});

test("overview renderer outputs the operational layout without a browser dependency", () => {
  const { service: storage } = createTestStorage();
  const service = new TicketService(storage);
  service.initialize();
  const root = makeRoot();
  const app = new RelayApp(root, service);
  app.render();
  assert.match(root.innerHTML, /SERVICE OPERATIONS \/ CONTROL ROOM/);
  assert.match(root.innerHTML, /Ticket queue/);
  assert.match(root.innerHTML, /Needs attention/);
  assert.match(root.innerHTML, /Pending requests/);
  assert.match(root.innerHTML, /RLY-0001/);
  assert.match(root.innerHTML, /data-filter="assignee"/);
});

test("queue, report, activity, detail and create-modal views render", () => {
  const { service: storage } = createTestStorage();
  const service = new TicketService(storage);
  service.initialize();
  const root = makeRoot();
  const app = new RelayApp(root, service);

  app.state.page = "queue"; app.render();
  assert.match(root.innerHTML, /All tickets/);
  assert.match(root.innerHTML, /Category: any/);

  app.state.page = "activity"; app.render();
  assert.match(root.innerHTML, /Activity history/);

  app.state.page = "reports"; app.render();
  assert.match(root.innerHTML, /Reports &amp; insights|Reports & insights/);
  assert.match(root.innerHTML, /Engineer workload/);

  app.state.selectedTicketId = service.getTickets()[0].id; app.render();
  assert.match(root.innerHTML, /data-form="update-ticket"/);
  assert.match(root.innerHTML, /Internal notes/);

  app.state.selectedTicketId = null; app.state.modalOpen = true; app.render();
  assert.match(root.innerHTML, /data-form="create-ticket"/);

  app.state.modalOpen = false; app.state.api = { status: "error", message: "Network unavailable" }; app.render();
  assert.match(root.innerHTML, /Retry import/);
  assert.match(root.innerHTML, /Network unavailable/);
});

test("ticket search is case-insensitive and category/engineer filters compose", () => {
  const tickets = createDemoData(Date.parse("2026-12-18T12:00:00.000Z"));
  assert.ok(filterTickets(tickets, { query: "vpn", view: "all", priority: "", status: "", category: "", assignee: "" }).length > 0);
  const filtered = filterTickets(tickets, { query: "", view: "all", priority: "", status: "", category: "Hardware", assignee: "Aiden Brooks" });
  assert.ok(filtered.length > 0);
  assert.ok(filtered.every((ticket) => ticket.category === "Hardware" && ticket.assignee === "Aiden Brooks"));
});

test("repeated mounts and renders do not register duplicate handlers or SLA timers", () => {
  const previousWindow = globalThis.window;
  const previousDocument = globalThis.document;
  let handlerRegistrations = 0;
  let intervalStarts = 0;
  let intervalClears = 0;
  globalThis.window = {
    setInterval() { intervalStarts += 1; return 77; },
    clearInterval(id) { assert.equal(id, 77); intervalClears += 1; },
    addEventListener() {},
    clearTimeout() {},
  };
  globalThis.document = { addEventListener() {}, removeEventListener() {} };
  try {
    const { service: storage } = createTestStorage();
    const service = new TicketService(storage);
    const root = makeRoot();
    root.addEventListener = () => { handlerRegistrations += 1; };
    const app = new RelayApp(root, service);
    app.mount(); app.mount();
    app.render(); app.render(); app.render();
    assert.equal(handlerRegistrations, 5);
    assert.equal(intervalStarts, 1);
    app.destroy(); app.destroy();
    assert.equal(intervalClears, 1);
  } finally {
    if (previousWindow === undefined) delete globalThis.window; else globalThis.window = previousWindow;
    if (previousDocument === undefined) delete globalThis.document; else globalThis.document = previousDocument;
  }
});
