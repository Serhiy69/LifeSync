import { MemoryRouter } from 'react-router-dom';
import Navigation from './Navigation';

describe('<Navigation />', () => {
  it('рендерить усі три пункти навігації з правильними маршрутами', () => {
    cy.mount(
      <MemoryRouter initialEntries={['/main']}>
        <Navigation />
      </MemoryRouter>
    );

    cy.contains('a', 'Головна').should('have.attr', 'href', '/main');
    cy.contains('a', 'Календар').should('have.attr', 'href', '/calendar');
    cy.contains('a', 'Завдання').should('have.attr', 'href', '/tasks');
  });

  it('підсвічує активну вкладку та перемикає її при кліку', () => {
    cy.mount(
      <MemoryRouter initialEntries={['/main']}>
        <Navigation />
      </MemoryRouter>
    );

    cy.contains('a', 'Головна').should('have.attr', 'aria-current', 'page');
    cy.contains('a', 'Календар').should('not.have.attr', 'aria-current');

    cy.contains('a', 'Календар').click();
    cy.contains('a', 'Календар').should('have.attr', 'aria-current', 'page');
    cy.contains('a', 'Головна').should('not.have.attr', 'aria-current');

    cy.contains('a', 'Завдання').click();
    cy.contains('a', 'Завдання').should('have.attr', 'aria-current', 'page');
    cy.contains('a', 'Календар').should('not.have.attr', 'aria-current');
  });
});
