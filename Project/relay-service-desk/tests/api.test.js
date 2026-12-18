import test from "node:test";
import assert from "node:assert/strict";
import { fetchSampleTodos, transformTodoToTicket } from "../src/services/api.js";

const fakeResponse = (body, { ok = true, status = 200 } = {}) => ({
  ok, status, async json() { return body; },
});

test("sample API helper returns parsed todo records", async () => {
  const records = [{ id: 1, userId: 2, title: "test task", completed: false }];
  const result = await fetchSampleTodos(async () => fakeResponse(records));
  assert.deepEqual(result, records);
});

test("sample API helper rejects HTTP errors", async () => {
  await assert.rejects(() => fetchSampleTodos(async () => fakeResponse({}, { ok: false, status: 503 })), /503/);
});

test("sample API helper rejects an unexpected payload shape", async () => {
  await assert.rejects(() => fetchSampleTodos(async () => fakeResponse({ items: [] })), /not a list/);
});

test("sample todo is transformed into a ticket with a locally generated ID and SLA", () => {
  const ticket = transformTodoToTicket({ id: 2, userId: 5, title: "reset an account", completed: false }, () => "RLY-9000", Date.parse("2026-12-18T12:00:00.000Z"));
  assert.equal(ticket.id, "RLY-9000");
  assert.equal(ticket.externalId, 2);
  assert.equal(ticket.source, "api");
  assert.equal(ticket.status, "Open");
  assert.ok(new Date(ticket.dueAt) > new Date(ticket.createdAt));
});
