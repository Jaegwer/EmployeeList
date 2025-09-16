import { fixture, html, expect, aTimeout } from '@open-wc/testing';
import sinon from 'sinon';

import '../src/components/employeeRecords.js';
import store from '../src/redux/store.js';
import { Router } from '@vaadin/router';
import {
  setSearch,
  setPage,
  setPageSize,
} from '../src/redux/employees.slice.js';

const sampleList = [
  {
    id: '1',
    name: 'Alice',
    lastname: 'Smith',
    email: 'a@test.com',
    department: 'Tech',
    position: 'Junior',
    phoneNumber: '111',
    dateOfemployment: '2020-01-01',
    dateOfbirth: '1990-01-01',
  },
  {
    id: '2',
    name: 'Bob',
    lastname: 'Jones',
    email: 'b@test.com',
    department: 'Analytics',
    position: 'Senior',
    phoneNumber: '222',
    dateOfemployment: '2021-02-02',
    dateOfbirth: '1985-02-02',
  },
];

describe('<employee-records>', () => {
  let dispatchSpy;
  let goStub;

  beforeEach(() => {
    dispatchSpy = sinon.spy(store, 'dispatch');
    goStub = sinon.stub(Router, 'go');
  });

  afterEach(() => {
    sinon.restore();
  });

  it('renders with default values', async () => {
    const el = await fixture(html`<employee-records></employee-records>`);
    expect(el.view).to.equal('list');
    expect(el.page).to.equal(1);
    expect(el.pageSize).to.equal(5);
  });
it('handles undefined state (defaults) and empty employees (prunes selection)', async () => {
    const el = await fixture(html`<employee-records></employee-records>`);
    el.selected.add('ghost');
    el.stateChanged(undefined);

    expect(el.all).to.be.an('array');
    expect(el.search).to.be.a('string');
    expect(el.page).to.be.a('number');
    expect(el.pageSize).to.be.a('number');
    expect(el.selected.size).to.equal(0);
  });
  it('stateChanged sets employees, ui state, and prunes selection', async () => {
    const el = await fixture(html`<employee-records></employee-records>`);
    el.selected.add('gone');
    el.selected.add('1');

    el.stateChanged({
      employees: {
        employees: [{ id: '1', name: 'A' }],
        search: 'abc',
        page: 2,
        pageSize: 10,
      },
    });

    expect(el.all).to.deep.equal([{ id: '1', name: 'A' }]);
    expect(el.search).to.equal('abc');
    expect(el.page).to.equal(2);
    expect(el.pageSize).to.equal(10);
    expect([...el.selected]).to.deep.equal(['1']);
  });

  it('filters employees by term, and returns original when term is empty', async () => {
    const el = await fixture(html`<employee-records></employee-records>`);
    const byBob = el.filter(sampleList, 'bob');
    expect(byBob).to.have.lengthOf(1);
    expect(byBob[0].name).to.equal('Bob');

    const same = el.filter(sampleList, '');
    expect(same).to.equal(sampleList);
  });

  it('paginates and clamps page indexes', async () => {
    const el = await fixture(html`<employee-records></employee-records>`);
    const list = Array.from({ length: 12 }, (_, i) => ({ id: i, name: `E${i}` }));

    const { rows, totalPages, page } = el.paginate(list, 10, 5);
    expect(totalPages).to.equal(3);
    expect(page).to.equal(3);
    expect(rows.length).to.equal(2);
  });

  it('formatDate handles valid and empty inputs', async () => {
    const el = await fixture(html`<employee-records></employee-records>`);
    expect(el.formatDate('2024-09-16')).to.equal('16/09/2024');
    expect(el.formatDate('')).to.equal('');
  });

  it('deptLabel/posLabel cover all branches including fall-through', async () => {
    const el = await fixture(html`<employee-records></employee-records>`);
    expect(el.deptLabel('Tech')).to.equal('Tech');
    expect(el.deptLabel('Analytics')).to.match(/Analytics/i);
    expect(el.deptLabel('Other')).to.equal('Other');

    expect(el.posLabel('Junior')).to.equal('Junior');
    expect(el.posLabel('Medior')).to.equal('Medior');
    expect(el.posLabel('Senior')).to.equal('Senior');
    expect(el.posLabel('X')).to.equal('X');
  });

  it('switches between list and grid and actually renders rows/cards', async () => {
    const el = await fixture(html`<employee-records></employee-records>`);
    el.all = [...sampleList];
    el.page = 1;
    el.pageSize = 10;
    await el.updateComplete;

    let bodyRows = el.shadowRoot.querySelectorAll('tbody tr');
    expect(bodyRows.length).to.be.greaterThan(0);

    el.setView('grid');
    await el.updateComplete;
    const cards = el.shadowRoot.querySelectorAll('.card2');
    expect(cards.length).to.equal(sampleList.length);

    el.setView('list');
    await el.updateComplete;
    bodyRows = el.shadowRoot.querySelectorAll('tbody tr');
    expect(bodyRows.length).to.be.greaterThan(0);
  });

  it('dispatches setSearch on typing and setPageSize on page size change', async () => {
    const el = await fixture(html`<employee-records></employee-records>`);
    const input = el.shadowRoot.querySelector('input[type="search"]');
    input.value = 'john';
    input.dispatchEvent(new Event('input', { bubbles: true }));

    expect(dispatchSpy.calledWithMatch(setSearch('john'))).to.be.true;

    const select = el.shadowRoot.querySelector('select');
    select.value = '10';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    expect(dispatchSpy.calledWithMatch(setPageSize(10))).to.be.true;
  });




  it('editEmployee navigates to edit route', async () => {
    const el = await fixture(html`<employee-records></employee-records>`);
    el.editEmployee('1');
    expect(goStub.calledWith('/employees/1/edit')).to.be.true;
  });

  it('deleteEmployee shows confirm dialog and dispatches when confirmed', async () => {
    const el = await fixture(html`<employee-records></employee-records>`);
    el.all = [...sampleList];
    el.employees = [...sampleList];
    await el.updateComplete;

    const dlg = el.shadowRoot.getElementById('confirm');
    const showStub = sinon.stub(dlg, 'show').resolves(true);

    el.deleteEmployee('1');
    await aTimeout(0);

    expect(showStub.calledOnce).to.be.true;
    const calledWithDelete = dispatchSpy.args.some(([action]) =>
      action &&
      action.type === 'employees/deleteEmployee' &&
      action.payload &&
      action.payload.id === '1'
    );
    expect(calledWithDelete).to.be.true;
  });

  it('deleteEmployee does nothing when record not found or user cancels', async () => {
    const el = await fixture(html`<employee-records></employee-records>`);
    el.all = [...sampleList];
    el.employees = [...sampleList];
    await el.updateComplete;

    const dlg = el.shadowRoot.getElementById('confirm');
    const showSpy = sinon.spy(dlg, 'show');

    el.deleteEmployee('nope');
    expect(showSpy.called).to.be.false;

    const showStub = showSpy.restore() || sinon.stub(dlg, 'show').resolves(false);
    el.deleteEmployee('1');
    await aTimeout(0);

    const hasDelete = dispatchSpy.args.some(([a]) => a?.type === 'employees/deleteEmployee');
    expect(hasDelete).to.be.false;
    showStub.restore();
  });
});
