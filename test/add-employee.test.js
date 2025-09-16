import { fixture, html, expect } from '@open-wc/testing';
import '../src/components/formEmployee.js';
import store from '../src/redux/store.js';
import { addEmployee } from '../src/redux/employees.slice.js';

describe('<form-employee> onBeforeEnter branches', () => {
  it('loads existing employee when id is present; otherwise resets to create', async () => {
    const el = await fixture(html`<form-employee></form-employee>`);
    await el.updateComplete;

    store.dispatch(
      addEmployee({
        name: 'X',
        lastname: 'Y',
        dateOfemployment: '2024-01-01',
        dateOfbirth: '2000-01-01',
        phoneNumber: '123',
        email: 'x@y.com',
        department: 'Tech',
        position: 'Junior',
      })
    );
    const state = store.getState().employees.employees;
    const id = state[state.length - 1].id;

    el.onBeforeEnter({ params: { id } });
    expect(el.mode).to.equal('edit');
    expect(el.model.id).to.equal(id);
    expect(el.model.name).to.equal('X');

    el.onBeforeEnter({ params: { id: 'ghost' } });
    expect(el.mode).to.equal('create');
    expect(el.model).to.include({
      name: '',
      lastname: '',
      position: '',
    });
  });
  it('sets mode=edit & loads model when id exists', async () => {
    // seed an employee and grab its id
    store.dispatch(addEmployee({
      name:'Seed', lastname:'User', email:'seed@x.com',
      dateOfemployment:'2020-01-01', dateOfbirth:'1990-01-01',
      phoneNumber:'1', department:'Tech', position:'Junior'
    }));
    const s = store.getState().employees;
    const emp = s.employees[s.employees.length-1];

    const el = await fixture(html`<form-employee></form-employee>`);
    el.onBeforeEnter({ params: { id: emp.id } });

    expect(el.mode).to.equal('edit');
    expect(el.model.id).to.equal(emp.id);
    expect(el.model.name).to.equal('Seed');
  });

  it('falls back to create mode and empty model when id missing/not found', async () => {
    const el = await fixture(html`<form-employee></form-employee>`);
    el.onBeforeEnter({ params: { id: 'NOPE' } });
    expect(el.mode).to.equal('create');
    expect(el.model).to.include({
      name:'', lastname:'', email:'', position:''
    });

    el.onBeforeEnter(); // no params branch
    expect(el.mode).to.equal('create');
  });
});
