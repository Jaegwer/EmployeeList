import { createSlice,nanoid } from "@reduxjs/toolkit";


const initialState = {
  employees: [
	{
	  id: nanoid(),
	  name: 'John',
	  lastname: 'Doe',
	  dateOfbirth: '1990-01-01',
	  dateOfemployment: '2020-01-01',
	  phoneNumber: '1234567890',
	  email: 'john.doe@example.com',
	  position: 'Junior',
	  department: 'Tech',

	},


  ],
  search: '',
  page: 1,
  pageSize: 5,
  totalPages: 1,
  totalRecords: 0,

};
const employeesSlice = createSlice({
  name: "employees",
  initialState,
  reducers: {
	addEmployee: {
	  reducer(state, action) {
		state.employees.push(action.payload);
	  },
	   prepare(employee) {
        return {
          payload: {
            id: nanoid(),
            ...employee,
          },
        };
      },
	},
	deleteEmployee(state, action) {
	  state.employees = state.employees.filter(emp => emp.id !== action.payload.id);
	    const totalPages = Math.max(1, Math.ceil(state.employees.length / state.pageSize));
      if (state.page > totalPages) state.page = totalPages;
	},
	editEmployee(state, action) {
	  const { id, updatedData } = action.payload;
	  const employee = state.employees.find(emp => emp.id === id);
	  if (employee) {
		Object.assign(employee, updatedData);
	  }
	},
	setSearch(state, { payload }) { state.search = payload; state.page = 1; },
    setPage(state, { payload })    { state.page = payload; },
    setPageSize(state, { payload }) { state.pageSize = payload; state.page = 1; },
  }
});
export const { addEmployee, deleteEmployee, editEmployee, setSearch, setPage, setPageSize } = employeesSlice.actions;
export default employeesSlice.reducer;