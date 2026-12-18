import { API_URL, SLA_HOURS } from "../utils/constants.js";
import { getDueAt } from "../utils/sla.js";

export const fetchSampleTodos = async (fetchImpl = fetch) => {
  const response = await fetchImpl(API_URL, { headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error(`Sample API returned ${response.status}.`);
  const payload = await response.json();
  if (!Array.isArray(payload)) throw new TypeError("The sample API response was not a list.");
  return payload;
};

export const transformTodoToTicket = (todo, createId, now = Date.now()) => {
  const priorities = Object.keys(SLA_HOURS);
  const priority = priorities[(Number(todo.id) - 1) % priorities.length];
  const createdAt = new Date(now - (Number(todo.id) % 10) * 45 * 60 * 1000).toISOString();
  return {
    id: createId(), externalId: Number(todo.id), title: `Sample request: ${String(todo.title || "Imported support task").slice(0, 76)}`,
    description: `Imported sample task from JSONPlaceholder. This record is fictional seed data for demonstrating the service desk workflow.`,
    requester: `Demo User ${todo.userId || 1}`, category: ["Software", "Access", "Network", "Hardware"][Number(todo.id) % 4],
    priority, status: todo.completed ? "Resolved" : "Open", assignee: null, createdAt,
    updatedAt: createdAt, dueAt: getDueAt(createdAt, priority), resolvedAt: todo.completed ? createdAt : null,
    wasBreached: false, slaBreachedAt: null, source: "api", comments: [],
  };
};
