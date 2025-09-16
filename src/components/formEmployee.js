import { LitElement, html, css } from "lit";
import { Router } from "@vaadin/router";
import store from "../redux/store.js";
import { addEmployee, editEmployee } from "../redux/employees.slice.js";

import { Department, Position } from "../redux/constants.js";
import { msg, updateWhenLocaleChanges } from "@lit/localize";
import { getLocale } from "../i18n/setup-localize.js";

class FormEmployee extends LitElement {
  static properties = {
    mode: { type: String },
    model: { type: Object },
  };

  static styles = css`
    :host {
      display: block;
    }

    .page {
      max-width: 1200px;
      margin: 0 auto;
      padding: 12px;
    }
    .pageTitle {
      margin: 16px 0 8px;
      font-size: 28px;
      font-weight: 800;
      color: #f36f21;
    }

    .card {
      background: #fff;
      border-radius: 16px;
      box-shadow: 0 6px 26px rgba(0, 0, 0, 0.06);
      border: 1px solid #eceff3;
      padding: 28px;
      max-width: 1120px;
    }
    .hint {
      margin: 6px 0 22px;
      color: #5f6b76;
    }

    form {
      display: grid;
      grid-template-columns: repeat(3, minmax(220px, 1fr));
      gap: 22px 26px;
    }
    @media (max-width: 1100px) {
      form {
        grid-template-columns: repeat(2, minmax(220px, 1fr));
      }
    }
    @media (max-width: 720px) {
      form {
        grid-template-columns: 1fr;
      }
    }

    label {
      display: flex;
      flex-direction: column;
      gap: 8px;
      font-size: 14px;
      color: #6a7380;
    }

    input,
    select {
      height: 46px;
      border: 1.5px solid #d7dde6;
      border-radius: 10px;
      font-size: 15px;
      background: #fff;
      outline: none;
      transition: box-shadow 0.15s, border-color 0.15s;
    }
    input:focus,
    select:focus {
      border-color: #b8bfe0;
      box-shadow: 0 0 0 3px rgba(75, 72, 201, 0.1);
    }

    .date-wrap {
      position: relative;
    }
    .date-wrap input {
      padding-right: 40px;
    }
    .date-wrap input::-webkit-calendar-picker-indicator {
      opacity: 0;
    }
    .date-wrap svg {
      position: absolute;
      right: 12px;
      top: 50%;
      transform: translateY(-50%);
      width: 18px;
      height: 18px;
      fill: #f36f21;
      pointer-events: none;
    }

    .row {
      grid-column: 1 / -1;
      display: flex;
      gap: 18px;
      justify-content: center;
      margin-top: 10px;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 220px;
      height: 36px;
      padding: 0 18px;
      border-radius: 8px;
      font-weight: 800;
      cursor: pointer;
      border: 1px solid transparent;
    }
    .btn-save {
      background: #f36f21;
      color: #fff;
    }
    .btn-save:hover {
      filter: brightness(0.95);
    }
    .btn-cancel {
      background: transparent;
      color: #4b48c9;
      border-color: #4b48c9;
    }
    .btn-cancel:hover {
      background: rgba(75, 72, 201, 0.06);
    }

    select:invalid {
      color: #9aa3ad;
    }
    option[disabled][value=""] {
      color: #9aa3ad;
    }
  `;

  constructor() {
    super();
    updateWhenLocaleChanges(this);
    this.mode = "create";
    this.model = this.empty();
  }

  onBeforeEnter(location) {
    const id = location?.params?.id;
    if (id) {
      const emp = store.getState().employees.employees.find((e) => e.id === id);
      if (emp) {
        this.mode = "edit";
        this.model = { ...emp };
        return;
      }
    }
    this.mode = "create";
    this.model = this.empty();
  }

  empty() {
    return {
      name: "",
      lastname: "",
      dateOfemployment: "",
      dateOfbirth: "",
      phoneNumber: "",
      email: "",
      department: Department[0],
      position: "",
    };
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
  bind = (field) => (e) => {
    this.model = { ...this.model, [field]: e.target.value };
  };

  calendarIcon() {
    return html`<svg viewBox="0 0 24 24">
      <path
        d="M7 2h2v2h6V2h2v2h3a1 1 0 011 1v15a1 1 0 01-1 1H4a1 1 0 01-1-1V5a1 1 0 011-1h3V2zm13 8H4v9h16v-9zM6 7h12V6H6v1z"
      />
    </svg>`;
  }

  save = (e) => {
    e.preventDefault();
    const form = this.renderRoot.querySelector("form");
    if (!form.reportValidity()) return;

    const dlg = this.renderRoot.querySelector("#confirm");
    const isEdit = this.mode === "edit";
    const m = this.model;

    dlg
      .show({
        title: msg("Are you sure?"),
        message: isEdit
          ? msg(
              html`Changes to <strong>${m.name} ${m.lastname}</strong> will be
                saved.`
            )
          : msg(
              html`A new employee <strong>${m.name} ${m.lastname}</strong> will
                be created.`
            ),
        confirmText: isEdit ? msg("Save") : msg("Create"),
        cancelText: msg("Cancel"),
        danger: false,
      })
      .then((ok) => {
        if (!ok) return;

        if (isEdit) {
          const { id, ...rest } = this.model;
          store.dispatch(editEmployee({ id, updatedData: rest }));
        } else {
          const { id, ...rest } = this.model;
          store.dispatch(addEmployee(rest));
        }
        Router.go("/employees");
      });
  };

  cancel = () => Router.go("/employees");

  render() {
    const m = this.model;
    const langAttr = getLocale() === "tr" ? "tr-TR" : "en-GB";

    return html`
      <div class="page">
        <h1 class="pageTitle">
          ${this.mode === "edit" ? msg("Edit Employee") : msg("Add Employee")}
        </h1>

        <div class="card">
          ${this.mode === "edit"
            ? html`<div class="hint">
                ${msg(
                  html`You are editing <strong>${m.name} ${m.lastname}</strong>`
                )}
              </div>`
            : null}

          <form @submit=${this.save}>
            <label>
              ${msg("First Name")}
              <input
                .value=${m.name}
                @input=${this.bind("name")}
                required
                aria-label=${msg("First Name")}
              />
            </label>

            <label>
              ${msg("Last Name")}
              <input
                .value=${m.lastname}
                @input=${this.bind("lastname")}
                required
                aria-label=${msg("Last Name")}
              />
            </label>

            <label class="date-wrap">
              ${msg("Date of Employment")}
              <input
                lang=${langAttr}
                type="date"
                .value=${m.dateOfemployment}
                @input=${this.bind("dateOfemployment")}
                required
                aria-label=${msg("Date of Employment")}
              />
              ${this.calendarIcon()}
            </label>

            <label class="date-wrap">
              ${msg("Date of Birth")}
              <input
                lang=${langAttr}
                type="date"
                .value=${m.dateOfbirth}
                @input=${this.bind("dateOfbirth")}
                required
                aria-label=${msg("Date of Birth")}
              />
              ${this.calendarIcon()}
            </label>

            <label>
              ${msg("Phone")}
              <input
                .value=${m.phoneNumber}
                @input=${this.bind("phoneNumber")}
                pattern="^5(0[5-7]|[3-5]d) d{3} d{4}$"
                title=${msg("Use digits, spaces, +, -, ( )")}
                required
                inputmode="tel"
                autocomplete="tel"
              />
            </label>

            <label>
              ${msg("Email")}
              <input
                type="email"
                .value=${m.email}
                @input=${this.bind("email")}
                required
                aria-label=${msg("Email")}
              />
            </label>

            <label>
              ${msg("Department")}
              <select
                .value=${m.department}
                @change=${this.bind("department")}
                required
                aria-label=${msg("Department")}
              >
                ${Department.map(
                  (d) => html`<option value=${d}>${this.deptLabel(d)}</option>`
                )}
              </select>
            </label>

            <label>
              ${msg("Position")}
              <select
                .value=${m.position || ""}
                @change=${this.bind("position")}
                required
                aria-label=${msg("Position")}
              >
                <option value="" disabled>${msg("Please Select")}</option>
                ${Position.map(
                  (p) => html`<option value=${p}>${this.posLabel(p)}</option>`
                )}
              </select>
            </label>

            <div class="row">
              <button type="submit" class="btn btn-save">${msg("Save")}</button>
              <button
                type="button"
                class="btn btn-cancel"
                @click=${this.cancel}
              >
                ${msg("Cancel")}
              </button>
            </div>
          </form>
        </div>
      </div>
      <confirm-dialog id="confirm"></confirm-dialog>
    `;
  }
}

customElements.define("form-employee", FormEmployee);
