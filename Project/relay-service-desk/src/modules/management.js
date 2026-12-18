import { escapeHTML, formatDuration, formatRelative, initials } from "../utils/formatters.js";
import { getSlaRemaining, getSlaState } from "../utils/sla.js";
import { CATEGORIES, ENGINEERS, PRIORITIES, STATUSES } from "../utils/constants.js";
import { icon } from "../utils/dom.js";
import { renderEmptyState, renderPriorityBadge, renderStatusBadge } from "../components/ui.js";

const PAGE_SIZE = 10;

export const filterTickets = (tickets, filters, now = Date.now()) => tickets.filter((ticket) => {
  const query = filters.query.trim().toLowerCase();
  const matchesQuery = !query || [ticket.id, ticket.title, ticket.requester, ticket.assignee, ticket.category].some((value) => String(value || "").toLowerCase().includes(query));
  const matchesStatus = !filters.status || ticket.status === filters.status;
  const matchesPriority = !filters.priority || ticket.priority === filters.priority;
  const matchesCategory = !filters.category || ticket.category === filters.category;
  const matchesAssignee = !filters.assignee || (filters.assignee === "Unassigned" ? !ticket.assignee : ticket.assignee === filters.assignee);
  const matchesView = filters.view === "all"
    || (filters.view === "active" && ticket.status !== "Resolved")
    || (filters.view === "unassigned" && !ticket.assignee && ticket.status !== "Resolved")
    || (filters.view === "resolved" && ticket.status === "Resolved")
    || (filters.view === "breached" && (ticket.wasBreached || getSlaState(ticket, now) === "breached"));
  return matchesQuery && matchesStatus && matchesPriority && matchesCategory && matchesAssignee && matchesView;
}).sort((a, b) => {
  const aSla = getSlaRemaining(a, now);
  const bSla = getSlaRemaining(b, now);
  if (a.status === "Resolved" && b.status !== "Resolved") return 1;
  if (b.status === "Resolved" && a.status !== "Resolved") return -1;
  return aSla - bSla;
});

const slaClass = (state) => (state.startsWith("breached") ? "breached" : state);

const hasActiveFilters = (filters) => Boolean(
  filters.query.trim() || filters.priority || filters.status || filters.category || filters.assignee || (filters.view && filters.view !== "all")
);

export const renderTicketRows = (tickets, now = Date.now(), showEmptyReset = false) => {
  if (!tickets.length) {
    return `
      <tr>
        <td colspan="7">
          ${renderEmptyState({
            iconName: "search",
            title: "No tickets match this view",
            subtitle: "Try adjusting your search query or clearing active filters.",
            actionHtml: showEmptyReset ? `<button class="button button-secondary button-sm" data-action="reset-filters">Clear filters</button>` : "",
          })}
        </td>
      </tr>`;
  }

  return tickets.map((ticket) => {
    const state = getSlaState(ticket, now);
    const remaining = getSlaRemaining(ticket, now);
    const slaText = state === "breached"
      ? `${formatDuration(Math.abs(remaining))} overdue`
      : state === "breached-history"
        ? "Breach logged"
        : state === "resolved"
          ? "Met"
          : state === "due"
            ? "Due now"
            : `${formatDuration(remaining)} left`;

    return `
      <tr class="ticket-row" data-action="open-ticket" data-ticket-id="${ticket.id}" tabindex="0" aria-label="Open ticket ${ticket.id}: ${escapeHTML(ticket.title)}">
        <td><span class="ticket-id">${ticket.id}</span></td>
        <td>
          <div class="ticket-title-cell">
            <strong>${escapeHTML(ticket.title)}</strong>
            <span>${escapeHTML(ticket.requester)} · ${formatRelative(ticket.createdAt, now)}</span>
          </div>
        </td>
        <td><span class="category-tag">${escapeHTML(ticket.category)}</span></td>
        <td>${renderPriorityBadge(ticket.priority)}</td>
        <td>
          <span class="assignee-cell">
            <span class="avatar-chip ${ticket.assignee ? "" : "is-unassigned"}">${ticket.assignee ? initials(ticket.assignee) : "—"}</span>
            <span>${escapeHTML(ticket.assignee || "Unassigned")}</span>
          </span>
        </td>
        <td>${renderStatusBadge(ticket.status)}</td>
        <td><span class="sla-cell sla-${slaClass(state)}"><i aria-hidden="true"></i>${slaText}</span></td>
      </tr>`;
  }).join("");
};

export const renderTicketTable = (tickets, now = Date.now(), showEmptyReset = false) => `
  <div class="table-scroll">
    <table class="ticket-table">
      <thead>
        <tr>
          <th>Ticket ID</th>
          <th>Issue</th>
          <th>Category</th>
          <th>Priority</th>
          <th>Assigned</th>
          <th>Status</th>
          <th>SLA deadline</th>
        </tr>
      </thead>
      <tbody>${renderTicketRows(tickets, now, showEmptyReset)}</tbody>
    </table>
  </div>`;

export const renderQueuePanel = (tickets, filters, now = Date.now()) => {
  const filtered = filterTickets(tickets, filters, now);
  const visibleRows = filtered.slice(0, 8);
  const activeFilter = hasActiveFilters(filters);

  return `
    <section class="queue-panel panel">
      <div class="panel-heading">
        <div>
          <span class="eyebrow-text">RECENT TICKETS</span>
          <h2>Ticket queue <span class="count-pill" id="queue-count">${filtered.length}</span></h2>
        </div>
        <button class="text-link" data-action="navigate" data-view="queue">View all tickets ${icon("arrow", 14)}</button>
      </div>

      <div class="queue-controls">
        <div class="queue-tabs" role="group" aria-label="Queue views">
          ${[
            { id: "all", label: "All" },
            { id: "active", label: "Active" },
            { id: "unassigned", label: "Unassigned" },
            { id: "breached", label: "Breached" },
          ].map((tab) => `<button class="queue-tab ${filters.view === tab.id ? "is-active" : ""}" data-action="set-view" data-view="${tab.id}">${tab.label}</button>`).join("")}
        </div>

        <div class="filter-controls">
          <label class="search-box">
            ${icon("search", 15)}
            <input id="ticket-search" type="search" placeholder="Search tickets…" value="${escapeHTML(filters.query)}" aria-label="Search tickets" />
          </label>
          <select data-filter="priority" aria-label="Filter by priority">
            <option value="">Priority</option>
            ${PRIORITIES.map((v) => `<option ${filters.priority === v ? "selected" : ""}>${v}</option>`).join("")}
          </select>
          <select data-filter="category" aria-label="Filter by category">
            <option value="">Category</option>
            ${CATEGORIES.map((v) => `<option ${filters.category === v ? "selected" : ""}>${v}</option>`).join("")}
          </select>
          <select data-filter="assignee" aria-label="Filter by engineer">
            <option value="">Engineer</option>
            <option value="Unassigned" ${filters.assignee === "Unassigned" ? "selected" : ""}>Unassigned</option>
            ${ENGINEERS.map((e) => `<option ${filters.assignee === e.name ? "selected" : ""}>${e.name}</option>`).join("")}
          </select>
          ${activeFilter ? `<button class="button button-quiet button-sm" data-action="reset-filters">Reset</button>` : ""}
        </div>
      </div>

      <div id="ticket-table-container">${renderTicketTable(visibleRows, now, activeFilter)}</div>

      <div class="table-footer">
        <span>Showing <strong id="visible-count">${visibleRows.length}</strong> of ${filtered.length} matching tickets</span>
        <span class="table-hint">Click any row to inspect or edit</span>
      </div>
    </section>`;
};

export const renderFullQueue = (tickets, filters, now = Date.now(), pageNumber = 1) => {
  const filtered = filterTickets(tickets, filters, now);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(Math.max(1, pageNumber), totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const pagedTickets = filtered.slice(start, start + PAGE_SIZE);
  const activeFilter = hasActiveFilters(filters);

  return `
    <section class="panel full-queue-panel">
      <div class="panel-heading">
        <div>
          <span class="eyebrow-text">TICKET DIRECTORY</span>
          <h2>All tickets <span class="count-pill" id="queue-count">${filtered.length}</span></h2>
        </div>
        <span class="muted-label">Sorted by SLA urgency</span>
      </div>

      <div class="queue-controls">
        <div class="queue-tabs" role="group" aria-label="Ticket status views">
          ${[
            { id: "all", label: "All" },
            { id: "active", label: "Active" },
            { id: "unassigned", label: "Unassigned" },
            { id: "resolved", label: "Resolved" },
            { id: "breached", label: "Breached" },
          ].map((tab) => `<button class="queue-tab ${filters.view === tab.id ? "is-active" : ""}" data-action="set-view" data-view="${tab.id}">${tab.label}</button>`).join("")}
        </div>

        <div class="filter-controls">
          <label class="search-box">
            ${icon("search", 15)}
            <input id="ticket-search" type="search" placeholder="Search ID, issue, requester…" value="${escapeHTML(filters.query)}" aria-label="Search tickets" />
          </label>
          <select data-filter="priority" aria-label="Priority">
            <option value="">Priority: any</option>
            ${PRIORITIES.map((v) => `<option ${filters.priority === v ? "selected" : ""}>${v}</option>`).join("")}
          </select>
          <select data-filter="status" aria-label="Status">
            <option value="">Status: any</option>
            ${STATUSES.map((v) => `<option ${filters.status === v ? "selected" : ""}>${v}</option>`).join("")}
          </select>
          <select data-filter="category" aria-label="Category">
            <option value="">Category: any</option>
            ${CATEGORIES.map((v) => `<option ${filters.category === v ? "selected" : ""}>${v}</option>`).join("")}
          </select>
          <select data-filter="assignee" aria-label="Engineer">
            <option value="">Engineer: any</option>
            <option value="Unassigned" ${filters.assignee === "Unassigned" ? "selected" : ""}>Unassigned</option>
            ${ENGINEERS.map((e) => `<option ${filters.assignee === e.name ? "selected" : ""}>${e.name}</option>`).join("")}
          </select>
          ${activeFilter ? `<button class="button button-quiet button-sm" data-action="reset-filters">Reset filters</button>` : ""}
        </div>
      </div>

      <div id="ticket-table-container">${renderTicketTable(pagedTickets, now, activeFilter)}</div>

      <div class="table-footer">
        <span>Showing <strong id="visible-count">${pagedTickets.length}</strong> of ${filtered.length} matching tickets</span>
        ${totalPages > 1 ? `
          <div class="pagination" role="navigation" aria-label="Ticket list pagination">
            <button class="button button-secondary button-sm" data-action="paginate" data-page="${currentPage - 1}" ${currentPage <= 1 ? "disabled" : ""}>Previous</button>
            <span class="pagination-info">Page ${currentPage} of ${totalPages}</span>
            <button class="button button-secondary button-sm" data-action="paginate" data-page="${currentPage + 1}" ${currentPage >= totalPages ? "disabled" : ""}>Next</button>
          </div>
        ` : `<span class="table-hint">Live SLA status</span>`}
      </div>
    </section>`;
};
