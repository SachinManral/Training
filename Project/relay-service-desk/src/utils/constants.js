export const STORAGE_KEYS = Object.freeze({
  tickets: "relay.tickets.v1",
  activity: "relay.activity.v1",
  idCounter: "relay.id-counter.v1",
  importedExternalIds: "relay.imported-todos.v1",
});

export const PRIORITIES = Object.freeze(["Critical", "High", "Medium", "Low"]);
export const STATUSES = Object.freeze(["Open", "In Progress", "Pending", "Resolved"]);
export const CATEGORIES = Object.freeze(["Network", "Software", "Hardware", "Access", "Other"]);
export const SLA_HOURS = Object.freeze({ Critical: 2, High: 8, Medium: 24, Low: 48 });
export const SLA_WARNING_HOURS = 2;
export const ENGINEERS = Object.freeze([
  { name: "Maya Chen", initials: "MC", color: "lilac" },
  { name: "Aiden Brooks", initials: "AB", color: "blue" },
  { name: "Noor Patel", initials: "NP", color: "peach" },
  { name: "Ethan Cole", initials: "EC", color: "mint" },
]);
export const CURRENT_USER = "Maya Chen";
export const API_URL = "https://jsonplaceholder.typicode.com/todos?_limit=12";
