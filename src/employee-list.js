import { LitElement, html } from 'lit';
import { Router } from '@vaadin/router';
import './components/navbar.js';
class EmployeeList extends LitElement {


  firstUpdated() {
    const outlet = this.renderRoot.querySelector('#outlet');
    this.router = new Router(outlet);
    this.router.setRoutes([
      { path: '/', redirect: '/employees' },
      {
        path: '/employees',
        component: 'employee-records',
        action: () => import('./components/employeeRecords.js'),
      },
      {
        path: '/employees/new',
        component: 'form-employee',
        action: () => import('./components/formEmployee.js'),
      },
      {
        path: '/employees/:id/edit',
        component: 'form-employee',
        action: () => import('./components/formEmployee.js'),
      },

    ]);
  }

  render() {
    return html`<main><div id="outlet" role="main">
	<nav-bar></nav-bar>
	</div></main>`;
  }
}
customElements.define('employee-list', EmployeeList);
