import { escapeHTML } from "../utils/formatters.js";
import { icon } from "../utils/dom.js";

export const statusClass = (status) => String(status || "Open").toLowerCase().replaceAll(" ", "-");
export const priorityClass = (priority) => String(priority || "Medium").toLowerCase();

export const renderBrandLogo = () => `
  <button class="brand-link" data-action="navigate" data-view="overview" aria-label="Relay home">
    <span class="brand-mark" aria-hidden="true">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path d="M5 19V5h8.5c3.4 0 5.5 1.8 5.5 4.7 0 2.2-1.3 3.7-3.4 4.3L19.5 19h-4.7l-3.7-3.3H9V19H5Zm4-6.3h3.8c1.2 0 1.9-.5 1.9-1.5s-.7-1.5-1.9-1.5H9v3Z" fill="currentColor"/>
        <rect x="17" y="4" width="3" height="3" fill="#EFCFA7"/>
      </svg>
    </span>
    <span class="brand-copy">
      <span class="brand-word">RELAY</span>
      <span class="brand-subtitle">IT Service Desk</span>
    </span>
  </button>`;

export const renderAppHeader = ({ page, alertCount, mobileNavOpen, notificationsOpen, notificationsHtml }) => {
  const navItems = [
    { id: "overview", label: "Overview" },
    { id: "queue", label: "Tickets" },
    { id: "sla", label: "SLA Monitor" },
    { id: "reports", label: "Reports" },
  ];

  return `
    <header class="app-header">
      <div class="header-inner">
        <div class="header-left">
          ${renderBrandLogo()}
        </div>

        <nav class="primary-nav" aria-label="Main navigation">
          ${navItems.map((item) => `
            <button
              class="nav-link ${page === item.id || (item.id === "overview" && page === "activity") ? "is-active" : ""}"
              data-action="navigate"
              data-view="${item.id}"
              ${page === item.id ? 'aria-current="page"' : ""}
            >${item.label}</button>
          `).join("")}
        </nav>

        <div class="header-right">
          <div class="notification-wrap">
            <button
              class="header-icon-btn"
              data-action="toggle-notifications"
              aria-label="Notifications (${alertCount} active alerts)"
              aria-expanded="${notificationsOpen ? "true" : "false"}"
            >
              ${icon("bell", 18)}
              ${alertCount > 0 ? `<span class="notif-dot" aria-hidden="true"></span>` : ""}
            </button>
            ${notificationsOpen ? `
              <div class="notification-popover" role="region" aria-label="Service alerts">
                <div class="popover-header">
                  <strong>SLA &amp; Desk Alerts</strong>
                  <span>${alertCount} active</span>
                </div>
                <div class="popover-body">${notificationsHtml}</div>
                <div class="popover-footer">
                  <button class="text-link" data-action="navigate" data-view="sla">Open SLA Monitor ${icon("arrow", 12)}</button>
                </div>
              </div>
            ` : ""}
          </div>

          <div class="header-profile" title="Sachin — Service Desk Lead">
            <span class="profile-avatar">SC</span>
            <span class="profile-meta">
              <strong>Sachin</strong>
              <small>Service Lead</small>
            </span>
          </div>

          <button class="button button-primary header-cta" data-action="new-ticket">
            ${icon("plus", 15)}
            <span>New Ticket</span>
          </button>

          <button
            class="mobile-menu-btn"
            data-action="toggle-mobile-nav"
            aria-label="${mobileNavOpen ? "Close menu" : "Open menu"}"
            aria-expanded="${mobileNavOpen ? "true" : "false"}"
          >
            ${icon(mobileNavOpen ? "close" : "menu", 20)}
          </button>
        </div>
      </div>

      ${mobileNavOpen ? `
        <div class="mobile-nav-drawer" role="navigation" aria-label="Mobile navigation">
          ${navItems.map((item) => `
            <button
              class="mobile-nav-link ${page === item.id ? "is-active" : ""}"
              data-action="navigate"
              data-view="${item.id}"
            >${item.label}</button>
          `).join("")}
          <button class="mobile-nav-link ${page === "activity" ? "is-active" : ""}" data-action="navigate" data-view="activity">Activity Log</button>
        </div>
      ` : ""}
    </header>`;
};

export const renderPageHeader = ({ eyebrow, title, subtitle, actionsHtml = "", metaHtml = "" }) => `
  <section class="page-header">
    <div class="page-header-copy">
      <div class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span><span>${escapeHTML(eyebrow)}</span></div>
      <h1>${escapeHTML(title)}</h1>
      ${subtitle ? `<p class="page-subtitle">${escapeHTML(subtitle)}</p>` : ""}
    </div>
    <div class="page-header-side">
      ${metaHtml}
      ${actionsHtml ? `<div class="page-header-actions">${actionsHtml}</div>` : ""}
    </div>
  </section>`;

export const renderStatusBadge = (status) =>
  `<span class="status-pill status-${statusClass(status)}">${escapeHTML(status)}</span>`;

export const renderPriorityBadge = (priority) =>
  `<span class="priority-pill priority-${priorityClass(priority)}"><i aria-hidden="true"></i>${escapeHTML(priority)}</span>`;

export const renderMetricItem = ({ label, value, note, iconName, tone = "" }) => `
  <article class="metric-item ${tone}">
    <div class="metric-icon-box" aria-hidden="true">${icon(iconName, 17)}</div>
    <div class="metric-content">
      <div class="metric-value">${escapeHTML(String(value))}</div>
      <div class="metric-label">${escapeHTML(label)}</div>
      ${note ? `<div class="metric-note">${escapeHTML(note)}</div>` : ""}
    </div>
  </article>`;

export const renderEmptyState = ({ iconName = "search", title, subtitle, actionHtml = "" }) => `
  <div class="empty-state">
    <span class="empty-state-icon" aria-hidden="true">${icon(iconName, 20)}</span>
    <strong>${escapeHTML(title)}</strong>
    ${subtitle ? `<small>${escapeHTML(subtitle)}</small>` : ""}
    ${actionHtml ? `<div class="empty-state-action">${actionHtml}</div>` : ""}
  </div>`;
