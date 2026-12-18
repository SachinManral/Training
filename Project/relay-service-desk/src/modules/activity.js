import { escapeHTML, formatDateTime, formatRelative } from "../utils/formatters.js";
import { icon } from "../utils/dom.js";
import { renderEmptyState } from "../components/ui.js";

export const renderActivityPage = (activity, tickets, now = Date.now()) => `
  <section class="panel activity-page">
    <div class="panel-heading">
      <div>
        <span class="eyebrow-text">AUDIT TRAIL</span>
        <h2>Activity history</h2>
        <p class="panel-subtitle">A chronological record of ticket changes, assignments and SLA events.</p>
      </div>
      <span class="muted-label">${activity.length} logged events</span>
    </div>

    <div class="activity-feed">
      ${activity.map((entry) => {
        const ticket = tickets.find((item) => item.id === entry.ticketId);
        return `
          <article class="feed-entry">
            <div class="feed-marker marker-${escapeHTML(entry.type)}" aria-hidden="true"></div>
            <div class="feed-content">
              <div class="feed-meta">
                <strong>${escapeHTML(entry.actor)}</strong>
                <time datetime="${entry.createdAt}">${formatDateTime(entry.createdAt)} · ${formatRelative(entry.createdAt, now)}</time>
              </div>
              <p>${escapeHTML(entry.message)}</p>
              <button class="text-link feed-ticket-link" data-action="open-ticket" data-ticket-id="${entry.ticketId}">
                ${entry.ticketId} ${icon("arrow", 12)}
              </button>
            </div>
            <span class="category-tag">${ticket ? escapeHTML(ticket.category) : "Record"}</span>
          </article>`;
      }).join("") || renderEmptyState({
        iconName: "activity",
        title: "No activity yet",
        subtitle: "Ticket events and SLA updates will appear here.",
      })}
    </div>
  </section>`;
