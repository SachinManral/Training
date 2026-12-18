import test from "node:test";
import assert from "node:assert/strict";
import { getDueAt, getSlaState } from "../src/utils/sla.js";

const base = Date.parse("2026-12-18T10:00:00.000Z");

test("priority SLA deadlines follow the assessment business rules", () => {
  assert.equal(getDueAt(base, "Critical"), "2026-12-18T12:00:00.000Z");
  assert.equal(getDueAt(base, "High"), "2026-12-18T18:00:00.000Z");
  assert.equal(getDueAt(base, "Medium"), "2026-12-19T10:00:00.000Z");
  assert.equal(getDueAt(base, "Low"), "2026-12-20T10:00:00.000Z");
});

test("a ticket is due exactly at the deadline and breached after it", () => {
  const ticket = { status: "Open", dueAt: new Date(base).toISOString() };
  assert.equal(getSlaState(ticket, base - 1), "due-soon");
  assert.equal(getSlaState(ticket, base), "due");
  assert.equal(getSlaState(ticket, base + 1), "breached");
});

test("tickets inside the warning window are due soon, not breached", () => {
  const ticket = { status: "In Progress", dueAt: new Date(base + 60 * 60 * 1000).toISOString() };
  assert.equal(getSlaState(ticket, base), "due-soon");
});

test("resolved tickets retain historical breach status", () => {
  const ticket = { status: "Resolved", dueAt: new Date(base).toISOString(), wasBreached: true, slaBreachedAt: new Date(base).toISOString() };
  assert.equal(getSlaState(ticket, base + 1000), "breached-history");
});

test("invalid priority is rejected instead of creating an undefined deadline", () => {
  assert.throws(() => getDueAt(base, "Urgent"), /Unknown priority/);
});
