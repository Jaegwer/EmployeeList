import { LitElement, html, css } from 'lit';
import { msg, updateWhenLocaleChanges } from '@lit/localize';

class ConfirmDialog extends LitElement {
  static properties = {
    open:        { type: Boolean, reflect: true },
    title:       { type: String },
    message:     { type: String },
    confirmText: { type: String },
    cancelText:  { type: String },
    danger:      { type: Boolean },
    action:      { attribute: false },
  };

  constructor() {
    super();
    updateWhenLocaleChanges(this);
    this.open = false;
    this.title = msg('Are you sure?');
    this.message = '';
    this.confirmText = msg('Proceed');
    this.cancelText = msg('Cancel');
    this.danger = false;
    this._resolver = null;
    this._payload = null;
  }

  static styles = css`
    :host { position: fixed; inset: 0; pointer-events: none; }
    :host([open]) { pointer-events: auto; }

    .backdrop {
      position: fixed; inset: 0;
      background: rgba(0,0,0,.35);
      opacity: 0; transition: opacity .15s ease;
    }
    :host([open]) .backdrop { opacity: 1; }

    .panel {
      position: fixed; left: 50%; top: 50%;
      transform: translate(-50%, -46%);
      width: min(640px, calc(100vw - 24px));
      background: #fff; border-radius: 16px;
      box-shadow: 0 10px 40px rgba(0,0,0,.18);
      border: 1px solid #eceff3;
      padding: 20px 20px 16px;
      opacity: 0; transition: opacity .15s ease, transform .15s ease;
    }
    :host([open]) .panel { opacity: 1; transform: translate(-50%, -50%); }

    .x {
      position:absolute; right: 14px; top: 12px;
      background: transparent; border: 0; font-size: 22px; cursor: pointer;
      line-height: 1; color:#6b7280;
    }

    h3 { margin: 0 28px 12px 0; font-size: 24px; font-weight: 800; color:#f36f21; }
    p.msg { margin: 0 0 16px; color:#374151; font-size: 16px; }

    .actions { display:flex; flex-direction: column; gap: 10px; }
    @media (min-width: 520px) { .actions { flex-direction: row; } }

    .btn {
      height: 44px; border-radius: 10px; font-weight: 800; cursor: pointer;
      border: 1px solid transparent; padding: 0 16px;
    }
    .primary { background:#4b48c9; color:#fff; }
    .primary:hover { filter: brightness(.96); }
    .danger.primary { background:#f36f21; }
    .ghost { background: #fff; color:#4b48c9; border-color:#4b48c9; }
    .ghost:hover { background: rgba(75,72,201,.06); }
  `;


  show(opts = {}) {
    const { title, message, confirmText, cancelText, danger, payload, action } = opts;
    if (title !== undefined) this.title = title;
    if (message !== undefined) this.message = message;
    if (confirmText !== undefined) this.confirmText = confirmText;
    if (cancelText !== undefined) this.cancelText = cancelText;
    if (danger !== undefined) this.danger = danger;
    if (action !== undefined) this.action = action;
    this._payload = payload ?? null;

    this.open = true;
    return new Promise((resolve) => { this._resolver = resolve; });
  }

  close(result = false) {
    this.open = false;
    this.dispatchEvent(new CustomEvent('close', { bubbles: true, composed: true }));
    if (this._resolver) { this._resolver(result); this._resolver = null; }
  }

  updated(changed) {
    if (changed.has('open') && this.open) {
      // autofocus confirm
      const btn = this.renderRoot.querySelector('[data-confirm]');
      btn && btn.focus();
    }
  }
  _onKey(e) { if (e.key === 'Escape') this._cancel(); }
  _backdrop(e){ if (e.target.classList.contains('backdrop')) this._cancel(); }

  async _confirm() {
    // 1) fire event with payload (works great with Redux)
    this.dispatchEvent(new CustomEvent('confirm', {
      detail: { payload: this._payload }, bubbles: true, composed: true
    }));
    // 2) call optional action function (if provided)
    if (typeof this.action === 'function') {
      try { await this.action(this._payload); } catch (_) { /* swallow */ }
    }
    this.close(true);
  }
  _cancel() {
    this.dispatchEvent(new CustomEvent('cancel', { bubbles: true, composed: true }));
    this.close(false);
  }

  render() {
    return html`
      <div class="backdrop" ?hidden=${!this.open} @click=${this._backdrop}></div>
      <div class="panel" ?hidden=${!this.open} role="dialog" aria-modal="true"
           aria-labelledby="dlgTitle" @keydown=${this._onKey}>
        <button class="x" @click=${this._cancel} aria-label=${msg('Close')}>×</button>
        <h3 id="dlgTitle">${this.title}</h3>
        <p class="msg">${this.message}</p>
        <div class="actions">
          <button class="btn primary ${this.danger ? 'danger' : ''}" data-confirm @click=${this._confirm}>
            ${this.confirmText}
          </button>
          <button class="btn ghost" @click=${this._cancel}>${this.cancelText}</button>
        </div>
      </div>
    `;
  }
}

customElements.define('confirm-dialog', ConfirmDialog);
