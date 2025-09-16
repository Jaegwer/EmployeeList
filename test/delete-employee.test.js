import { fixture, html, expect, aTimeout } from '@open-wc/testing';
import sinon from 'sinon';
import '../src/components/employeeRecords.js';
import store from '../src/redux/store.js';
import { Router } from '@vaadin/router';
import { setPage } from '../src/redux/employees.slice.js';

const makeList = (n) =>
  Array.from({ length: n }, (_, i) => ({
    id: String(i + 1),
    name: `N${i + 1}`,
    lastname: `L${i + 1}`,
    email: `n${i + 1}@t.com`,
    department: i % 2 ? 'Tech' : 'Analytics',
    position: i % 3 ? 'Junior' : 'Senior',
    phoneNumber: `90${i}`,
    dateOfemployment: '2024-01-01',
    dateOfbirth: '2000-01-01',
  }));

describe('<employee-records> more branches', () => {
  let goStub, dispatchSpy;

  beforeEach(() => {
    goStub = sinon.stub(Router, 'go');
    dispatchSpy = sinon.spy(store, 'dispatch');
  });

  afterEach(() => {
    sinon.restore();
  });

  it('renders empty state when no rows match filter', async () => {
    const el = await fixture(html`<employee-records></employee-records>`);
    el.all = makeList(3);
    el.search = 'zzzz-not-found';
    await el.updateComplete;

    const emptyCell = el.shadowRoot.querySelector('tbody td.empty');
    expect(emptyCell?.textContent).to.match(/No employees/i);
  });

  it('numeric pager button dispatches exact page value', async () => {
    const el = await fixture(html`<employee-records></employee-records>`);
    el.all = makeList(22);
    el.page = 1;
    el.pageSize = 5;
    await el.updateComplete;

    const pager = el.shadowRoot.querySelector('confirm-dialog + div');
    const numBtn = [...pager.querySelectorAll('button')].find((b) =>
      /^[0-9]+$/.test(b.textContent.trim())
    );
    numBtn.click();

    const called = dispatchSpy.getCalls().some((c) => {
      const a = c.args[0];
      return a?.type === setPage().type && typeof a.payload === 'number';
    });
    expect(called).to.be.true;
  });

  it('action buttons in table call edit/delete handlers', async () => {
    const el = await fixture(html`<employee-records></employee-records>`);
    el.all = makeList(2);
    el.page = 1;
    el.pageSize = 10;
    await el.updateComplete;

    const firstEdit = el.shadowRoot.querySelector('tbody tr .actions .icon-btn');
    firstEdit.click();
    expect(goStub.called).to.be.true;

    const firstDelete = el.shadowRoot.querySelectorAll(
      'tbody tr .actions .icon-btn'
    )[1];
    const dlg = el.shadowRoot.getElementById('confirm');
    sinon.stub(dlg, 'show').resolves(false);
    firstDelete.click();
    await aTimeout(0);
    const hasDelete = dispatchSpy.args.some(
      ([a]) => a?.type === 'employees/deleteEmployee'
    );
    expect(hasDelete).to.be.false;
  });

  it('deleteEmployee accepts object param as well as id', async () => {
    const el = await fixture(html`<employee-records></employee-records>`);
    el.all = makeList(1);
    el.employees = [...el.all];
    await el.updateComplete;

    const dlg = el.shadowRoot.getElementById('confirm');
    sinon.stub(dlg, 'show').resolves(true);

    el.deleteEmployee(el.employees[0]);
    await aTimeout(0);

    const hasDelete = dispatchSpy.args.some(
      ([a]) => a?.type === 'employees/deleteEmployee'
    );
    expect(hasDelete).to.be.true;
  });
});
