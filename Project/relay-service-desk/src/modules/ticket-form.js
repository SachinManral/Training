import { CATEGORIES, ENGINEERS, PRIORITIES } from "../utils/constants.js";
import { icon } from "../utils/dom.js";

export const renderTicketForm = () => `
  <div class="modal-backdrop" data-action="close-modal">
    <section class="create-modal" role="dialog" aria-modal="true" aria-labelledby="create-title" data-stop-close>
      <div class="modal-top">
        <div>
          <span class="eyebrow-text">NEW SERVICE REQUEST</span>
          <h2 id="create-title">Create a ticket</h2>
          <p>Capture the issue details. Relay calculates the SLA target automatically.</p>
        </div>
        <button class="icon-button" data-action="close-modal" aria-label="Close form">${icon("close", 18)}</button>
      </div>

      <form data-form="create-ticket" novalidate>
        <div class="form-grid">
          <label class="full-field">
            <span>Issue title <span class="required">*</span></span>
            <input name="title" maxlength="90" placeholder="e.g. VPN connection fails after sign-in" required />
            <small class="field-error" data-error="title"></small>
          </label>

          <label class="full-field">
            <span>Description <span class="required">*</span></span>
            <textarea name="description" rows="3" placeholder="What is happening, who is affected, and when did it begin?" required></textarea>
            <small class="field-error" data-error="description"></small>
          </label>

          <label>
            <span>Requester <span class="required">*</span></span>
            <input name="requester" placeholder="Employee or team name" required />
            <small class="field-error" data-error="requester"></small>
          </label>

          <label>
            <span>Category</span>
            <select name="category">
              ${CATEGORIES.map((value) => `<option>${value}</option>`).join("")}
            </select>
            <small class="field-error" data-error="category"></small>
          </label>

          <label>
            <span>Priority</span>
            <select name="priority">
              ${PRIORITIES.map((value, index) => `<option ${index === 2 ? "selected" : ""}>${value}</option>`).join("")}
            </select>
            <small class="field-error" data-error="priority"></small>
          </label>

          <label>
            <span>Assigned engineer</span>
            <select name="assignee">
              <option value="">Unassigned</option>
              ${ENGINEERS.map((engineer) => `<option value="${engineer.name}">${engineer.name}</option>`).join("")}
            </select>
            <small class="field-error" data-error="assignee"></small>
          </label>
        </div>

        <div class="sla-hint">
          ${icon("clock", 16)}
          <span>SLA target by priority: <strong>Critical 2h · High 8h · Medium 24h · Low 48h</strong></span>
        </div>

        <div class="modal-actions">
          <button type="button" class="button button-secondary" data-action="close-modal">Cancel</button>
          <button type="submit" class="button button-primary">Create ticket ${icon("arrow", 15)}</button>
        </div>
      </form>
    </section>
  </div>`;
