import { escapeHTML } from "./utils/formatters.js";
import { icon } from "./utils/dom.js";
import { getSlaState } from "./utils/sla.js";
import { validateTicketPayload } from "./modules/validation.js";
import { renderAppHeader, renderPageHeader } from "./components/ui.js";
import {
  renderMetricStrip,
  renderHeroVisual,
  renderSlaWatch,
  renderActivityPreview,
  renderOverviewAnalytics,
} from "./modules/dashboard.js";
import { renderQueuePanel, renderFullQueue, filterTickets, renderTicketTable } from "./modules/management.js";
import { renderSlaMonitor } from "./modules/sla-monitor.js";
import { renderTicketDetail } from "./modules/ticket-detail.js";
import { renderTicketForm } from "./modules/ticket-form.js";
import { renderReports } from "./modules/reports.js";
import { renderActivityPage } from "./modules/activity.js";
import { fetchSampleTodos } from "./services/api.js";

const initialFilters = () => ({ view: "all", query: "", priority: "", status: "", category: "", assignee: "" });

const dayGreeting = () => {
  const hour = new Date().getHours();
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
};

const formattedToday = () => new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  day: "2-digit",
  month: "short",
  year: "numeric",
}).format(new Date());

export class RelayApp {
  constructor(root, ticketService) {
    this.root = root;
    this.service = ticketService;
    this.state = {
      page: "overview",
      filters: initialFilters(),
      queuePage: 1,
      selectedTicketId: null,
      modalOpen: false,
      mobileNavOpen: false,
      notificationsOpen: false,
      toast: null,
      api: { status: "idle", message: "" },
      now: Date.now(),
    };
    this.toastTimer = null;
    this.slaTimer = null;
    this.isMounted = false;
    this.isDestroyed = false;
    this.unsubscribe = this.service.subscribe(() => this.render());
    this.service.onNotification = (notification) => this.showToast(notification.message, notification.type);
  }

  mount() {
    if (this.isMounted || this.isDestroyed) return;
    this.isMounted = true;
    this.service.initialize();
    this.root.addEventListener("click", (event) => this.handleClick(event));
    this.root.addEventListener("submit", (event) => this.handleSubmit(event));
    this.root.addEventListener("change", (event) => this.handleChange(event));
    this.root.addEventListener("input", (event) => this.handleInput(event));
    this.root.addEventListener("keydown", (event) => this.handleKeydown(event));
    document.addEventListener("keydown", this.escapeHandler = (event) => {
      if (event.key === "Escape") this.closeOverlays();
    });
    this.render();
    // One timer owns SLA refresh for the lifetime of the app; renders never create another.
    this.slaTimer = window.setInterval(() => {
      this.state.now = Date.now();
      if (this.service.syncBreaches()) return;
      this.renderLiveRegions();
    }, 30_000);
    window.addEventListener("pagehide", () => this.destroy(), { once: true });
  }

  destroy() {
    if (this.isDestroyed) return;
    if (this.slaTimer) window.clearInterval(this.slaTimer);
    if (this.toastTimer) window.clearTimeout(this.toastTimer);
    this.slaTimer = null;
    this.toastTimer = null;
    this.unsubscribe?.();
    document.removeEventListener("keydown", this.escapeHandler);
    this.isDestroyed = true;
  }

  get tickets() { return this.service.getTickets(); }
  get selectedTicket() { return this.tickets.find((ticket) => ticket.id === this.state.selectedTicketId); }

  render() {
    this.state.now = Date.now();
    const metrics = this.service.getMetrics();
    const tickets = this.tickets;
    const activity = this.service.getRecentActivity(80);
    const alertCount = tickets.filter(
      (t) => t.status !== "Resolved" && ["breached", "due", "due-soon"].includes(getSlaState(t, this.state.now))
    ).length;

    const notificationsHtml = renderSlaWatch(tickets, this.state.now);
    const headerHtml = renderAppHeader({
      page: this.state.page,
      alertCount,
      mobileNavOpen: this.state.mobileNavOpen,
      notificationsOpen: this.state.notificationsOpen,
      notificationsHtml,
    });

    const pageHeaderHtml = this.renderCurrentPageHeader(metrics);
    const pageContent = this.state.page === "overview"
      ? this.renderOverview(tickets, metrics, activity)
      : this.state.page === "queue"
        ? renderFullQueue(tickets, this.state.filters, this.state.now, this.state.queuePage)
        : this.state.page === "sla"
          ? renderSlaMonitor(tickets, this.state.now)
          : this.state.page === "activity"
            ? renderActivityPage(activity, tickets, this.state.now)
            : renderReports(tickets, metrics, this.state.now);

    const apiNoticeHtml = this.state.api.status === "error"
      ? `<div class="api-notice api-error" role="alert"><span>${icon("alert", 17)}</span><div><strong>Sample data could not be loaded</strong><small>${escapeHTML(this.state.api.message)} Your saved tickets are safe.</small></div><button class="button button-secondary button-sm" data-action="retry-api">Retry import ${icon("refresh", 14)}</button></div>`
      : this.state.api.status === "success"
        ? `<div class="api-notice api-success" role="status"><span>${icon("check", 17)}</span><div><strong>Sample data imported</strong><small>${escapeHTML(this.state.api.message)}</small></div><button class="button button-quiet button-sm" data-action="dismiss-api">Dismiss</button></div>`
        : "";

    this.root.innerHTML = `
      <div class="app-shell">
        ${headerHtml}
        <main class="main-content">
          <div class="page-wrap">
            ${pageHeaderHtml}
            ${apiNoticeHtml}
            ${pageContent}
          </div>
        </main>
        ${this.state.modalOpen ? renderTicketForm() : ""}
        ${this.selectedTicket ? renderTicketDetail(this.selectedTicket, this.service.getActivity(), this.state.now) : ""}
        ${this.state.toast ? `<div class="toast toast-${this.state.toast.type}" role="status"><span class="toast-mark">${icon(this.state.toast.type === "error" ? "alert" : "check", 16)}</span><span>${escapeHTML(this.state.toast.message)}</span></div>` : ""}
      </div>`;
  }

  renderCurrentPageHeader(metrics) {
    if (this.state.page === "overview") {
      return `
        <section class="hero-section">
          <div class="hero-copy">
            <div class="hero-meta-row">
              <div class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span><span>SUPPORT OPERATIONS</span></div>
              <span class="hero-date">${formattedToday()}</span>
            </div>
            <h1 class="hero-title">${dayGreeting()}, Sachin.</h1>
            <p class="hero-subtitle">Here's what's happening across your service desk today.</p>
            <div class="hero-actions">
              <button class="button button-primary" data-action="new-ticket">
                <span>Create Ticket</span>
                ${icon("arrow", 15)}
              </button>
              <button class="button button-secondary" data-action="navigate" data-view="queue">View Tickets</button>
              <button class="button button-quiet" data-action="import-samples" ${this.state.api.status === "loading" ? "disabled" : ""}>
                ${icon("layers", 15)}
                <span>${this.state.api.status === "loading" ? "Importing…" : "Import sample data"}</span>
              </button>
            </div>
          </div>
          ${renderHeroVisual(metrics)}
        </section>`;
    }

    const meta = {
      queue: {
        eyebrow: "TICKET MANAGEMENT",
        title: "All Tickets",
        subtitle: "Search, filter, assign and resolve every service request in one place.",
        actionsHtml: `<button class="button button-primary" data-action="new-ticket">${icon("plus", 15)}<span>Create Ticket</span></button>`,
      },
      sla: {
        eyebrow: "SERVICE COMMITMENTS",
        title: "SLA Monitor",
        subtitle: "Track active response deadlines, approaching warnings and breached tickets.",
        actionsHtml: `<button class="button button-secondary" data-action="navigate" data-view="queue">View Ticket Queue</button>`,
      },
      reports: {
        eyebrow: "OPERATIONAL ANALYTICS",
        title: "Reports",
        subtitle: "Resolution velocity, category distribution and engineer capacity.",
        actionsHtml: `<button class="button button-primary" data-action="new-ticket">${icon("plus", 15)}<span>New Ticket</span></button>`,
      },
      activity: {
        eyebrow: "AUDIT TRAIL",
        title: "Activity Log",
        subtitle: "Chronological record of ticket updates, assignments and SLA events.",
        actionsHtml: `<button class="button button-secondary" data-action="navigate" data-view="overview">Back to Overview</button>`,
      },
    }[this.state.page];

    return renderPageHeader({
      ...meta,
      metaHtml: `<span class="page-date">${formattedToday()}</span>`,
    });
  }

  renderOverview(tickets, metrics, activity) {
    return `
      ${renderMetricStrip(metrics)}
      <div class="dashboard-grid">
        <div class="dashboard-primary">
          ${renderQueuePanel(tickets, this.state.filters, this.state.now)}
        </div>
        <aside class="dashboard-aside">
          <section class="panel watch-panel">
            <div class="panel-heading">
              <div>
                <span class="eyebrow-text">SLA ALERTS</span>
                <h3>Needs attention</h3>
              </div>
              <button class="text-link" data-action="navigate" data-view="sla">Monitor ${icon("arrow", 12)}</button>
            </div>
            <div class="watch-list">${renderSlaWatch(tickets, this.state.now)}</div>
            <div class="watch-footer">
              <span>Warning window: 2 hours</span>
              <button class="text-link" data-action="set-view" data-view="breached">View breaches ${icon("arrow", 12)}</button>
            </div>
          </section>

          <section class="panel activity-panel">
            <div class="panel-heading">
              <div>
                <span class="eyebrow-text">RECENT ACTIVITY</span>
                <h3>Latest updates</h3>
              </div>
              <button class="text-link" data-action="navigate" data-view="activity">See all ${icon("arrow", 12)}</button>
            </div>
            <div class="activity-preview">${renderActivityPreview(activity, this.state.now)}</div>
          </section>
        </aside>
      </div>
      ${renderOverviewAnalytics(tickets, metrics)}`;
  }

  renderLiveRegions() {
    if (this.state.page !== "overview") {
      this.render();
      return;
    }
    const metrics = this.service.getMetrics();
    const strip = this.root.querySelector(".metric-strip");
    if (strip) strip.outerHTML = renderMetricStrip(metrics);
    const watch = this.root.querySelector(".watch-list");
    if (watch) watch.innerHTML = renderSlaWatch(this.tickets, this.state.now);
    const table = this.root.querySelector("#ticket-table-container");
    if (table) {
      const filtered = filterTickets(this.tickets, this.state.filters, this.state.now);
      const visible = filtered.slice(0, 8);
      table.innerHTML = renderTicketTable(visible, this.state.now);
      const count = this.root.querySelector("#queue-count");
      if (count) count.textContent = String(filtered.length);
      const visibleCount = this.root.querySelector("#visible-count");
      if (visibleCount) visibleCount.textContent = String(visible.length);
    }
  }

  async importSamples() {
    this.state.api = { status: "loading", message: "" };
    this.render();
    try {
      const result = await this.service.importSampleTickets(fetchSampleTodos);
      this.state.api = { status: "success", message: `${result.added} new records added; ${result.skipped} duplicate records skipped.` };
      this.state.page = "queue";
      this.state.queuePage = 1;
      this.showToast(result.added ? `${result.added} sample tickets added.` : "No new sample tickets to import.");
    } catch (error) {
      this.state.api = { status: "error", message: error instanceof Error ? error.message : "Network request failed." };
    }
    this.render();
  }

  showToast(message, type = "success") {
    this.state.toast = { message, type };
    this.render();
    if (this.toastTimer) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.state.toast = null;
      this.render();
    }, 3400);
  }

  closeOverlays() {
    if (this.state.modalOpen || this.state.selectedTicketId || this.state.notificationsOpen || this.state.mobileNavOpen) {
      this.state.modalOpen = false;
      this.state.selectedTicketId = null;
      this.state.notificationsOpen = false;
      this.state.mobileNavOpen = false;
      this.render();
    }
  }

  handleClick(event) {
    const actionNode = event.target.closest("[data-action]");
    if (!actionNode || !this.root.contains(actionNode)) {
      if (this.state.notificationsOpen && !event.target.closest(".notification-wrap")) {
        this.state.notificationsOpen = false;
        this.render();
      }
      return;
    }

    const action = actionNode.dataset.action;
    if (action === "navigate") {
      this.state.page = actionNode.dataset.view;
      this.state.filters = initialFilters();
      this.state.queuePage = 1;
      this.state.selectedTicketId = null;
      this.state.mobileNavOpen = false;
      this.state.notificationsOpen = false;
      this.render();
    } else if (action === "toggle-mobile-nav") {
      this.state.mobileNavOpen = !this.state.mobileNavOpen;
      this.state.notificationsOpen = false;
      this.render();
    } else if (action === "toggle-notifications") {
      this.state.notificationsOpen = !this.state.notificationsOpen;
      this.state.mobileNavOpen = false;
      this.render();
    } else if (action === "new-ticket") {
      this.state.modalOpen = true;
      this.state.mobileNavOpen = false;
      this.state.notificationsOpen = false;
      this.render();
      this.root.querySelector("[name=title]")?.focus();
    } else if (action === "close-modal") {
      if (event.target === actionNode || actionNode.classList.contains("icon-button") || actionNode.type === "button") {
        this.state.modalOpen = false;
        this.render();
      }
    } else if (action === "close-detail") {
      if (event.target === actionNode || actionNode.classList.contains("icon-button")) {
        this.state.selectedTicketId = null;
        this.render();
      }
    } else if (action === "open-ticket") {
      this.state.selectedTicketId = actionNode.dataset.ticketId;
      this.state.notificationsOpen = false;
      this.render();
    } else if (action === "set-view") {
      this.state.filters.view = actionNode.dataset.view;
      this.state.queuePage = 1;
      if (this.state.page !== "overview" && this.state.page !== "queue") {
        this.state.page = "queue";
      } else if (actionNode.dataset.view === "breached" && this.state.page === "overview") {
        this.state.page = "queue";
      }
      this.render();
    } else if (action === "reset-filters") {
      this.state.filters = initialFilters();
      this.state.queuePage = 1;
      this.render();
    } else if (action === "paginate") {
      this.state.queuePage = Math.max(1, Number(actionNode.dataset.page || 1));
      this.render();
    } else if (action === "import-samples" || action === "retry-api") {
      this.importSamples();
    } else if (action === "dismiss-api") {
      this.state.api = { status: "idle", message: "" };
      this.render();
    } else if (action === "export-csv") {
      this.exportCSV();
    }
  }

  handleSubmit(event) {
    const form = event.target.closest("form[data-form]");
    if (!form) return;
    event.preventDefault();
    const formData = new FormData(form);
    const formType = form.dataset.form;
    try {
      if (formType === "create-ticket") {
        const result = validateTicketPayload(Object.fromEntries(formData.entries()));
        this.clearFormErrors(form);
        if (!result.isValid) {
          this.showFormErrors(form, result.errors);
          return;
        }
        const ticketPayload = { ...result.value };
        delete ticketPayload.quantity;
        const ticket = this.service.createTicket(ticketPayload);
        this.state.modalOpen = false;
        this.state.page = "queue";
        this.state.queuePage = 1;
        this.state.filters = { ...initialFilters(), view: "active" };
        this.state.selectedTicketId = ticket.id;
        this.render();
      } else if (formType === "update-ticket") {
        const ticketId = form.dataset.ticketId;
        const current = this.tickets.find((ticket) => ticket.id === ticketId);
        const validation = validateTicketPayload({ ...current, ...Object.fromEntries(formData.entries()) });
        if (!validation.isValid) throw new Error(Object.values(validation.errors)[0]);
        const changes = { ...validation.value };
        delete changes.quantity;
        this.service.updateTicket(ticketId, changes);
        this.state.selectedTicketId = ticketId;
        this.render();
      } else if (formType === "comment") {
        this.service.addComment(form.dataset.ticketId, formData.get("message"));
        this.state.selectedTicketId = form.dataset.ticketId;
        this.render();
      }
    } catch (error) {
      this.showToast(error.message || "Something went wrong.", "error");
    }
  }

  clearFormErrors(form) {
    form.querySelectorAll(".field-error").forEach((node) => { node.textContent = ""; });
    form.querySelectorAll(".field-invalid").forEach((node) => node.classList.remove("field-invalid"));
  }

  showFormErrors(form, errors) {
    Object.entries(errors).forEach(([field, message]) => {
      const error = form.querySelector(`[data-error="${field}"]`);
      const input = form.elements.namedItem(field);
      if (error) error.textContent = message;
      if (input) input.classList.add("field-invalid");
    });
    const firstInvalid = form.querySelector(".field-invalid");
    firstInvalid?.focus();
  }

  handleChange(event) {
    const filter = event.target.dataset.filter;
    if (filter) {
      this.state.filters[filter] = event.target.value;
      this.state.queuePage = 1;
      this.render();
    }
  }

  handleInput(event) {
    if (event.target.id !== "ticket-search") return;
    this.state.filters.query = event.target.value;
    this.state.queuePage = 1;
    const filtered = filterTickets(this.tickets, this.state.filters, this.state.now);
    const visible = this.state.page === "overview" ? filtered.slice(0, 8) : filtered.slice(0, 10);
    const table = this.root.querySelector("#ticket-table-container");
    if (table) table.innerHTML = renderTicketTable(visible, this.state.now);
    const count = this.root.querySelector("#queue-count");
    if (count) count.textContent = String(filtered.length);
    const visibleCount = this.root.querySelector("#visible-count");
    if (visibleCount) visibleCount.textContent = String(visible.length);
  }

  handleKeydown(event) {
    if ((event.key === "Enter" || event.key === " ") && event.target.matches("tr[data-action='open-ticket']")) {
      event.preventDefault();
      this.state.selectedTicketId = event.target.dataset.ticketId;
      this.render();
    }
  }

  exportCSV() {
    const headers = ["Ticket ID", "Title", "Requester", "Category", "Priority", "Status", "Assignee", "Created At", "SLA Due At", "Resolved At", "SLA Breached", "Source"];
    const quote = (value) => {
      let clean = String(value ?? "");
      if (/^[=+\-@\t\r]/.test(clean)) clean = `'${clean}`; // prevent spreadsheet formula execution on open
      return `"${clean.replaceAll('"', '""')}"`;
    };
    const rows = this.tickets.map((ticket) => [
      ticket.id, ticket.title, ticket.requester, ticket.category, ticket.priority,
      ticket.status, ticket.assignee, ticket.createdAt, ticket.dueAt,
      ticket.resolvedAt, ticket.wasBreached, ticket.source,
    ]);
    const csv = [headers, ...rows].map((row) => row.map(quote).join(",")).join("\r\n");
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `relay-ticket-report-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    this.showToast("Ticket report exported as CSV.");
  }
}
