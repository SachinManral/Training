import test from "node:test";
import assert from "node:assert/strict";
import { TicketService } from "../src/services/ticket-service.js";
import { createTestStorage, validPayload } from "./fixtures.js";

const makeService = (now) => {
  const { raw, service: storage } = createTestStorage();
  const events = [];
  const tickets = new TicketService(storage, { clock: () => now.value, onNotification: (event) => events.push(event) });
  return { raw, storage, tickets, events, now };
};

test("initialization seeds local demo records and restores them on refresh", () => {
  const now = { value: Date.parse("2026-12-18T12:00:00.000Z") };
  const { raw, storage, tickets } = makeService(now);
  const initial = tickets.initialize();
  const refreshed = new TicketService(storage, { clock: () => now.value });
  assert.equal(initial.length, 12);
  assert.equal(refreshed.initialize().length, 12);
  assert.deepEqual(refreshed.getTickets(), initial);
  assert.ok(raw.getItem("relay.tickets.v1"));
});

test("ticket IDs remain unique after service reconstruction", () => {
  const now = { value: Date.parse("2026-12-18T12:00:00.000Z") };
  const { storage, tickets } = makeService(now);
  tickets.initialize();
  const first = tickets.createTicket(validPayload());
  assert.equal(first.status, "Open");
  const restored = new TicketService(storage, { clock: () => now.value });
  const second = restored.createTicket(validPayload({ title: "Printer is offline" }));
  assert.notEqual(first.id, second.id);
  assert.equal(restored.getTickets().length, 14);
});

test("resolving an overdue ticket records its breach before resolving it", () => {
  const now = { value: Date.parse("2026-12-18T12:00:00.000Z") };
  const { tickets } = makeService(now);
  tickets.initialize();
  const target = tickets.getTickets().find((ticket) => ticket.priority === "Critical" && ticket.status !== "Resolved");
  target.dueAt = new Date(now.value - 60_000).toISOString();
  target.wasBreached = false;
  target.slaBreachedAt = null;
  tickets.storage.saveTickets(tickets.getTickets());
  const resolved = tickets.updateTicket(target.id, { status: "Resolved" });
  assert.equal(resolved.status, "Resolved");
  assert.equal(resolved.wasBreached, true);
  assert.ok(resolved.slaBreachedAt);
  assert.ok(resolved.resolvedAt);
  assert.ok(tickets.getActivity().some((entry) => entry.ticketId === target.id && entry.type === "breach"));
});

test("changing status updates dashboard statistics", () => {
  const now = { value: Date.parse("2026-12-18T12:00:00.000Z") };
  const { tickets } = makeService(now);
  tickets.initialize();
  const before = tickets.getMetrics();
  const target = tickets.getTickets().find((ticket) => ticket.status !== "Resolved");
  tickets.updateTicket(target.id, { status: "Resolved" });
  const after = tickets.getMetrics();
  assert.equal(after.resolved, before.resolved + 1);
  assert.equal(after.active, before.active - 1);
});

test("failed sample API request rejects cleanly without changing local records", async () => {
  const now = { value: Date.parse("2026-12-18T12:00:00.000Z") };
  const { tickets } = makeService(now);
  tickets.initialize();
  const before = tickets.getTickets();
  await assert.rejects(() => tickets.importSampleTickets(async () => { throw new Error("Network unavailable"); }), /Network unavailable/);
  assert.deepEqual(tickets.getTickets(), before);
});

test("sample API import does not add the same external task twice", async () => {
  const now = { value: Date.parse("2026-12-18T12:00:00.000Z") };
  const { tickets } = makeService(now);
  tickets.initialize();
  const fetcher = async () => [{ id: 501, userId: 9, title: "confirm the sample feed works", completed: false }];
  const first = await tickets.importSampleTickets(fetcher);
  const second = await tickets.importSampleTickets(fetcher);
  assert.equal(first.added, 1);
  assert.equal(second.added, 0);
  assert.equal(second.skipped, 1);
});

test("priority change recalculates the deadline from the original creation time", () => {
  const now = { value: Date.parse("2026-12-18T12:00:00.000Z") };
  const { tickets } = makeService(now);
  tickets.initialize();
  const target = tickets.getTickets().find((ticket) => ticket.status !== "Resolved");
  const createdAt = target.createdAt;
  const updated = tickets.updateTicket(target.id, { priority: "Low" });
  assert.equal(new Date(updated.dueAt).getTime() - new Date(createdAt).getTime(), 48 * 60 * 60 * 1000);
});


test("internal notes are saved on the ticket and added to the activity trail", () => {
  const now = { value: Date.parse("2026-12-18T12:00:00.000Z") };
  const { tickets } = makeService(now);
  tickets.initialize();
  const target = tickets.getTickets()[0];
  tickets.addComment(target.id, "I contacted the requester for a diagnostic log.");
  const refreshed = tickets.getTickets().find((ticket) => ticket.id === target.id);
  assert.equal(refreshed.comments.length, 1);
  assert.match(refreshed.comments[0].message, /diagnostic log/);
  assert.ok(tickets.getActivity().some((entry) => entry.ticketId === target.id && entry.type === "comment"));
});

test("workflow status survives the form-validation boundary before service update", async () => {
  const now = { value: Date.parse("2026-12-18T12:00:00.000Z") };
  const { tickets } = makeService(now);
  tickets.initialize();
  const { validateTicketPayload } = await import("../src/utils/validation.js");
  const target = tickets.getTickets().find((ticket) => ticket.status !== "Resolved");
  const validation = validateTicketPayload({ ...target, status: "Resolved" });
  assert.equal(validation.isValid, true);
  const changes = { ...validation.value }; delete changes.quantity;
  const updated = tickets.updateTicket(target.id, changes);
  assert.equal(updated.status, "Resolved");
});


test("ticket creation invokes notification callbacks and service subscribers", () => {
  const now = { value: Date.parse("2026-12-18T12:00:00.000Z") };
  const { tickets, events } = makeService(now);
  tickets.initialize();
  let observedCount = 0;
  tickets.subscribe((items) => { observedCount = items.length; });
  const created = tickets.createTicket(validPayload());
  assert.equal(observedCount, 13);
  assert.ok(events.some((event) => event.message.includes(created.id)));
});
