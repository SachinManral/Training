import { SLA_HOURS, SLA_WARNING_HOURS } from "./constants.js";

export const getDueAt = (createdAt, priority) => {
  const hours = SLA_HOURS[priority];
  if (!hours) throw new RangeError(`Unknown priority: ${priority}`);
  return new Date(new Date(createdAt).getTime() + hours * 60 * 60 * 1000).toISOString();
};

export const getSlaState = (ticket, now = Date.now()) => {
  if (ticket.status === "Resolved") {
    return ticket.wasBreached || ticket.slaBreachedAt ? "breached-history" : "resolved";
  }
  const dueTime = new Date(ticket.dueAt).getTime();
  if (!Number.isFinite(dueTime)) return "unknown";
  const remaining = dueTime - now;
  if (remaining < 0) return "breached";
  if (remaining === 0) return "due";
  if (remaining <= SLA_WARNING_HOURS * 60 * 60 * 1000) return "due-soon";
  return "on-track";
};

export const getSlaRemaining = (ticket, now = Date.now()) => new Date(ticket.dueAt).getTime() - now;

export const getSlaLabel = (ticket, now = Date.now()) => {
  const state = getSlaState(ticket, now);
  if (state === "breached" || state === "breached-history") return state === "breached" ? "Breached" : "Breach recorded";
  if (state === "due") return "Due now";
  if (state === "due-soon") return "Due soon";
  if (state === "resolved") return "Met";
  if (state === "unknown") return "Unavailable";
  return "On track";
};
