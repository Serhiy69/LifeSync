describe('Авторизація та маршрутизація LifeSync (E2E)', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  it('перенаправляє з "/" та невідомих URL на "/login" і ховає навігацію', () => {
    cy.visit('/');
    cy.url().should('include', '/login');
    cy.contains('h1', 'LifeSync').should('be.visible');
    cy.contains('h2', 'Вхід').should('be.visible');
    cy.get('nav').should('not.exist');

    cy.visit('/some-unknown-route');
    cy.url().should('include', '/login');
    cy.get('nav').should('not.exist');
  });

  it('показує повідомлення про помилку при невдалій авторизації', () => {
    cy.intercept('POST', '**/api/auth/login', {
      statusCode: 401,
      body: { message: 'Невірний email або пароль' },
    }).as('failedLogin');

    cy.visit('/login');
    cy.get('input[type="email"]').type('wrong@example.com');
    cy.get('input[type="password"]').type('wrongpass');
    cy.contains('button', 'Увійти').click();

    cy.wait('@failedLogin');
    cy.contains('Невірний email або пароль').should('be.visible');
    cy.url().should('include', '/login');
  });

  it('успішно авторизує користувача через сервер і перенаправляє на /main', () => {
    cy.intercept('POST', '**/api/auth/login').as('loginRequest');

    cy.visit('/login');
    cy.get('input[type="email"]').type('serhiy@uzhnu.edu.ua');
    cy.get('input[type="password"]').type('123456');
    cy.contains('button', 'Увійти').click();

    cy.wait('@loginRequest').its('response.statusCode').should('eq', 200);

    cy.url().should('include', '/main');
    cy.contains('h1', 'Головна').should('be.visible');
    cy.get('nav').should('be.visible');

    cy.window().then((win) => {
      expect(win.localStorage.length).to.be.greaterThan(0);
    });
  });
});
