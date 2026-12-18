import test from "node:test";
import assert from "node:assert/strict";
import { createIdGenerator } from "../src/utils/id-generator.js";
import { validateTicketPayload } from "../src/utils/validation.js";
import { MemoryStorage, validPayload } from "./fixtures.js";

test("numeric strings are converted to numbers and never concatenated", () => {
  const quantity = Number("2");
  const additionalQuantity = Number("3");
  assert.equal(quantity + additionalQuantity, 5);
  assert.equal(typeof quantity, "number");
});

test("ticket form rejects a missing or too-short description", () => {
  const result = validateTicketPayload(validPayload({ description: "bad" }));
  assert.equal(result.isValid, false);
  assert.match(result.errors.description, /at least 12 characters/);
});

test("ticket form accepts a complete payload and trims user input", () => {
  const result = validateTicketPayload(validPayload({ title: "  Cannot access VPN  " }));
  assert.equal(result.isValid, true);
  assert.equal(result.value.title, "Cannot access VPN");
});

test("ticket ID generator instances keep independent closure state", () => {
  const storageA = new MemoryStorage();
  const storageB = new MemoryStorage();
  const nextA = createIdGenerator(storageA, 2, "RLY");
  const nextB = createIdGenerator(storageB, 20, "CASE");
  assert.deepEqual([nextA(), nextA(), nextB(), nextA(), nextB()], ["RLY-0003", "RLY-0004", "CASE-0021", "RLY-0005", "CASE-0022"]);
});

test("ID counter is persisted for the next page session", () => {
  const storage = new MemoryStorage();
  const firstSession = createIdGenerator(storage, 8);
  assert.equal(firstSession(), "RLY-0009");
  const nextSession = createIdGenerator(storage, Number(storage.getItem("relay.id-counter.v1")));
  assert.equal(nextSession(), "RLY-0010");
});

test("JavaScript fundamentals utility demonstrates hoisting, scope chain and rest parameters", async () => {
  const { inspectJavaScriptFundamentals } = await import("../src/utils/js-fundamentals.js");
  const result = inspectJavaScriptFundamentals();
  assert.match(result.declarationResult, /available before/);
  assert.match(result.expressionResult, /assigned before use/);
  assert.equal(result.functionScopedValue, "var is function-scoped");
  assert.equal(result.blockValueAfterScope, "inside block");
  assert.equal(result.scopeChainResult, "outer scope → inner function");
  assert.equal(result.restParameterTotal, 5);
});


test("ticket update validation keeps the selected workflow status", () => {
  const result = validateTicketPayload(validPayload({ status: "Resolved" }));
  assert.equal(result.isValid, true);
  assert.equal(result.value.status, "Resolved");
});

test("ticket update validation rejects an unknown status", () => {
  const result = validateTicketPayload(validPayload({ status: "Archived" }));
  assert.equal(result.isValid, false);
  assert.match(result.errors.status, /valid ticket status/);
});
