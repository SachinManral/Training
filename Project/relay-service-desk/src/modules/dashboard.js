import { escapeHTML, formatDuration, formatRelative } from "../utils/formatters.js";
import { getSlaRemaining, getSlaState } from "../utils/sla.js";
import { CATEGORIES, ENGINEERS } from "../utils/constants.js";
import { icon } from "../utils/dom.js";
import { renderMetricItem, renderEmptyState, statusClass } from "../components/ui.js";

export const renderMetricStrip = (metrics) => `
  <section class="metric-strip" aria-label="Service desk key metrics">
    ${renderMetricItem({
      label: "Open Tickets",
      value: metrics.open,
      note: `${metrics.active} active · ${metrics.unassigned} unassigned`,
      iconName: "inbox",
    })}
    ${renderMetricItem({
      label: "Pending Tickets",
      value: metrics.pending,
      note: `${metrics.atRisk} due within 2 hours`,
      iconName: "clock",
      tone: metrics.atRisk ? "metric-warn" : "",
    })}
    ${renderMetricItem({
      label: "Resolved Tickets",
      value: metrics.resolved,
      note: `${metrics.resolutionRate}% resolution rate · ${metrics.avgResolutionLabel} avg`,
      iconName: "check",
      tone: "metric-green",
    })}
    ${renderMetricItem({
      label: "SLA Breaches",
      value: metrics.breached,
      note: "Active and historical breaches",
      iconName: "alert",
      tone: metrics.breached ? "metric-danger" : "",
    })}
  </section>`;

export const renderHeroVisual = (metrics) => `
  <div class="hero-visual-wrap" aria-label="Operational snapshot">
    <div class="hero-peach-accent" aria-hidden="true"></div>
    <figure class="hero-architecture">
      <svg viewBox="0 0 560 360" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Monochrome architectural geometry">
        <defs>
          <linearGradient id="arch-sky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#EBE8E0"/>
            <stop offset="100%" stop-color="#DED9CE"/>
          </linearGradient>
          <linearGradient id="arch-wall-light" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#CFCAC0"/>
            <stop offset="100%" stop-color="#A6A095"/>
          </linearGradient>
          <linearGradient id="arch-wall-dark" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#2A2926"/>
            <stop offset="100%" stop-color="#141412"/>
          </linearGradient>
        </defs>
        <rect width="560" height="360" fill="url(#arch-sky)"/>
        <!-- Subtle architectural grid lines -->
        <path d="M0 90H560M0 180H560M0 270H560" stroke="#D5D0C5" stroke-width="1"/>
        <path d="M140 0V360M280 0V360M420 0V360" stroke="#D5D0C5" stroke-width="1"/>
        <!-- Concrete architectural cantilever -->
        <polygon points="150,360 150,115 415,48 560,82 560,360" fill="url(#arch-wall-light)"/>
        <polygon points="415,48 560,82 560,360 415,360" fill="#8C877D"/>
        <!-- Deep recessed glass facade -->
        <polygon points="190,360 190,145 415,92 415,360" fill="url(#arch-wall-dark)"/>
        <!-- Structural mullions -->
        <line x1="265" y1="127" x2="265" y2="360" stroke="#474540" stroke-width="2"/>
        <line x1="340" y1="109" x2="340" y2="360" stroke="#474540" stroke-width="2"/>
        <line x1="190" y1="220" x2="415" y2="178" stroke="#474540" stroke-width="2"/>
        <line x1="190" y1="290" x2="415" y2="260" stroke="#474540" stroke-width="2"/>
        <!-- Crisp sunlit edge highlight -->
        <polyline points="150,360 150,115 415,48 560,82" stroke="#F8F6F0" stroke-width="1.5" fill="none" opacity="0.8"/>
        <line x1="415" y1="48" x2="415" y2="360" stroke="#F8F6F0" stroke-width="1" opacity="0.45"/>
      </svg>
    </figure>
    <div class="hero-floating-card">
      <span class="floating-eyebrow">OPEN TICKETS</span>
      <div class="floating-value">${metrics.open}</div>
      <div class="floating-meta">
        <span>${metrics.active} active in queue</span>
        <span class="floating-dot" aria-hidden="true">·</span>
        <span>${metrics.atRisk} due &le; 2h</span>
      </div>
    </div>
  </div>`;

export const renderSlaWatch = (tickets, now = Date.now()) => {
  const watch = tickets
    .filter((ticket) => ticket.status !== "Resolved" && (ticket.status === "Pending" || ["breached", "due", "due-soon"].includes(getSlaState(ticket, now))))
    .sort((a, b) => {
      const aState = getSlaState(a, now);
      const bState = getSlaState(b, now);
      const rank = (state) => (state === "breached" ? 0 : state === "due" ? 1 : state === "due-soon" ? 2 : 3);
      return rank(aState) - rank(bState) || getSlaRemaining(a, now) - getSlaRemaining(b, now);
    })
    .slice(0, 5);

  if (!watch.length) {
    return renderEmptyState({
      iconName: "check",
      title: "Nothing urgent",
      subtitle: "Every active ticket is within its SLA window.",
    });
  }

  return watch.map((ticket) => {
    const remaining = getSlaRemaining(ticket, now);
    const state = getSlaState(ticket, now);
    const breached = state === "breached";
    const pending = ticket.status === "Pending" && !["due", "due-soon"].includes(state);
    const dueNow = state === "due";
    const toneClass = breached ? "alert-danger" : (dueNow || state === "due-soon") ? "alert-warn" : "alert-neutral";

    return `
      <button class="sla-alert-item ${toneClass}" data-action="open-ticket" data-ticket-id="${ticket.id}">
        <span class="alert-indicator priority-${ticket.priority.toLowerCase()}" aria-hidden="true"></span>
        <span class="alert-copy">
          <strong>${escapeHTML(ticket.title)}</strong>
          <small>${ticket.id} · ${escapeHTML(ticket.priority)} · ${escapeHTML(ticket.assignee || "Unassigned")}</small>
        </span>
        <span class="alert-time ${breached ? "time-breach" : ""}">
          <strong>${breached ? `+${formatDuration(Math.abs(remaining))}` : dueNow ? "Due now" : pending ? "Pending" : formatDuration(remaining)}</strong>
          <small>${breached ? "overdue" : dueNow ? "deadline" : pending ? "on hold" : "remaining"}</small>
        </span>
      </button>`;
  }).join("");
};

export const renderActivityPreview = (activity, now = Date.now()) =>
  activity.slice(0, 5).map((entry) => `
    <div class="timeline-row">
      <span class="timeline-dot dot-${escapeHTML(entry.type)}" aria-hidden="true"></span>
      <div class="timeline-copy">
        <p>${escapeHTML(entry.message)}</p>
        <small>${escapeHTML(entry.actor)} · ${formatRelative(entry.createdAt, now)}</small>
      </div>
    </div>`).join("") || `<p class="muted-empty">No activity recorded yet.</p>`;

export const renderMiniTrend = (tickets) => {
  const days = Array.from({ length: 7 }, (_, offset) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - offset));
    date.setHours(0, 0, 0, 0);
    const next = new Date(date);
    next.setDate(next.getDate() + 1);
    return {
      date,
      count: tickets.filter((ticket) => {
        const created = new Date(ticket.createdAt);
        return created >= date && created < next;
      }).length,
    };
  });
  const max = Math.max(1, ...days.map((day) => day.count));

  return `
    <div class="mini-trend" aria-label="Tickets created over the last seven days">
      ${days.map((day) => `
        <div class="trend-col">
          <div class="trend-bar-wrap">
            <span class="trend-bar ${day.count > 0 ? "has-data" : ""}" style="height:${Math.max(8, (day.count / max) * 100)}%" title="${day.count} tickets"></span>
          </div>
          <small>${new Intl.DateTimeFormat("en", { weekday: "narrow" }).format(day.date)}</small>
        </div>
      `).join("")}
    </div>`;
};

export const renderOverviewAnalytics = (tickets, metrics) => {
  const statuses = ["Open", "In Progress", "Pending", "Resolved"].map((status) => ({
    label: status,
    count: tickets.filter((t) => t.status === status).length,
  }));
  const maxStatus = Math.max(1, ...statuses.map((s) => s.count));

  const categories = CATEGORIES.map((category) => ({
    label: category,
    count: tickets.filter((t) => t.category === category).length,
  }))
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count);
  const maxCat = Math.max(1, ...categories.map((c) => c.count));

  const engineers = ENGINEERS.map((eng) => {
    const owned = tickets.filter((t) => t.assignee === eng.name);
    const active = owned.filter((t) => t.status !== "Resolved").length;
    const resolved = owned.filter((t) => t.status === "Resolved").length;
    return { ...eng, total: owned.length, active, resolved };
  });
  const maxEng = Math.max(1, ...engineers.map((e) => e.total));

  const weeklyCount = tickets.filter((t) => new Date(t.createdAt) > Date.now() - 7 * 86_400_000).length;

  return `
    <section class="analytics-section" aria-label="Service desk analytics">
      <div class="section-header-row">
        <div>
          <span class="eyebrow-text">ANALYTICS</span>
          <h2>Operational breakdown</h2>
        </div>
        <button class="text-link" data-action="navigate" data-view="reports">Full performance report ${icon("arrow", 13)}</button>
      </div>

      <div class="analytics-grid">
        <article class="panel analytics-card">
          <div class="panel-heading">
            <div>
              <span class="eyebrow-text">DISTRIBUTION</span>
              <h3>By status</h3>
            </div>
            <span class="muted-label">${tickets.length} total</span>
          </div>
          <div class="dist-bars">
            ${statuses.map((item) => `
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
        </article>

        <article class="panel analytics-card">
          <div class="panel-heading">
            <div>
              <span class="eyebrow-text">7-DAY VOLUME</span>
              <h3>Incoming trend</h3>
            </div>
            <span class="muted-label">${weeklyCount} this week</span>
          </div>
          <div class="trend-summary-row">
            <strong>${metrics.resolvedToday}</strong>
            <span>resolved today · ${metrics.resolutionRate}% overall rate</span>
          </div>
          ${renderMiniTrend(tickets)}
        </article>

        <article class="panel analytics-card">
          <div class="panel-heading">
            <div>
              <span class="eyebrow-text">CATEGORIES</span>
              <h3>Request mix</h3>
            </div>
            <span class="muted-label">By volume</span>
          </div>
          <div class="dist-bars">
            ${categories.map((item) => `
              <div class="dist-row">
                <div class="dist-meta">
                  <span>${item.label}</span>
                  <strong>${item.count}</strong>
                </div>
                <div class="dist-track">
                  <span class="dist-fill fill-peach" style="width:${(item.count / maxCat) * 100}%"></span>
                </div>
              </div>
            `).join("") || `<p class="muted-empty">No category data yet.</p>`}
          </div>
        </article>

        <article class="panel analytics-card">
          <div class="panel-heading">
            <div>
              <span class="eyebrow-text">WORKLOAD</span>
              <h3>Engineer capacity</h3>
            </div>
            <span class="muted-label">${ENGINEERS.length} engineers</span>
          </div>
          <div class="dist-bars">
            ${engineers.map((eng) => `
              <div class="dist-row">
                <div class="dist-meta">
                  <span>${eng.name}</span>
                  <strong>${eng.active} active / ${eng.total}</strong>
                </div>
                <div class="dist-track">
                  <span class="dist-fill fill-ink" style="width:${(eng.total / maxEng) * 100}%"></span>
                </div>
              </div>
            `).join("")}
          </div>
        </article>
      </div>
    </section>`;
};
