import reducer, { addEmployee, deleteEmployee, editEmployee, setPageSize, setPage } from '../src/redux/employees.slice.js';
import {  expect } from '@open-wc/testing';

const base = () => ({
  employees: [
    { id: '1', name: 'A' },
    { id: '2', name: 'B' },
    { id: '3', name: 'C' },
  ],
  search: '',
  page: 2,
  pageSize: 2,
  totalPages: 1,
  totalRecords: 0,
});

describe('employees.slice branch coverage', () => {
  it('deleteEmployee clamps page down if last item removed', () => {
    const state = base();
    const next = reducer(state, deleteEmployee({ id: '3' }));
    expect(next.page).to.equal(1);
  });

  it('setPageSize resets page to 1 (branch)', () => {
    const state = base();
    state.page = 3;
    const next = reducer(state, setPageSize(10));
    expect(next.page).to.equal(1);
    expect(next.pageSize).to.equal(10);
  });

  it('editEmployee merges when found and no-op when not found', () => {
    let state = base();
    state = reducer(state, editEmployee({ id: '2', updatedData: { name: 'BB' } }));
    expect(state.employees.find(e => e.id === '2').name).to.equal('BB');

    const prev = state;
    const next = reducer(state, editEmployee({ id: '999', updatedData: { name: 'Z' } }));
    expect(next).to.deep.equal(prev);
  });

  it('addEmployee appends', () => {
    const state = base();
    const next = reducer(state, addEmployee({ name: 'N' }));
    expect(next.employees.length).to.equal(4);
  });

  it('setPage sets page', () => {
    const state = base();
    const next = reducer(state, setPage(5));
    expect(next.page).to.equal(5);
  });
});
