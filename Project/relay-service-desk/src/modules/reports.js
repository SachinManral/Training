import { getSlaState } from "../utils/sla.js";
import { ENGINEERS, CATEGORIES } from "../utils/constants.js";
import { icon } from "../utils/dom.js";
import { renderMetricItem, statusClass } from "../components/ui.js";

export const renderReports = (tickets, metrics, now = Date.now()) => {
  const statusCounts = ["Open", "In Progress", "Pending", "Resolved"].map((status) => ({
    label: status,
    count: tickets.filter((ticket) => ticket.status === status).length,
  }));
  const maxStatus = Math.max(1, ...statusCounts.map((item) => item.count));

  const categoryCounts = CATEGORIES.map((category) => ({
    category,
    count: tickets.filter((ticket) => ticket.category === category).length,
  }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count);
  const maxCategory = Math.max(1, ...categoryCounts.map((item) => item.count));

  const engineerRows = ENGINEERS.map((engineer) => {
    const owned = tickets.filter((ticket) => ticket.assignee === engineer.name);
    const resolved = owned.filter((ticket) => ticket.status === "Resolved").length;
    const breached = owned.filter((ticket) => ticket.wasBreached || getSlaState(ticket, now) === "breached").length;
    return { ...engineer, total: owned.length, resolved, active: owned.length - resolved, breached };
  });

  const slaCompliance = tickets.length
    ? Math.round(((tickets.length - metrics.breached) / tickets.length) * 100)
    : 100;

  return `
    <section class="report-page">
      <div class="report-toolbar">
        <div>
          <span class="eyebrow-text">SERVICE PERFORMANCE</span>
          <h2>Reports &amp; insights</h2>
          <p class="panel-subtitle">Queue health, SLA compliance, category breakdown and engineer workload calculated from live records.</p>
        </div>
        <button class="button button-secondary" data-action="export-csv">
          ${icon("download", 15)}
          <span>Export CSV</span>
        </button>
      </div>

      <section class="metric-strip" aria-label="Report summary metrics">
        ${renderMetricItem({
          label: "Total Tickets",
          value: metrics.total,
          note: `${metrics.active} active · ${metrics.resolved} resolved`,
          iconName: "inbox",
        })}
        ${renderMetricItem({
          label: "Resolution Rate",
          value: `${metrics.resolutionRate}%`,
          note: `${metrics.resolvedToday} resolved today`,
          iconName: "check",
          tone: "metric-green",
        })}
        ${renderMetricItem({
          label: "Avg Resolution Time",
          value: metrics.avgResolutionLabel,
          note: "From creation to resolution",
          iconName: "clock",
        })}
        ${renderMetricItem({
          label: "SLA Compliance",
          value: `${slaCompliance}%`,
          note: `${metrics.breached} breached records`,
          iconName: "shield",
          tone: metrics.breached ? "metric-danger" : "metric-green",
        })}
      </section>

      <div class="report-grid">
        <section class="panel report-panel">
          <div class="panel-heading">
            <div>
              <span class="eyebrow-text">QUEUE COMPOSITION</span>
              <h3>By status</h3>
            </div>
            <span class="muted-label">${tickets.length} tickets</span>
          </div>
          <div class="dist-bars">
            ${statusCounts.map((item) => `
              <div class="dist-row">
                <div class="dist-meta">
                  <span>${item.label}</span>
                  <strong>${item.count}</strong>
                </div>
                <div class="dist-track">
                  <span class="dist-fill fill-${statusClass(item.label)}" style="width:${(item.count / maxStatus) * 100}%"></span>
                </div>
              </div>
            `).join("")}
          </div>
        </section>

        <section class="panel report-panel">
          <div class="panel-heading">
            <div>
              <span class="eyebrow-text">REQUEST TYPES</span>
              <h3>By category</h3>
            </div>
            <span class="muted-label">Most common first</span>
          </div>
          <div class="category-list">
            ${categoryCounts.map((item, index) => `
              <div class="category-row">
                <span class="category-index">0${index + 1}</span>
                <span class="category-name">${item.category}</span>
                <strong>${item.count}</strong>
                <div class="category-track">
                  <span class="category-fill" style="width:${(item.count / maxCategory) * 100}%"></span>
                </div>
              </div>
            `).join("") || `<p class="muted-empty">No category data yet.</p>`}
          </div>
        </section>
      </div>

      <section class="panel workload-panel">
        <div class="panel-heading">
          <div>
            <span class="eyebrow-text">TEAM CAPACITY</span>
            <h3>Engineer workload</h3>
          </div>
          <span class="muted-label">Assigned tickets only</span>
        </div>
        <div class="table-scroll">
          <table class="ticket-table workload-table">
            <thead>
              <tr>
                <th>Engineer</th>
                <th>Assigned</th>
                <th>Active</th>
                <th>Resolved</th>
                <th>SLA breaches</th>
                <th>Resolution mix</th>
              </tr>
            </thead>
            <tbody>
              ${engineerRows.map((engineer) => `
                <tr>
                  <td>
                    <span class="assignee-cell">
                      <span class="avatar-chip">${engineer.initials}</span>
                      <strong>${engineer.name}</strong>
                    </span>
                  </td>
                  <td>${engineer.total}</td>
                  <td>${engineer.active}</td>
                  <td>${engineer.resolved}</td>
                  <td><span class="breach-count ${engineer.breached ? "has-breach" : ""}">${engineer.breached}</span></td>
                  <td>
                    <span class="workload-track">
                      <span class="workload-fill" style="width:${engineer.total ? (engineer.resolved / engineer.total) * 100 : 0}%"></span>
                    </span>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </section>

      <p class="report-footnote">All figures above are computed directly from your local Relay ticket records and SLA history.</p>
    </section>`;
};
