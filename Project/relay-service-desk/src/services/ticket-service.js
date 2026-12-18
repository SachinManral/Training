import { CURRENT_USER, ENGINEERS, SLA_HOURS } from "../utils/constants.js";
import { createPersistentIdGenerator } from "../utils/id-generator.js";
import { getDueAt, getSlaState } from "../utils/sla.js";
import { formatDuration } from "../utils/formatters.js";
import { transformTodoToTicket } from "./api.js";

const hoursAgo = (hours, now) => new Date(now - hours * 60 * 60 * 1000).toISOString();

export const createDemoData = (now = Date.now()) => {
  const definitions = [
    ["VPN access unavailable for design team", "A group of designers cannot connect to the company VPN from their office network. The issue started after a certificate change.", "Ira Kapoor", "Network", "Critical", "Noor Patel", "Open", 3.1],
    ["Finance shared drive permissions", "The finance team is receiving access denied errors when opening the quarterly close folder.", "Rohan Mehta", "Access", "High", "Maya Chen", "In Progress", 6.2],
    ["Laptop camera not detected", "The built-in camera is missing from meeting applications after the latest operating system update.", "Tara Shah", "Hardware", "Medium", "Aiden Brooks", "Pending", 15],
    ["Printer queue stuck on floor three", "Jobs are accumulating in the shared printer queue and cannot be cancelled by staff.", "Dev Malhotra", "Hardware", "Low", "Ethan Cole", "Open", 51],
    ["CRM dashboard returns a blank page", "Sales users see a blank dashboard after signing in. Other CRM areas appear to load normally.", "Meera Iyer", "Software", "High", "Noor Patel", "Open", 2.4],
    ["New starter account setup", "Provision email, collaboration tools and standard access for a new team member joining tomorrow.", "People Operations", "Access", "Medium", null, "Open", 5],
    ["Wi-Fi drops in meeting room Cedar", "Wireless connectivity drops intermittently during video calls in meeting room Cedar.", "Ankit Rao", "Network", "Medium", "Aiden Brooks", "Resolved", 30],
    ["Install approved design software", "Install the approved design suite and apply the organisation's standard configuration.", "Nisha Verma", "Software", "Low", "Maya Chen", "Resolved", 60],
    ["Password reset loop on employee portal", "The self-service password reset page returns users to the sign-in screen without saving changes.", "Kabir Sethi", "Access", "Critical", "Ethan Cole", "In Progress", 1.4],
    ["External monitor flickering", "An external monitor flickers when connected through the desk docking station.", "Sana Arora", "Hardware", "Low", "Aiden Brooks", "Pending", 12],
    ["Shared calendar not syncing", "Updates to a shared team calendar are delayed on desktop clients but visible on mobile.", "Vikram Das", "Software", "Medium", "Noor Patel", "Open", 8],
    ["Network drive mapping for new team", "Map the project archive drive for the new operations group and verify read access.", "Operations Team", "Network", "High", null, "Open", 10],
  ];
  return definitions.map((row, index) => {
    const [title, description, requester, category, priority, assignee, status, ageHours] = row;
    const createdAt = hoursAgo(ageHours, now);
    const dueAt = getDueAt(createdAt, priority);
    const isResolved = status === "Resolved";
    const breached = !isResolved && new Date(dueAt).getTime() < now;
    const resolvedAt = isResolved ? new Date(now - (index + 2) * 60 * 60 * 1000).toISOString() : null;
    return {
      id: `RLY-${String(index + 1).padStart(4, "0")}`, title, description, requester, category, priority,
      assignee, status, createdAt, updatedAt: isResolved ? resolvedAt : createdAt, dueAt, resolvedAt,
      wasBreached: breached, slaBreachedAt: breached ? dueAt : null, source: "demo", comments: [],
    };
  });
};

export class TicketService {
  constructor(storage, { clock = () => Date.now(), onNotification = () => {} } = {}) {
    this.storage = storage;
    this.clock = clock;
    this.onNotification = onNotification;
    this.createId = createPersistentIdGenerator(storage.storage);
    this.listeners = new Set();
  }

  subscribe(listener) { this.listeners.add(listener); return () => this.listeners.delete(listener); }
  emit() { this.listeners.forEach((listener) => listener(this.getTickets())); }
  notify(message, type = "success") { this.onNotification({ message, type }); }

  initialize() {
    let tickets = this.storage.getTickets();
    if (!Array.isArray(tickets)) {
      tickets = createDemoData(this.clock());
      this.storage.saveTickets(tickets);
      this.storage.storage.setItem("relay.id-counter.v1", String(tickets.length));
      const seedActivity = [
        { id: "ACT-001", ticketId: tickets[0].id, type: "created", message: "VPN access issue reported by Ira Kapoor", actor: "Service Desk", createdAt: tickets[0].createdAt },
        { id: "ACT-002", ticketId: tickets[1].id, type: "assigned", message: "Finance shared drive permissions assigned to Maya Chen", actor: "System", createdAt: tickets[1].createdAt },
        { id: "ACT-003", ticketId: tickets[6].id, type: "resolved", message: "Meeting room Wi-Fi issue resolved", actor: "Aiden Brooks", createdAt: tickets[6].resolvedAt },
        ...tickets.filter((ticket) => ticket.wasBreached).map((ticket, index) => ({
          id: `ACT-BREACH-${index + 1}`, ticketId: ticket.id, type: "breach",
          message: `SLA breach recorded for ${ticket.priority.toLowerCase()} priority ticket.`,
          actor: "SLA monitor", createdAt: ticket.slaBreachedAt,
        })),
      ];
      this.storage.saveActivity(seedActivity);
    }
    const storedCounter = Number(this.storage.storage.getItem("relay.id-counter.v1") || 0);
    const observedCounter = tickets.reduce((max, ticket) => {
      const match = String(ticket.id || "").match(/^RLY-(\d+)$/);
      return match ? Math.max(max, Number(match[1])) : max;
    }, 0);
    if (observedCounter > storedCounter) this.storage.storage.setItem("relay.id-counter.v1", String(observedCounter));
    this.createId = createPersistentIdGenerator(this.storage.storage);
    this.syncBreaches();
    return this.getTickets();
  }

  getTickets() { return this.storage.getTickets() || []; }
  getActivity() { return this.storage.getActivity(); }

  addActivity(ticketId, type, message, actor = CURRENT_USER) {
    const entries = this.getActivity();
    entries.unshift({ id: `ACT-${this.clock()}-${entries.length}`, ticketId, type, message, actor, createdAt: new Date(this.clock()).toISOString() });
    this.storage.saveActivity(entries.slice(0, 300));
  }

  persist(tickets) { this.storage.saveTickets(tickets); this.emit(); }

  createTicket(payload) {
    const now = this.clock();
    const ticket = {
      ...payload, id: this.createId(), status: payload.status || "Open", createdAt: new Date(now).toISOString(), updatedAt: new Date(now).toISOString(),
      dueAt: getDueAt(now, payload.priority), resolvedAt: null, wasBreached: false, slaBreachedAt: null,
      source: "local", comments: [],
    };
    const tickets = [ticket, ...this.getTickets()];
    this.persist(tickets);
    this.addActivity(ticket.id, "created", `${ticket.title} was reported by ${ticket.requester}.`);
    this.notify(`Ticket ${ticket.id} created and added to the queue.`);
    return ticket;
  }

  updateTicket(ticketId, changes) {
    const tickets = this.getTickets();
    const index = tickets.findIndex((ticket) => ticket.id === ticketId);
    if (index < 0) throw new Error("Ticket not found.");
    const previous = tickets[index];
    const next = { ...previous, ...changes, updatedAt: new Date(this.clock()).toISOString() };
    tickets[index] = next;
    this.persist(tickets);
    if (changes.title !== undefined && changes.title !== previous.title) this.addActivity(ticketId, "edited", "Issue title was updated.");
    if (changes.description !== undefined && changes.description !== previous.description) this.addActivity(ticketId, "edited", "Issue description was updated.");
    if (changes.category !== undefined && changes.category !== previous.category) this.addActivity(ticketId, "edited", `Category changed from ${previous.category} to ${changes.category}.`);
    if (changes.assignee !== undefined && changes.assignee !== previous.assignee) {
      this.addActivity(ticketId, "assigned", changes.assignee ? `Assigned to ${changes.assignee}.` : "Ticket moved to the unassigned queue.");
    }
    if (changes.priority && changes.priority !== previous.priority) {
      next.dueAt = getDueAt(previous.createdAt, changes.priority);
      this.persist(tickets);
      this.addActivity(ticketId, "priority", `Priority changed from ${previous.priority} to ${changes.priority}; SLA deadline recalculated.`);
    }
    if (changes.status && changes.status !== previous.status) {
      if (changes.status === "Resolved") {
        this.recordBreachIfNeeded(next, true);
        next.resolvedAt = new Date(this.clock()).toISOString();
        next.updatedAt = next.resolvedAt;
        this.addActivity(ticketId, "resolved", `Ticket resolved${next.wasBreached ? " after an SLA breach" : " within SLA"}.`);
      } else if (previous.status === "Resolved") {
        next.resolvedAt = null;
        this.addActivity(ticketId, "reopened", `Ticket reopened and moved to ${changes.status}.`);
      } else {
        this.addActivity(ticketId, "status", `Status changed from ${previous.status} to ${changes.status}.`);
      }
    }
    this.persist(tickets);
    this.notify(`Ticket ${ticketId} updated.`);
    return next;
  }

  addComment(ticketId, message) {
    const cleanMessage = String(message || "").trim();
    if (cleanMessage.length < 2) throw new Error("Add a little more detail before posting.");
    const tickets = this.getTickets();
    const ticket = tickets.find((item) => item.id === ticketId);
    if (!ticket) throw new Error("Ticket not found.");
    const comment = { id: `NOTE-${this.clock()}`, message: cleanMessage, actor: CURRENT_USER, createdAt: new Date(this.clock()).toISOString() };
    ticket.comments = [...(ticket.comments || []), comment];
    ticket.updatedAt = comment.createdAt;
    this.persist(tickets);
    this.addActivity(ticketId, "comment", `A note was added to ${ticketId}.`);
    this.notify("Internal note added.");
    return comment;
  }

  recordBreachIfNeeded(ticket, resolving = false) {
    const dueTime = new Date(ticket.dueAt).getTime();
    if ((resolving || ticket.status !== "Resolved") && this.clock() > dueTime && !ticket.wasBreached) {
      ticket.wasBreached = true;
      ticket.slaBreachedAt = new Date(dueTime).toISOString();
      this.addActivity(ticket.id, "breach", `SLA breached for ${ticket.priority.toLowerCase()} priority ticket.`);
    }
  }

  syncBreaches() {
    const tickets = this.getTickets();
    let changed = false;
    tickets.forEach((ticket) => {
      if (ticket.status !== "Resolved" && this.clock() > new Date(ticket.dueAt).getTime() && !ticket.wasBreached) {
        ticket.wasBreached = true;
        ticket.slaBreachedAt = ticket.dueAt;
        ticket.updatedAt = new Date(this.clock()).toISOString();
        this.addActivity(ticket.id, "breach", `SLA breached for ${ticket.priority.toLowerCase()} priority ticket.`);
        changed = true;
      }
    });
    if (changed) this.persist(tickets);
    return changed;
  }

  async importSampleTickets(fetchTickets) {
    const todos = await fetchTickets();
    const imported = this.storage.getImportedExternalIds();
    const candidates = todos.filter((todo) => !imported.includes(Number(todo.id)));
    const added = candidates.map((todo) => transformTodoToTicket(todo, this.createId, this.clock()));
    if (added.length) {
      this.persist([...added, ...this.getTickets()]);
      this.storage.saveImportedExternalIds([...imported, ...candidates.map((todo) => Number(todo.id))]);
      added.forEach((ticket) => this.addActivity(ticket.id, "imported", `Imported sample ticket from JSONPlaceholder (task ${ticket.externalId}).`, "API import"));
      this.notify(`${added.length} sample tickets imported.`);
    }
    return { added: added.length, skipped: todos.length - candidates.length };
  }

  getMetrics() {
    const tickets = this.getTickets();
    const now = this.clock();
    const active = tickets.filter((ticket) => ticket.status !== "Resolved");
    const breached = tickets.filter((ticket) => ticket.wasBreached || (ticket.status !== "Resolved" && getSlaState(ticket, now) === "breached"));
    const atRisk = active.filter((ticket) => ["due", "due-soon"].includes(getSlaState(ticket, now)));
    const resolved = tickets.filter((ticket) => ticket.status === "Resolved");
    const resolutionHours = resolved.filter((ticket) => ticket.resolvedAt).map((ticket) => (new Date(ticket.resolvedAt) - new Date(ticket.createdAt)) / 3_600_000);
    const avgResolution = resolutionHours.length ? resolutionHours.reduce((sum, value) => sum + value, 0) / resolutionHours.length : 0;
    const today = new Date(now); today.setHours(0, 0, 0, 0);
    const resolvedToday = resolved.filter((ticket) => new Date(ticket.resolvedAt || 0) >= today).length;
    return {
      total: tickets.length, active: active.length, open: tickets.filter((ticket) => ticket.status === "Open").length,
      inProgress: tickets.filter((ticket) => ticket.status === "In Progress").length,
      pending: tickets.filter((ticket) => ticket.status === "Pending").length,
      unassigned: active.filter((ticket) => !ticket.assignee).length,
      breached: breached.length, atRisk: atRisk.length, resolved: resolved.length,
      resolutionRate: tickets.length ? Math.round((resolved.length / tickets.length) * 100) : 0,
      avgResolutionHours: avgResolution, resolvedToday,
      avgResolutionLabel: avgResolution ? formatDuration(avgResolution * 3_600_000) : "—",
      engineers: ENGINEERS.length,
    };
  }

  getRecentActivity(limit = 7) { return this.getActivity().slice(0, limit); }
}
