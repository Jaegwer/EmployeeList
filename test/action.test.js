import { expect } from '@open-wc/testing';
import {
  addEmployee,
  deleteEmployee,
  editEmployee,
  ADD_EMPLOYEE,
  DELETE_EMPLOYEE,
  EDIT_EMPLOYEE,
} from '../src/redux/action.js';

describe('redux actions', () => {
  describe('addEmployee', () => {
    it('returns ADD_EMPLOYEE with id and merged payload', () => {
      const input = { name: 'Alice', lastname: 'Ray', email: 'a@x.com', department: 'Tech', position: 'Junior' };
      const act = addEmployee(input);

      expect(act.type).to.equal(ADD_EMPLOYEE);
      expect(act).to.have.property('payload');
      expect(act.payload).to.include(input);


      expect(String(act.payload.id)).to.be.a('string').and.not.equal('');
    });

    it('keeps explicit id from payload (overrides generated)', () => {
      const act = addEmployee({ id: 'EMP-123', name: 'Bob' });
      expect(act.type).to.equal(ADD_EMPLOYEE);
      expect(act.payload.id).to.equal('EMP-123');
      expect(act.payload.name).to.equal('Bob');
    });
  });

  it('deleteEmployee returns correct shape', () => {
    const act = deleteEmployee('EMP-9');
    expect(act.type).to.equal(DELETE_EMPLOYEE);
    expect(act.payload).to.deep.equal({ id: 'EMP-9' });
  });

  it('editEmployee returns correct shape', () => {
    const updates = { name: 'Carol', position: 'Senior' };
    const act = editEmployee('EMP-4', updates);
    expect(act.type).to.equal(EDIT_EMPLOYEE);
    expect(act.payload).to.deep.equal({ id: 'EMP-4', updatedData: updates });
  });
})
