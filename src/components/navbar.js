import { LitElement, html, css } from "lit";
import { Router } from "@vaadin/router";
import { msg, updateWhenLocaleChanges } from "@lit/localize";
import "../i18n/setup-localize.js"; //
const logo = new URL("../../assets/ing-logo.png", import.meta.url).href;

class NavBar extends LitElement {
  constructor() {
    super();
    updateWhenLocaleChanges(this);
  }

  createEmployee() {
    Router.go("/employees/new");
  }
  goHome() {
    Router.go("/employees");
  }
  static styles = css`
    :host {
      display: block;
      background: #fff;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      border-bottom: 1px solid #eceff3;
    }

    nav {
      max-width: 1200px;
      margin: 0 auto;
      padding: 12px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .logo {
      height: 32px;
    }

    h1 {
      font-size: 20px;
      font-weight: 800;
      color: #f36f21;
      margin: 0;
    }
    .btn {
      background-color: transparent;
      color: #f36f21;
      border: none;
      padding: 8px 16px;
      font-size: 16px;
      border-radius: 4px;
      cursor: pointer;
      transition: background-color 0.3s ease;
    }
    .btn:hover {
      background-color: #d65a1a;
      color: #fff;
    }
    .logo-container {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .logo-text {
      color: #4b48c9;
      font-size: 16px;
      font-weight: 400;
      margin: 0;
    }
  `;

  render() {
    return html`
      <nav>
        <div class="logo-container">
          <img class="logo" src="${logo}" alt="ING Logo" />
          <h1 class="logo-text">ING</h1>
        </div>
        <h1>
          <div>
            <button class="btn" @click=${this.goHome}>
              ${msg("Employee List")}
            </button>
            <button class="btn" @click=${this.createEmployee}>
              ${msg("+ Add New")}
            </button>

            <select
              .value=${document.documentElement.lang.startsWith("tr")
                ? "tr"
                : "en"}
              @change=${(e) => (document.documentElement.lang = e.target.value)}
              aria-label=${msg("Language")}
            >
              <option value="en">🇬🇧</option>
              <option value="tr">🇹🇷</option>
            </select>
          </div>
        </h1>
      </nav>
    `;
  }
}

customElements.define("nav-bar", NavBar);
