import { escapeHTML, formatDateTime, formatDuration } from "../utils/formatters.js";
import { SLA_HOURS } from "../utils/constants.js";
import { getSlaLabel, getSlaRemaining, getSlaState } from "../utils/sla.js";
import { renderEmptyState, renderMetricItem, renderPriorityBadge, renderStatusBadge } from "../components/ui.js";

export const renderSlaMonitor = (tickets, now = Date.now()) => {
  const monitored = tickets.filter((ticket) => ticket.status !== "Resolved");
  const breached = monitored.filter((ticket) => getSlaState(ticket, now) === "breached");
  const approaching = monitored.filter((ticket) => ["due", "due-soon"].includes(getSlaState(ticket, now)));
  const withinSla = monitored.filter((ticket) => getSlaState(ticket, now) === "on-track");

  const sorted = [...monitored].sort((a, b) => {
    const aRem = getSlaRemaining(a, now);
    const bRem = getSlaRemaining(b, now);
    return aRem - bRem;
  });

  return `
    <section class="sla-monitor-page">
      <section class="metric-strip" aria-label="SLA compliance overview">
        ${renderMetricItem({
          label: "Total Monitored",
          value: monitored.length,
          note: `${tickets.length - monitored.length} resolved excluded`,
          iconName: "shield",
        })}
        ${renderMetricItem({
          label: "Within SLA",
          value: withinSla.length,
          note: "More than 2 hours remaining",
          iconName: "check",
          tone: "metric-green",
        })}
        ${renderMetricItem({
          label: "Approaching Deadline",
          value: approaching.length,
          note: "Due within 2 hours",
          iconName: "clock",
          tone: approaching.length ? "metric-warn" : "",
        })}
        ${renderMetricItem({
          label: "Breached Tickets",
          value: breached.length,
          note: "Immediate escalation required",
          iconName: "alert",
          tone: breached.length ? "metric-danger" : "",
        })}
      </section>

      <section class="panel sla-table-panel">
        <div class="panel-heading">
          <div>
            <span class="eyebrow-text">ACTIVE COMMITMENTS</span>
            <h2>SLA countdown &amp; breach queue</h2>
          </div>
          <span class="muted-label">Sorted by remaining time</span>
        </div>

        ${!sorted.length ? renderEmptyState({
          iconName: "check",
          title: "All active SLAs are clear",
          subtitle: "There are no open or pending tickets currently under SLA monitoring.",
        }) : `
          <div class="table-scroll">
            <table class="ticket-table sla-table">
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Issue &amp; Owner</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>SLA Target</th>
                  <th>Remaining</th>
                  <th>Breach State</th>
                </tr>
              </thead>
              <tbody>
                ${sorted.map((ticket) => {
                  const state = getSlaState(ticket, now);
                  const remaining = getSlaRemaining(ticket, now);
                  const isBreached = state === "breached";
                  const isWarning = state === "due" || state === "due-soon";
                  const rowTone = isBreached ? "row-breached" : isWarning ? "row-warning" : "";
                  const remainingLabel = isBreached
                    ? `+${formatDuration(Math.abs(remaining))} overdue`
                    : state === "due"
                      ? "Due now"
                      : formatDuration(remaining);

                  return `
                    <tr class="ticket-row ${rowTone}" data-action="open-ticket" data-ticket-id="${ticket.id}" tabindex="0">
                      <td><span class="ticket-id">${ticket.id}</span></td>
                      <td>
                        <div class="ticket-title-cell">
                          <strong>${escapeHTML(ticket.title)}</strong>
                          <span>${escapeHTML(ticket.assignee || "Unassigned")} · ${escapeHTML(ticket.category)}</span>
                        </div>
                      </td>
                      <td>${renderPriorityBadge(ticket.priority)}</td>
                      <td>${renderStatusBadge(ticket.status)}</td>
                      <td><span class="created-cell">${formatDateTime(ticket.createdAt)}</span></td>
                      <td><span class="sla-target-cell">${SLA_HOURS[ticket.priority]}h · ${formatDateTime(ticket.dueAt)}</span></td>
                      <td><span class="sla-cell sla-${isBreached ? "breached" : state}"><i aria-hidden="true"></i>${remainingLabel}</span></td>
                      <td><span class="breach-state-pill state-${isBreached ? "breached" : isWarning ? "warning" : "ok"}">${getSlaLabel(ticket, now)}</span></td>
                    </tr>`;
                }).join("")}
              </tbody>
            </table>
          </div>
        `}
      </section>
    </section>`;
};
