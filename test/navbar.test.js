import { fixture, html, expect } from '@open-wc/testing';
import '../src/components/navbar.js';
import { Router } from '@vaadin/router';

describe('<nav-bar>', () => {
  let originalGo;

  before(() => {
    originalGo = Router.go;
  });

  afterEach(() => {
    Router.go = originalGo;
    document.documentElement.lang = 'en';
  });

  it('renders logo and title', async () => {
    const el = await fixture(html`<nav-bar></nav-bar>`);
    const img = el.shadowRoot.querySelector('img.logo');
    const title = el.shadowRoot.querySelector('.logo-text');
    expect(img).to.exist;
    expect(String(img.getAttribute('src'))).to.match(/ing-logo\.png$/);
    expect(title).to.exist;
    expect(title.textContent.trim()).to.equal('ING');
  });

  it('navigates to /employees when "Employee List" is clicked', async () => {
    const el = await fixture(html`<nav-bar></nav-bar>`);
    let called = null;
    Router.go = (path) => { called = path; };

    const [employeeListBtn] = el.shadowRoot.querySelectorAll('button.btn');
    employeeListBtn.click();

    expect(called).to.equal('/employees');
  });

  it('navigates to /employees/new when "+ Add New" is clicked', async () => {
    const el = await fixture(html`<nav-bar></nav-bar>`);
    let called = null;
    Router.go = (path) => { called = path; };

    const [, addBtn] = el.shadowRoot.querySelectorAll('button.btn');
    addBtn.click();

    expect(called).to.equal('/employees/new');
  });

  it('changes page language via the select', async () => {
    const el = await fixture(html`<nav-bar></nav-bar>`);
    const sel = el.shadowRoot.querySelector('select');

    sel.value = 'tr';
    sel.dispatchEvent(new Event('change', { bubbles: true, composed: true }));

    expect(document.documentElement.lang).to.equal('tr');
  });

});
