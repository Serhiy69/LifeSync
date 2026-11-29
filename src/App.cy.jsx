import { MemoryRouter } from 'react-router-dom';
import { TaskContext } from './features/tasks/TaskContext';
import App from './App';

const mountApp = (initialPath = '/') => {
  cy.mount(
    <TaskContext.Provider
      value={{
        tasks: [],
        isLoading: false,
        addTask: cy.stub(),
        toggleTask: cy.stub(),
      }}
    >
      <MemoryRouter initialEntries={[initialPath]}>
        <App />
      </MemoryRouter>
    </TaskContext.Provider>
  );
};

describe('<App />', () => {
  it('перенаправляє з "/" на "/login" і приховує навігацію', () => {
    mountApp('/');

    cy.contains('h1', 'LifeSync').should('be.visible');
    cy.contains('h2', 'Вхід').should('be.visible');
    cy.get('nav').should('not.exist');
  });

  it('перенаправляє невідомі маршрути ("*") на "/login"', () => {
    mountApp('/non-existent-page');

    cy.contains('h2', 'Вхід').should('be.visible');
    cy.get('nav').should('not.exist');
  });

  it('відображає MainPage з навігацією та перемикає маршрути на Calendar і Tasks', () => {
    mountApp('/main');

    cy.contains('h1', 'Головна').should('be.visible');
    cy.get('nav').should('be.visible');

    cy.contains('a', 'Календар').click();
    cy.contains('h1', 'Календар').should('be.visible');
    cy.get('nav').should('be.visible');

    cy.contains('a', 'Завдання').click();
    cy.contains('h1', 'Завдання').should('be.visible');
    cy.get('nav').should('be.visible');
  });
});
