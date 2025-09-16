import { fixture, html, expect } from '@open-wc/testing';
import sinon from 'sinon';
import '../src/components/employeeRecords.js';
import store from '../src/redux/store.js';

const list = (n) => Array.from({ length: n }, (_, i) => ({ id: String(i+1), name: `E${i+1}` }));

describe('<employee-records> more pager & empty renders', () => {
  afterEach(() => sinon.restore());


  it('list view shows empty row text when no employees', async () => {
    const el = await fixture(html`<employee-records></employee-records>`);
    el.all = [];
    el.page = 1; el.pageSize = 5;
    await el.updateComplete;

    const emptyCell = el.shadowRoot.querySelector('tbody td.empty');
    expect(emptyCell).to.exist;
    expect(emptyCell.textContent).to.match(/No employees/i);
  });

  it('grid view shows empty paragraph when no employees', async () => {
    const el = await fixture(html`<employee-records></employee-records>`);
    el.setView('grid');
    el.all = [];
    await el.updateComplete;

    const p = el.shadowRoot.querySelector('.cards p');
    expect(p?.textContent).to.match(/No employees/i);
  });

  it('deleteEmployee accepts an employee object (object path branch)', async () => {
    const el = await fixture(html`<employee-records></employee-records>`);
    el.employees = [{ id: '1', name: 'N', lastname: 'L' }];

    const dlg = el.shadowRoot.getElementById('confirm');
    sinon.stub(dlg, 'show').resolves(true);
    const dsp = sinon.stub(store, 'dispatch');

    el.deleteEmployee({ id: '1', name: 'N', lastname: 'L' });
    await Promise.resolve();

    expect(dsp.calledOnce).to.be.true;
    expect(dsp.firstCall.args[0]).to.deep.include({
      type: 'employees/deleteEmployee',
      payload: { id: '1' }
    });
  });
});
