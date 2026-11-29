describe('Навігація додатком (E2E)', () => {
  it('перемикає маршрути Головна → Календар → Завдання → Головна', () => {
    cy.visit('/main');

    cy.url().should('include', '/main');
    cy.contains('h1', 'Головна').should('be.visible');
    cy.contains('a', 'Головна').should('have.attr', 'aria-current', 'page');

    cy.contains('a', 'Календар').click();
    cy.url().should('include', '/calendar');
    cy.contains('h1', 'Календар').should('be.visible');
    cy.contains('a', 'Календар').should('have.attr', 'aria-current', 'page');

    cy.contains('a', 'Завдання').click();
    cy.url().should('include', '/tasks');
    cy.contains('h1', 'Завдання').should('be.visible');
    cy.contains('a', 'Завдання').should('have.attr', 'aria-current', 'page');

    cy.contains('a', 'Головна').click();
    cy.url().should('include', '/main');
    cy.contains('h1', 'Головна').should('be.visible');
  });
});
