import { expect } from '@open-wc/testing';


const freshStore = async () => {
  localStorage.clear();
  const mod = await import(
    '../src/redux/store.js?cache=' + Math.random()
  );
  return { store: mod.default, persistor: mod.persistor };
};

describe('redux store (persisted)', () => {
  it('creates a store with the employees slice and default shape', async () => {
    const { store } = await freshStore();

    await new Promise((r) => setTimeout(r, 0));

    const state = store.getState();
    expect(state).to.have.property('employees');

    const s = state.employees;
    expect(s).to.have.property('employees').that.is.an('array');
    expect(s).to.have.property('search');
    expect(s).to.have.property('page');
    expect(s).to.have.property('pageSize');
  });

  it('updates state when addEmployee is dispatched', async () => {
    const { store } = await freshStore();
    const { addEmployee } = await import('../src/redux/employees.slice.js');

    const prev = store.getState().employees.employees.length;

    store.dispatch(
      addEmployee({
        name: 'Alice',
        lastname: 'Brown',
        dateOfbirth: '1999-01-01',
        dateOfemployment: '2020-01-01',
        phoneNumber: '123456789',
        email: 'alice@test.com',
        position: 'Junior',
        department: 'Tech',
      })
    );

    const s = store.getState().employees;
    expect(s.employees.length).to.equal(prev + 1);
    const created = s.employees[s.employees.length - 1];
    expect(created).to.include({
      name: 'Alice',
      lastname: 'Brown',
      position: 'Junior',
      department: 'Tech',
    });
    expect(created).to.have.property('id').that.is.a('string');
  });

  it('persists the employees slice to localStorage', async () => {
    const { store, persistor } = await freshStore();
    const { addEmployee } = await import('../src/redux/employees.slice.js');

    store.dispatch(
      addEmployee({
        name: 'Persist',
        lastname: 'Me',
        email: 'persist@me.com',
      })
    );

    if (persistor.flush) {
      await persistor.flush();
    } else {
      await new Promise((r) => setTimeout(r, 0));
    }

    const raw = localStorage.getItem('persist:root');
    expect(raw).to.be.a('string');

    const root = JSON.parse(raw);
    expect(root).to.have.property('employees').that.is.a('string');

    const persistedEmployees = JSON.parse(root.employees);
    expect(persistedEmployees).to.have.property('employees').that.is.an('array');
    const hasPersist = persistedEmployees.employees.some(
      (e) => e.email === 'persist@me.com'
    );
    expect(hasPersist).to.be.true;
  });
});
