import { TaskContext } from '../../features/tasks/TaskContext.jsx';
import CalendarPage from './CalendarPage.jsx';

describe('<CalendarPage />', () => {
  beforeEach(() => {
    cy.clock(new Date(2026, 10, 15, 12, 0, 0).getTime(), ['Date']);
  });

  it('відображає поточний місяць, рівні складності днів, список завдань та перемикає чекбокс', () => {
    const toggleTaskStub = cy.stub().as('toggleTaskStub');

    const mockTasks = [
      {
        id: 1,
        title: 'Читання документації',
        date: '2026-11-05',
        category: 'Навчання',
        difficulty: 3,
        completed: false,
      },
      {
        id: 2,
        title: 'Лабораторна робота',
        date: '2026-11-10',
        category: 'Навчання',
        difficulty: 5,
        completed: true,
      },
      {
        id: 3,
        title: 'Дрібна правка',
        date: '2026-11-10',
        category: 'Робота',
        difficulty: 2,
        completed: false,
      },
      {
        id: 4,
        title: 'Важливий реліз',
        date: '2026-11-20',
        category: 'Робота',
        difficulty: 5,
        completed: false,
      },
      {
        id: 5,
        title: 'Підготовка до іспиту',
        date: '2026-11-20',
        category: 'Навчання',
        difficulty: 5,
        completed: false,
      },
      {
        id: 6,
        title: 'Нотатка без складності',
        date: '2026-11-20',
        category: 'Особисте',
        difficulty: 0,
        completed: false,
      },
    ];

    cy.mount(
      <TaskContext.Provider
        value={{
          tasks: mockTasks,
          isLoading: false,
          addTask: cy.stub(),
          toggleTask: toggleTaskStub,
        }}
      >
        <CalendarPage />
      </TaskContext.Provider>
    );

    cy.contains('h2', 'Листопад 2026').should('be.visible');
    cy.contains('0 балів · вільно').should('be.visible');
    cy.contains('На цей день запланованих завдань немає.').should('be.visible');

    cy.contains('[class*="dayNum"]', /^5$/).click();
    cy.contains('3 балів · легкий').should('be.visible');
    cy.contains('Читання документації').should('be.visible');

    cy.contains('label', 'Читання документації')
      .find('input[type="checkbox"]')
      .click();
    cy.get('@toggleTaskStub').should('have.been.calledOnceWith', 1, false);

    cy.contains('[class*="dayNum"]', /^10$/).click();
    cy.contains('7 балів · помірний').should('be.visible');
    cy.contains('Лабораторна робота').should('be.visible');
    cy.contains('Дрібна правка').should('be.visible');

    cy.contains('[class*="dayNum"]', /^20$/).click();
    cy.contains('10 балів · важкий').should('be.visible');
    cy.contains('Важливий реліз').should('be.visible');
    cy.contains('Підготовка до іспиту').should('be.visible');
  });

  it('перемикає місяці назад і вперед за допомогою стрілок', () => {
    cy.mount(
      <TaskContext.Provider
        value={{
          tasks: [],
          isLoading: false,
          addTask: cy.stub(),
          toggleTask: cy.stub(),
        }}
      >
        <CalendarPage />
      </TaskContext.Provider>
    );

    cy.contains('h2', 'Листопад 2026').should('be.visible');

    cy.contains('button', '<').click();
    cy.contains('h2', 'Жовтень 2026').should('be.visible');
    cy.contains('День: 1').should('be.visible');

    cy.contains('button', '>').click();
    cy.contains('h2', 'Листопад 2026').should('be.visible');
    cy.contains('button', '>').click();
    cy.contains('h2', 'Грудень 2026').should('be.visible');
  });
});
