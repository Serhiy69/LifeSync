describe('Повний цикл роботи із завданнями та синхронізація сторінок (E2E)', () => {
  let createdTaskId = null;

  afterEach(() => {
    if (createdTaskId) {
      cy.request({
        method: 'DELETE',
        url: `http://localhost:5000/api/tasks/${createdTaskId}`,
        failOnStatusCode: false,
      });
      createdTaskId = null;
    }
  });

  it('створює завдання, виконує його та синхронізує зміни між Tasks, Main і Calendar', () => {
    const uniqueTitle = `E2E задача ${Date.now()}`;

    cy.intercept('POST', '**/api/tasks').as('createTask');
    cy.intercept('PATCH', '**/api/tasks/*').as('toggleTask');

    cy.visit('/login');
    cy.get('input[type="email"]').type('student@uzhnu.edu.ua');
    cy.get('input[type="password"]').type('password123');
    cy.contains('button', 'Увійти').click();
    cy.url().should('include', '/main');

    cy.contains('a', 'Завдання').click();
    cy.url().should('include', '/tasks');

    cy.get('input[type="text"]').type(uniqueTitle);
    cy.contains('button', 'Робота').click();
    cy.contains('button', /^4$/).click();
    cy.contains('button', 'Додати завдання').click();

    cy.wait('@createTask').then((interception) => {
      expect(interception.response.statusCode).to.eq(201);
      createdTaskId = interception.response.body.id;
    });

    cy.contains(uniqueTitle).should('be.visible');

    cy.contains(uniqueTitle)
      .closest('[class*="taskItem"]')
      .find('input[type="checkbox"]')
      .click();

    cy.wait('@toggleTask').its('response.statusCode').should('eq', 200);

    cy.contains(uniqueTitle)
      .closest('[class*="taskItem"]')
      .find('input[type="checkbox"]')
      .should('be.checked');

    cy.contains('a', 'Головна').click();
    cy.url().should('include', '/main');

    cy.contains('button', 'День').click();
    cy.get('[class*="chartNumber"]')
      .invoke('text')
      .then((text) => {
        expect(Number(text.trim())).to.be.at.least(1);
      });

    cy.contains('button', 'Тиждень').click();
    cy.contains('button', 'Місяць').click();

    cy.contains('a', 'Календар').click();
    cy.url().should('include', '/calendar');

    cy.contains('label', uniqueTitle).should('be.visible');
    cy.contains('label', uniqueTitle)
      .find('input[type="checkbox"]')
      .should('be.checked');
    cy.contains('label', uniqueTitle).should(
      'contain',
      'Робота · 4/5 складність'
    );

    cy.get('h2')
      .invoke('text')
      .then((initialMonth) => {
        cy.contains('button', '>').click();
        cy.get('h2').should('not.have.text', initialMonth);
        cy.contains('button', '<').click();
        cy.get('h2').should('have.text', initialMonth);
      });
  });
});
