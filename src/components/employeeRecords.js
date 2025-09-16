import { LitElement, html, css } from "lit";
import { connect } from "pwa-helpers/connect-mixin.js";
import store from "../redux/store.js";
import { Router } from "@vaadin/router";
import { msg, updateWhenLocaleChanges } from "@lit/localize";
import { setSearch, setPage, setPageSize  } from "../redux/employees.slice.js";

import "../i18n/setup-localize.js";
import "./dialog.js";
class EmployeeRecords extends connect(store)(LitElement) {
  static properties = {
    employees: { type: Array },
    view: { type: String },
    search: { type: String },
    page: { type: Number },
    pageSize: { type: Number },
	all: { type: Array },
  };

  constructor() {
    super();
    updateWhenLocaleChanges(this);
    this.employees = store.getState()?.employees?.employees ?? [];
    this.selected = new Set();
    this.view = "list";
    this.search = "";
    this.page = 1;
    this.pageSize = 5;
	this.all = [];
  }

  stateChanged(state) {
  const list = state?.employees?.employees ?? [];
  this.all = list;
  this.employees = [...list];

  const s = state?.employees ?? {};
  this.search = s.search ?? "";
  this.page = s.page ?? 1;
  this.pageSize = s.pageSize ?? 5;

  const ids = new Set(list.map(e => e.id));
  this.selected.forEach(id => { if (!ids.has(id)) this.selected.delete(id); });
}

  filter(list, term) {
    const t = (term || "").trim().toLowerCase();
    if (!t) return list;
    return list.filter((e) => {
      const hay = [
        e.name,
        e.lastname,
        e.email,
        e.department,
        e.position,
        e.phoneNumber,
        e.dateOfemployment,
        e.dateOfbirth,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(t);
    });
  }
  paginate(list, page, size) {
    const total = list.length;
    const totalPages = Math.max(1, Math.ceil(total / size));
    const p = Math.min(Math.max(page, 1), totalPages);
    const start = (p - 1) * size;
    return {
      rows: list.slice(start, start + size),
      page: p,
      total,
      totalPages,
    };
  }
  pager(totalPages, page) {
    const pagesToShow = 5;
    const start = Math.max(
      1,
      Math.min(page - Math.floor(pagesToShow / 2), totalPages - pagesToShow + 1)
    );
    const end = Math.min(totalPages, start + pagesToShow - 1);
    const go = (p) => store.dispatch(setPage(p));

    return html`
      <div
        style="display:flex;gap:8px;align-items:center;justify-content:flex-end;padding:12px 0;"
      >
        <button ?disabled=${page === 1} @click=${() => go(1)}>⏮︎</button>
        <button ?disabled=${page === 1} @click=${() => go(page - 1)}>‹</button>
        ${Array.from({ length: end - start + 1 }, (_, i) => start + i).map(
          (p) => html`
            <button class=${p === page ? "active" : ""} @click=${() => go(p)}>
              ${p}
            </button>
          `
        )}
        <button ?disabled=${page === totalPages} @click=${() => go(page + 1)}>
          ›
        </button>
        <button ?disabled=${page === totalPages} @click=${() => go(totalPages)}>
          ⏭︎
        </button>
      </div>
    `;
  }
  editEmployee(id) {
    Router.go(`/employees/${id}/edit`);
  }
  deleteEmployee(empOrId) {
    const emp =
      typeof empOrId === "object"
        ? empOrId
        : this.employees.find((x) => x.id === empOrId);

    if (!emp) return;

    const dlg = this.renderRoot.querySelector("#confirm");

    dlg
      .show({
        title: msg("Are you sure?"),
        message: msg(
          html`Selected Employee record of
            <strong>${emp.name} ${emp.lastname}</strong> will be deleted`
        ),
        confirmText: msg("Proceed"),
        cancelText: msg("Cancel"),
        danger: true,
      })
      .then((confirmed) => {
        if (confirmed) {
          store.dispatch({
            type: "employees/deleteEmployee",
            payload: { id: emp.id },
          });
        }
      });
  }

  deptLabel(d) {
    switch (d) {
      case "Analytics":
        return msg("Analytics");
      case "Tech":
        return msg("Tech");
      default:
        return d;
    }
  }
  posLabel(p) {
    switch (p) {
      case "Junior":
        return msg("Junior");
      case "Medior":
        return msg("Medior");
      case "Senior":
        return msg("Senior");
      default:
        return p;
    }
  }
  static styles = css`
    :host {
      display: block;
      color: #1a2b42;
    }
    .card {
      background: #fff;
      border-radius: 12px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
      padding: 12px 0;
      overflow: hidden;
    }
    .toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 24px 8px 24px;
    }
    .title {
      font-size: 24px;
      font-weight: 700;
      margin: 0;
      color: #f36f21;
    }
    .view-icons {
      display: flex;
      gap: 12px;
      opacity: 0.8;
    }
    .view-icons svg {
      width: 22px;
      height: 22px;
      cursor: pointer;
    }

    table {
      width: 100%;
      border-collapse: collapse;
    }
    thead th {
      font-weight: 600;
      color: #f36f21;
      text-align: left;
      padding: 14px 24px;
      background: #fafafa;
      position: sticky;
      top: 0;
      z-index: 1;
    }
    tbody td {
      padding: 22px 24px;
      border-bottom: 1px solid #eee;
      vertical-align: middle;
    }
    tbody tr:hover {
      background: #fcfcfc;
    }
    .selection,
    .action {
      width: 48px;
    }
    .name {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .check {
      width: 18px;
      height: 18px;
    }
    .muted {
      color: #94a3b8;
    }

    .actions {
      display: flex;
      gap: 14px;
      justify-content: flex-end;
    }
    .icon-btn {
      background: none;
      border: none;
      padding: 0;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
    }

    .icon-btn svg {
      width: 18px;
      height: 18px;
      fill: #f36f21;
    }
    .icon-btn:hover svg {
      filter: brightness(0.9);
    }
    .empty {
      text-align: center;
      color: #6b7280;
      padding: 36px;
    }
    @media (max-width: 1024px) {
      .col-phone {
        display: none;
      }
    }
    @media (max-width: 900px) {
      .col-email {
        display: none;
      }
    }
    @media (max-width: 780px) {
      .col-dept {
        display: none;
      }
    }
    @media (max-width: 680px) {
      .col-pos {
        display: none;
      }
    }
    @media (max-width: 560px) {
      .table-wrap {
        overflow: visible;
      }
      table,
      thead,
      tbody,
      th,
      td,
      tr {
        display: block;
        min-width: 0;
      }
      thead {
        display: none;
      }
      tbody tr {
        border: 1px solid #eee;
        border-radius: 12px;
        margin: 12px 8px;
        padding: 8px 12px;
        background: #fff;
      }
      td {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 6px;
        border: none;
      }
      td::before {
        content: attr(data-label);
        font-weight: 600;
        color: #6b7280;
      }
      .selection,
      .action {
        order: -1;
        padding: 6px 0;
      }
      .selection::before,
      .action::before {
        content: "";
      }

      .col-phone,
      .col-email,
      .col-dept,
      .col-pos {
        display: flex !important;
      }
    }
    .cards {
      display: grid;
      grid-template-columns: repeat(2, minmax(320px, 1fr));
      gap: 28px;
    }
    @media (max-width: 980px) {
      .cards {
        grid-template-columns: 1fr;
      }
    }

    .card2 {
      background: #fff;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
      padding: 22px 24px;
      border: 1px solid #e9ecef;
    }
    .rows {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 18px 28px;
    }
    @media (max-width: 560px) {
      .rows {
        grid-template-columns: 1fr;
      }
    }

    .label {
      display: block;
      font-size: 14px;
      color: #9aa3ad;
      margin-bottom: 6px;
    }
    .value {
      font-size: 18px;
      font-weight: 600;
      color: #0f172a;
    }

    .card-actions {
      display: flex;
      gap: 12px;
      margin-top: 18px;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      border: none;
      border-radius: 8px;
      padding: 10px 14px;
      color: #fff;
      font-weight: 600;
      cursor: pointer;
    }
    .btn svg {
      width: 16px;
      height: 16px;
      fill: #fff;
    }
    .btn-edit {
      background: #4b48c9;
    }
    .btn-edit:hover {
      filter: brightness(0.95);
    }
    .btn-del {
      background: #f36f21;
    }
    .btn-del:hover {
      filter: brightness(0.95);
    }
  `;

  formatDate(dateStr) {
    if (!dateStr) return "";
    const [y, m, d] = dateStr.split("-");
    return `${d}/${m}/${y}`;
  }


  editIcon() {
    return html`<svg viewBox="0 0 24 24">
      <path
        d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zm14.71-9.04c.39-.39.39-1.02 0-1.41L16.2 4.29c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.69-1.66z"
      />
    </svg>`;
  }
  trashIcon() {
    return html`<svg viewBox="0 0 24 24">
      <path
        d="M6 7h12v2H6zm2 14c-1.1 0-2-.9-2-2V9h12v10c0 1.1-.9 2-2 2H8zm3-8h2v6h-2v-6zM9 13h2v6H9v-6zm3-12l-1 1H8v2h8V2h-3l-1-1z"
      />
    </svg>`;
  }
  gridIcon() {
    return html`<svg viewBox="0 0 24 24">
      <path d="M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z" />
    </svg>`;
  }
  listIcon() {
    return html`<svg viewBox="0 0 24 24">
      <path d="M3 5h18v2H3zM3 11h18v2H3zM3 17h18v2H3z" />
    </svg>`;
  }
  setView(mode) {
    this.view = mode;
  }
  renderTable(rows) {


    return html`
      <div class="card">
        <table>
          <thead>
            <tr>
              <th class="selection">
                <input
                  class="check"
                  type="checkbox"
                  @change=${this.toggleAll}
                />
              </th>
              <th>${msg("First Name")}</th>
              <th>${msg("Last Name")}</th>
              <th>${msg("Date of Employment")}</th>
              <th>${msg("Date of Birth")}</th>
              <th>${msg("Phone")}</th>
              <th>${msg("Email")}</th>
              <th>${msg("Department")}</th>
              <th>${msg("Position")}</th>
              <th class="action">${msg("Actions")}</th>
            </tr>
          </thead>
          <tbody>
            ${rows.length === 0
              ? html`
                  <tr>
                    <td class="empty" colspan="10">${msg("No employees")}</td>
                  </tr>
                `
              : rows.map(
                  (e) => html`
                    <tr>
                      <td class="selection">
                        <input
                          class="check"
                          type="checkbox"
                          .checked=${this.selected.has(e.id)}
                          @change=${(ev) => this.toggleRow(e.id, ev)}
                        />
                      </td>
                      <td class="name">${e.name}</td>
                      <td>${e.lastname}</td>
                      <td>${this.formatDate(e.dateOfemployment)}</td>
                      <td>${this.formatDate(e.dateOfbirth)}</td>
                      <td>${e.phoneNumber}</td>
                      <td>${e.email}</td>
                      <td>${this.deptLabel(e.department)}</td>
                      <td>${this.posLabel(e.position)}</td>
                      <td class="action">
                        <div class="actions">
                          <button
                            @click=${() => this.editEmployee(e.id)}
                            class="icon-btn"
                            title=${msg("Edit")}
                          >
                            ${this.editIcon()}
                          </button>
                          <button
                            @click=${() => this.deleteEmployee(e.id)}
                            class="icon-btn"
                            title=${msg("Delete")}
                          >
                            ${this.trashIcon()}
                          </button>
                        </div>
                      </td>
                    </tr>
                  `
                )}
          </tbody>
        </table>
      </div>
    `;
  }

  renderGrid(rows) {

    return html`
      <div class="cards">
        ${rows.length === 0
          ? html`<p>${msg("No employees")}</p>`
          : rows.map(
              (e) => html`
                <article class="card2">
                  <div class="rows">
                    <div>
                      <span class="label">${msg("First Name:")}</span
                      ><span class="value">${e.name}</span>
                    </div>
                    <div>
                      <span class="label">${msg("Last Name:")}</span
                      ><span class="value">${e.lastname}</span>
                    </div>
                    <div>
                      <span class="label">${msg("Date of Employment")}</span
                      ><span class="value"
                        >${this.formatDate(e.dateOfemployment)}</span
                      >
                    </div>
                    <div>
                      <span class="label">${msg("Date of Birth")}</span
                      ><span class="value"
                        >${this.formatDate(e.dateOfbirth)}</span
                      >
                    </div>
                    <div>
                      <span class="label">${msg("Phone")}</span
                      ><span class="value">${e.phoneNumber}</span>
                    </div>
                    <div>
                      <span class="label">${msg("Email")}</span
                      ><span class="value">${e.email}</span>
                    </div>
                    <div>
                      <span class="label">${msg("Department")}</span
                      ><span class="value"
                        >${this.deptLabel(e.department)}</span
                      >
                    </div>
                    <div>
                      <span class="label">${msg("Position")}</span
                      ><span class="value">${this.posLabel(e.position)}</span>
                    </div>
                  </div>
                  <div class="card-actions">
                    <button
                      @click=${() => this.editEmployee(e.id)}
                      class="btn btn-edit"
                      title=${msg("Edit")}
                    >
                      ${this.editIcon()}<span>${msg("Edit")}</span>
                    </button>
                    <button
                      @click=${() => this.deleteEmployee(e.id)}
                      class="btn btn-del"
                      title=${msg("Delete")}
                    >
                      ${this.trashIcon()}<span>${msg("Delete")}</span>
                    </button>
                  </div>
                </article>
              `
            )}
      </div>
    `;
  }

  render() {
    const filtered = this.filter(this.all, this.search);
    const { rows, page, totalPages } = this.paginate(filtered, this.page, this.pageSize);
    return html`
      <div class="wrap">
        <div class="toolbar">
          <h2 class="title">${msg("Employee List")}</h2>
          <input
            type="search"
            placeholder="Search…"
            .value=${this.search}
            @input=${(e) => store.dispatch(setSearch(e.target.value))}
            style="height:32px;padding:0 10px;border:1px solid #ddd;border-radius:6px;"
          />
          <label
            >Show
            <select
              .value=${String(this.pageSize)}
              @change=${(e) =>
                store.dispatch(setPageSize(Number(e.target.value)))}
            >
              <option>5</option>
              <option>10</option>
              <option>20</option>
            </select>
            per page
          </label>
          <div class="view-switch">
            <button
              class="icon-btn ${this.view === "list" ? "active" : ""}"
              @click=${() => this.setView("list")}
              aria-pressed="${this.view === "list"}"
              title=${msg("List view")}
            >
              ${this.listIcon()}
            </button>
            <button
              class="icon-btn ${this.view === "grid" ? "active" : ""}"
              @click=${() => this.setView("grid")}
              aria-pressed="${this.view === "grid"}"
              title=${msg("Grid view")}
            >
              ${this.gridIcon()}
            </button>
          </div>
        </div>
          ${this.view === "grid" ? this.renderGrid(rows) : this.renderTable(rows)}
      </div>
      <confirm-dialog id="confirm"> </confirm-dialog>
	  ${this.pager(totalPages, page)}
    `;
  }
}

customElements.define("employee-records", EmployeeRecords);
