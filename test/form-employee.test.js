import { fixture, html, expect, aTimeout } from '@open-wc/testing';
import sinon from 'sinon';
import '../src/components/formEmployee.js';
import store from '../src/redux/store.js';
import { Router } from '@vaadin/router';

describe('<form-employee> – create/edit flows & branches', () => {
  let goStub;

  beforeEach(() => {
    goStub = sinon.stub(Router, 'go');
  });

  afterEach(() => {
    sinon.restore();
  });

  it('create flow: confirm=true dispatches add and navigates', async () => {
    const el = await fixture(html`<form-employee></form-employee>`);
    await el.updateComplete;

    const dlg = el.shadowRoot.getElementById('confirm');
    sinon.stub(dlg, 'show').resolves(true);
    const dispatchStub = sinon.stub(store, 'dispatch');

    el.model = {
      name: 'A', lastname: 'B',
      dateOfemployment: '2024-01-01', dateOfbirth: '2000-01-01',
      phoneNumber: '1234567', email: 'a@b.com',
      department: 'Tech', position: 'Junior'
    };
    el.mode = 'create';

    const form = el.shadowRoot.querySelector('form');
    form.reportValidity = () => true;
    form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));

    await aTimeout(0);

    expect(dispatchStub.calledOnce, 'dispatch called once').to.be.true;
    expect(goStub.calledWith('/employees')).to.be.true;
  });

  it('edit flow: confirm=false does nothing', async () => {
    const el = await fixture(html`<form-employee></form-employee>`);
    await el.updateComplete;

    const dlg = el.shadowRoot.getElementById('confirm');
    sinon.stub(dlg, 'show').resolves(false);
    const dispatchStub = sinon.stub(store, 'dispatch');

    el.mode = 'edit';
    el.model = {
      id: 'x',
      name: 'A', lastname: 'B',
      dateOfemployment: '2024-01-01', dateOfbirth: '2000-01-01',
      phoneNumber: '1', email: 'a@b.com',
      department: 'Tech', position: 'Junior'
    };

    const form = el.shadowRoot.querySelector('form');
    form.reportValidity = () => true;
    form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));

    await aTimeout(0);

    expect(dispatchStub.called, 'dispatch not called').to.be.false;
    expect(goStub.called, 'router not called').to.be.false;
  });

  it('edit flow: confirm=true dispatches edit and navigates', async () => {
    const el = await fixture(html`<form-employee></form-employee>`);
    await el.updateComplete;

    const dlg = el.shadowRoot.getElementById('confirm');
    sinon.stub(dlg, 'show').resolves(true);
    const dispatchStub = sinon.stub(store, 'dispatch');

    el.mode = 'edit';
    el.model = {
      id: 'emp-1',
      name: 'Jane', lastname: 'Doe',
      dateOfemployment: '2022-01-02', dateOfbirth: '1995-10-10',
      phoneNumber: '5551234', email: 'jane@ex.com',
      department: 'Tech', position: 'Senior'
    };

    const form = el.shadowRoot.querySelector('form');
    form.reportValidity = () => true;
    form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));

    await aTimeout(0);

    expect(dispatchStub.calledOnce).to.be.true;
    expect(dispatchStub.firstCall.args[0].type).to.equal('employees/editEmployee');
    expect(goStub.calledWith('/employees')).to.be.true;
  });

  it('does NOT submit when form is invalid (reportValidity=false)', async () => {
    const el = await fixture(html`<form-employee></form-employee>`);
    await el.updateComplete;

    const dispatchSpy = sinon.spy(store, 'dispatch');
    const form = el.renderRoot.querySelector('form');
    form.reportValidity = () => false;

    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await aTimeout(0);

    expect(dispatchSpy.called).to.be.false;
    expect(goStub.called).to.be.false;
  });

  it('aborts submit when user cancels the confirm dialog', async () => {
    const el = await fixture(html`<form-employee></form-employee>`);
    await el.updateComplete;

    const dispatchSpy = sinon.spy(store, 'dispatch');
    const form = el.renderRoot.querySelector('form');
    form.reportValidity = () => true;

    el.renderRoot.querySelector('#confirm').show = () => Promise.resolve(false);

    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await aTimeout(0);

    expect(dispatchSpy.called).to.be.false;
    expect(goStub.called).to.be.false;
  });

  it('deptLabel/posLabel default branches + bind() + cancel()', async () => {
    const el = await fixture(html`<form-employee></form-employee>`);
    await el.updateComplete;

    expect(el.deptLabel('Analytics')).to.match(/Analytics/i);
    expect(el.deptLabel('Tech')).to.match(/Tech/i);
    expect(el.deptLabel('X')).to.equal('X');

    expect(el.posLabel('Junior')).to.match(/Junior/i);
    expect(el.posLabel('Medior')).to.match(/Medior/i);
    expect(el.posLabel('Senior')).to.match(/Senior/i);
    expect(el.posLabel('X')).to.equal('X');

    el.bind('name')({ target: { value: 'Ada' } });
    expect(el.model.name).to.equal('Ada');

    el.cancel();
    expect(goStub.calledWith('/employees')).to.be.true;
  });
});
