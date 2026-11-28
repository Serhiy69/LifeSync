import { TaskContext } from '../../features/tasks/TaskContext.jsx';
import MainPage from './MainPage.jsx';

const mountMainPage = (tasks = []) => {
  cy.mount(
    <TaskContext.Provider
      value={{
        tasks,
        isLoading: false,
        addTask: cy.stub(),
        toggleTask: cy.stub(),
      }}
    >
      <MainPage />
    </TaskContext.Provider>
  );
};

describe('<MainPage />', () => {
  beforeEach(() => {
    cy.clock(new Date(2026, 10, 15, 12, 0, 0).getTime(), ['Date']);
  });

  it('відображає порожній стан, коли немає виконаних завдань', () => {
    mountMainPage([
      {
        id: 1,
        title: 'Невиконане завдання',
        date: '2026-11-15',
        category: 'Навчання',
        difficulty: 3,
        completed: false,
      },
    ]);

    cy.contains('h1', 'Головна').should('be.visible');
    cy.contains('Немає виконаних справ за цей період').should('be.visible');
    cy.contains(
      '0 з 0 завдань припадають на навчання. Інші справи — 0.'
    ).should('be.visible');
  });

  it('фільтрує виконані завдання за періодами Тиждень, День та Місяць і перераховує статистику', () => {
    const mockTasks = [
      {
        id: 1,
        title: 'Лабораторна з React',
        date: '2026-11-15',
        category: 'Навчання',
        difficulty: 4,
        completed: true,
      },
      {
        id: 2,
        title: 'Чернетка звіту',
        date: '2026-11-15',
        category: 'Робота',
        difficulty: 2,
        completed: false,
      },
      {
        id: 3,
        title: 'Код-ревʼю',
        date: '2026-11-12',
        category: 'Робота',
        difficulty: 3,
        completed: true,
      },
      {
        id: 4,
        title: 'Деплой на сервер',
        date: '2026-11-10',
        category: 'Робота',
        difficulty: 5,
        completed: true,
      },
      {
        id: 5,
        title: 'Пробіжка в парку',
        date: '2026-10-25',
        category: 'Особисте',
        difficulty: 2,
        completed: true,
      },
      {
        id: 6,
        title: 'Старе завдання',
        date: '2026-10-01',
        category: 'Навчання',
        difficulty: 5,
        completed: true,
      },
    ];

    mountMainPage(mockTasks);


    cy.contains('Активний баланс робочих та особистих справ').should(
      'be.visible'
    );
    cy.contains(
      '1 з 3 завдань припадають на навчання. Інші справи — 2.'
    ).should('be.visible');
    cy.contains('33%').should('be.visible');
    cy.contains('67%').should('be.visible');

    cy.contains('button', 'День').click();
    cy.contains('Більшість виконаних справ — навчання').should('be.visible');
    cy.contains(
      '1 з 1 завдань припадають на навчання. Інші справи — 0.'
    ).should('be.visible');
    cy.contains('100%').should('be.visible');

    cy.contains('button', 'Місяць').click();
    cy.contains('Активний баланс робочих та особистих справ').should(
      'be.visible'
    );
    cy.contains(
      '1 з 4 завдань припадають на навчання. Інші справи — 3.'
    ).should('be.visible');
    cy.contains('50%').should('be.visible');
    cy.contains('25%').should('be.visible');
  });
});
