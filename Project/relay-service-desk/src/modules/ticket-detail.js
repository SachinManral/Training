import { CATEGORIES, ENGINEERS, STATUSES, PRIORITIES, SLA_HOURS } from "../utils/constants.js";
import { escapeHTML, formatDateTime, formatRelative, initials } from "../utils/formatters.js";
import { getSlaLabel, getSlaRemaining, getSlaState } from "../utils/sla.js";
import { icon } from "../utils/dom.js";
import { renderPriorityBadge, renderStatusBadge } from "../components/ui.js";

export const renderTicketDetail = (ticket, activity, now = Date.now()) => {
  if (!ticket) return "";
  const slaState = getSlaState(ticket, now);
  const remaining = getSlaRemaining(ticket, now);
  const timeLabel = remaining >= 0
    ? `${Math.floor(remaining / 3_600_000)}h ${Math.floor((remaining % 3_600_000) / 60_000)}m remaining`
    : `${Math.floor(Math.abs(remaining) / 3_600_000)}h ${Math.floor((Math.abs(remaining) % 3_600_000) / 60_000)}m overdue`;
  const history = activity.filter((entry) => entry.ticketId === ticket.id).slice(0, 8);
  const comments = ticket.comments || [];

  return `
    <div class="drawer-backdrop" data-action="close-detail">
      <aside class="detail-drawer" role="dialog" aria-modal="true" aria-labelledby="detail-title" data-stop-close>
        <div class="drawer-top">
          <span class="eyebrow-text">TICKET RECORD</span>
          <button class="icon-button" data-action="close-detail" aria-label="Close ticket details">${icon("close", 18)}</button>
        </div>

        <div class="detail-identity">
          <span class="ticket-id">${ticket.id}</span>
          ${renderStatusBadge(ticket.status)}
          ${renderPriorityBadge(ticket.priority)}
        </div>

        <h2 id="detail-title">${escapeHTML(ticket.title)}</h2>

        <div class="detail-requester">
          <span class="avatar-chip">${escapeHTML(initials(ticket.requester))}</span>
          <div>
            <strong>${escapeHTML(ticket.requester)}</strong>
            <small>Requester · opened ${formatRelative(ticket.createdAt, now)}</small>
          </div>
        </div>

        <div class="detail-sla sla-panel sla-${slaState.startsWith("breached") ? "breached" : slaState}">
          <div>
            <span class="eyebrow-text">SLA DEADLINE</span>
            <strong>${getSlaLabel(ticket, now)}</strong>
            <small>${ticket.status === "Resolved"
              ? (ticket.wasBreached ? `Breach recorded ${formatDateTime(ticket.slaBreachedAt)}` : `Resolved ${formatDateTime(ticket.resolvedAt)}`)
              : `${timeLabel} · Due ${formatDateTime(ticket.dueAt)}`}</small>
          </div>
          <span class="sla-clock" aria-hidden="true">${icon("clock", 20)}</span>
        </div>

        <form data-form="update-ticket" data-ticket-id="${ticket.id}" class="detail-form">
          <div class="detail-section-heading">
            <h3>Ticket details</h3>
            <span>Editable</span>
          </div>

          <div class="form-grid">
            <label class="full-field">
              <span>Issue title</span>
              <input name="title" maxlength="90" value="${escapeHTML(ticket.title)}" required />
            </label>
            <label class="full-field">
              <span>Description</span>
              <textarea name="description" rows="3" required>${escapeHTML(ticket.description)}</textarea>
            </label>
            <label>
              <span>Category</span>
              <select name="category">
                ${CATEGORIES.map((value) => `<option ${ticket.category === value ? "selected" : ""}>${value}</option>`).join("")}
              </select>
            </label>
            <label>
              <span>Priority</span>
              <select name="priority">
                ${PRIORITIES.map((value) => `<option ${ticket.priority === value ? "selected" : ""}>${value}</option>`).join("")}
              </select>
            </label>
            <label>
              <span>Current status</span>
              <select name="status">
                ${STATUSES.map((value) => `<option ${ticket.status === value ? "selected" : ""}>${value}</option>`).join("")}
              </select>
            </label>
            <label>
              <span>Assigned engineer</span>
              <select name="assignee">
                <option value="">Unassigned</option>
                ${ENGINEERS.map((engineer) => `<option value="${engineer.name}" ${ticket.assignee === engineer.name ? "selected" : ""}>${engineer.name}</option>`).join("")}
              </select>
            </label>
          </div>

          <button class="button button-primary button-full" type="submit">Save changes ${icon("arrow", 15)}</button>
        </form>

        <div class="detail-meta">
          <div><span>Created</span><strong>${formatDateTime(ticket.createdAt)}</strong></div>
          <div><span>Last updated</span><strong>${formatDateTime(ticket.updatedAt)}</strong></div>
          <div><span>SLA target</span><strong>${ticket.priority} · ${SLA_HOURS[ticket.priority]}h</strong></div>
        </div>

        <div class="detail-section">
          <div class="detail-section-heading">
            <h3>Activity history</h3>
            <span>${history.length} events</span>
          </div>
          <div class="detail-timeline">
            ${history.map((entry) => `
              <div class="timeline-item">
                <span class="timeline-dot dot-${escapeHTML(entry.type)}" aria-hidden="true"></span>
                <div>
                  <p>${escapeHTML(entry.message)}</p>
                  <small>${escapeHTML(entry.actor)} · ${formatRelative(entry.createdAt, now)}</small>
                </div>
              </div>
            `).join("") || `<p class="muted-empty">No activity recorded for this ticket.</p>`}
          </div>
        </div>

        <div class="detail-section">
          <div class="detail-section-heading">
            <h3>Internal notes</h3>
            <span>${comments.length} notes</span>
          </div>
          <div class="detail-notes-list">
            ${comments.map((comment) => `
              <div class="note-card">
                <p>${escapeHTML(comment.message)}</p>
                <small>${escapeHTML(comment.actor)} · ${formatRelative(comment.createdAt, now)}</small>
              </div>
            `).join("") || `<p class="muted-empty">No internal notes yet.</p>`}
          </div>

          <form data-form="comment" data-ticket-id="${ticket.id}" class="comment-form">
            <label for="internal-note">Add an internal note</label>
            <textarea id="internal-note" name="message" rows="2" placeholder="Share an update with the service team…" required minlength="2"></textarea>
            <button class="button button-secondary" type="submit">${icon("message", 14)}<span>Post note</span></button>
          </form>
        </div>
      </aside>
    </div>`;
};
