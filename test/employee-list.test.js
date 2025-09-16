import { fixture, html, expect } from '@open-wc/testing';
import sinon from 'sinon';
import '../src/employee-list.js';
import { Router } from '@vaadin/router';

describe('<employee-list>', () => {
  afterEach(() => sinon.restore());

  it('creates a Router, sets expected routes, and shows <nav-bar>', async () => {
    const setRoutesSpy = sinon.spy(Router.prototype, 'setRoutes');

    const el = await fixture(html`<employee-list></employee-list>`);
    await el.updateComplete;

    expect(el.router).to.exist;
    expect(el.router).to.be.instanceOf(Router);

    const outlet = el.shadowRoot.getElementById('outlet');
    expect(outlet).to.exist;
    expect(outlet.getAttribute('role')).to.equal('main');
    expect(outlet.querySelector('nav-bar')).to.exist;

    expect(setRoutesSpy.calledOnce).to.be.true;
    const [routes] = setRoutesSpy.firstCall.args;
    expect(routes).to.be.an('array').with.lengthOf(4);

    expect(routes[0]).to.include({ path: '/', redirect: '/employees' });

    expect(routes[1]).to.include({ path: '/employees', component: 'employee-records' });
    expect(routes[1].action).to.be.a('function');
    await Promise.resolve(routes[1].action()).catch(() => {});

    expect(routes[2]).to.include({ path: '/employees/new', component: 'form-employee' });
    expect(routes[2].action).to.be.a('function');
    await Promise.resolve(routes[2].action()).catch(() => {});

    expect(routes[3]).to.include({ path: '/employees/:id/edit', component: 'form-employee' });
    expect(routes[3].action).to.be.a('function');
    await Promise.resolve(routes[3].action()).catch(() => {});
  });

  it('does not recreate the Router on subsequent renders (firstUpdated runs once)', async () => {
    const el = await fixture(html`<employee-list></employee-list>`);
    await el.updateComplete;

    const first = el.router;
    el.requestUpdate();
    await el.updateComplete;

    expect(el.router).to.equal(first);
  });
});
