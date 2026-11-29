import { MemoryRouter, Routes, Route } from 'react-router-dom';
import LoginPage from './LoginPage.jsx';

const mountLoginPage = () => {
  cy.mount(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/main" element={<div>Головна сторінка</div>} />
      </Routes>
    </MemoryRouter>
  );
};

describe('<LoginPage />', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  it('рендерить форму входу та обробляє клік на посилання реєстрації', () => {
    mountLoginPage();

    cy.contains('h1', 'LifeSync').should('be.visible');
    cy.contains('h2', 'Вхід').should('be.visible');
    cy.get('input[type="email"]').should('be.visible');
    cy.get('input[type="password"]').should('be.visible');
    cy.contains('button', 'Увійти').should('be.visible').and('not.be.disabled');

    cy.contains('a', 'Зареєструватися').click();
    cy.contains('h2', 'Вхід').should('be.visible');
  });

  it('успішно авторизує користувача та перенаправляє на /main', () => {
    cy.intercept('POST', '**/api/auth/login', {
      delay: 150,
      statusCode: 200,
      body: {
        token: 'test-jwt-token',
        user: { id: 1, name: 'Test User', email: 'student@uzhnu.edu.ua' },
      },
    }).as('loginRequest');

    mountLoginPage();

    cy.get('input[type="email"]').type('student@uzhnu.edu.ua');
    cy.get('input[type="password"]').type('123456');
    cy.contains('button', 'Увійти').click();

    cy.contains('button', 'Входимо...').should('be.disabled');

    cy.wait('@loginRequest').its('request.body').should('deep.equal', {
      email: 'student@uzhnu.edu.ua',
      password: '123456',
    });

    cy.contains('Головна сторінка').should('be.visible');
  });

  it('відображає помилку при невдалій авторизації', () => {
    cy.intercept('POST', '**/api/auth/login', {
      statusCode: 401,
      body: { message: 'Невірний email або пароль' },
    }).as('loginFail');

    mountLoginPage();

    cy.get('input[type="email"]').type('wrong@example.com');
    cy.get('input[type="password"]').type('wrongpass');
    cy.contains('button', 'Увійти').click();

    cy.wait('@loginFail');

    cy.contains('Невірний email або пароль').should('be.visible');
    cy.contains('h2', 'Вхід').should('be.visible');
  });

  it('не відправляє запит, якщо поля порожні', () => {
    cy.intercept('POST', '**/api/auth/login').as('loginRequest');

    mountLoginPage();

    cy.get('form').trigger('submit');
    cy.get('@loginRequest.all').should('have.length', 0);
  });
});
