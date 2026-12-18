import { CATEGORIES, ENGINEERS, PRIORITIES, STATUSES } from "./constants.js";

const asTrimmedString = (value) => String(value ?? "").trim();
const asPositiveNumber = (value) => {
  if (typeof value === "string" && value.trim() === "") return NaN;
  return Number(value);
};

export const validateTicketPayload = (payload) => {
  const errors = {};
  const title = asTrimmedString(payload.title);
  const description = asTrimmedString(payload.description);
  const requester = asTrimmedString(payload.requester);
  const category = asTrimmedString(payload.category);
  const priority = asTrimmedString(payload.priority);
  const assignee = asTrimmedString(payload.assignee);
  const status = payload.status === undefined ? undefined : asTrimmedString(payload.status);
  const quantity = asPositiveNumber(payload.quantity ?? 1);

  if (title.length < 5) errors.title = "Add a clear title (at least 5 characters).";
  if (title.length > 90) errors.title = "Keep the title under 90 characters.";
  if (description.length < 12) errors.description = "Describe the issue in at least 12 characters.";
  if (requester.length < 2) errors.requester = "Enter the requester's name.";
  if (!CATEGORIES.includes(category)) errors.category = "Choose a valid category.";
  if (!PRIORITIES.includes(priority)) errors.priority = "Choose a valid priority.";
  if (assignee && !ENGINEERS.some((engineer) => engineer.name === assignee)) errors.assignee = "Choose a listed engineer or leave unassigned.";
  if (status !== undefined && !STATUSES.includes(status)) errors.status = "Choose a valid ticket status.";
  if (!Number.isInteger(quantity) || quantity < 1) errors.quantity = "Quantity must be a positive whole number.";
  const value = { title, description, requester, category, priority, assignee: assignee || null, quantity };
  if (status !== undefined) value.status = status;
  return { isValid: Object.keys(errors).length === 0, errors, value };
};

export const validateStatus = (status) => STATUSES.includes(status);
