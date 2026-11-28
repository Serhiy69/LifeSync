import { TaskContext, TaskProvider } from '../../features/tasks/TaskContext.jsx';
import TasksPage from './TasksPage.jsx';

const getTodayDateString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

describe('<TasksPage />', () => {
  const todayStr = getTodayDateString();

  it('відображає індикатор завантаження, коли isLoading === true', () => {
    cy.mount(
      <TaskContext.Provider
        value={{
          tasks: [],
          isLoading: true,
          addTask: cy.stub(),
          toggleTask: cy.stub(),
        }}
      >
        <TasksPage />
      </TaskContext.Provider>
    );

    cy.contains('Завантаження завдань...').should('be.visible');
  });

  it('відображає повідомлення про порожній список, якщо на сьогодні справ немає', () => {
    cy.intercept('GET', '**/api/tasks', {
      statusCode: 200,
      body: [],
    }).as('getTasks');

    cy.mount(
      <TaskProvider>
        <TasksPage />
      </TaskProvider>
    );

    cy.wait('@getTasks');
    cy.contains('0 справи').should('be.visible');
    cy.contains('На сьогодні справ немає.').should('be.visible');
  });

  it('рендерить тільки сьогоднішні завдання усіх категорій і перемикає чекбокс', () => {
    const mockTasks = [
      {
        id: 1,
        title: 'Підготовка до лаби',
        date: todayStr,
        category: 'Навчання',
        difficulty: 4,
        completed: false,
      },
      {
        id: 2,
        title: 'Звіт для клієнта',
        date: todayStr,
        category: 'Робота',
        difficulty: 3,
        completed: true,
      },
      {
        id: 3,
        title: 'Тренування',
        date: todayStr,
        category: 'Особисте',
        difficulty: 2,
        completed: false,
      },
      {
        id: 4,
        title: 'Завдання на іншу дату',
        date: '2025-01-01',
        category: 'Робота',
        difficulty: 5,
        completed: false,
      },
    ];

    cy.intercept('GET', '**/api/tasks', {
      statusCode: 200,
      body: mockTasks,
    }).as('getTasks');

    cy.intercept('PATCH', '**/api/tasks/1', {
      statusCode: 200,
      body: { ...mockTasks[0], completed: true },
    }).as('toggleTask');

    cy.mount(
      <TaskProvider>
        <TasksPage />
      </TaskProvider>
    );

    cy.wait('@getTasks');

    cy.contains('3 справи').should('be.visible');
    cy.contains('Підготовка до лаби').should('be.visible');
    cy.contains('Звіт для клієнта').should('be.visible');
    cy.contains('Тренування').should('be.visible');
    cy.contains('Завдання на іншу дату').should('not.exist');

    cy.get('input[type="checkbox"]').first().should('not.be.checked').click();

    cy.wait('@toggleTask')
      .its('request.body')
      .should('deep.equal', { completed: true });

    cy.get('input[type="checkbox"]').first().should('be.checked');
  });

  it('створює нове завдання з обраною категорією та складністю і очищає поле назви', () => {
    cy.intercept('GET', '**/api/tasks', {
      statusCode: 200,
      body: [],
    }).as('getTasks');

    cy.intercept('POST', '**/api/tasks', (req) => {
      req.reply({
        statusCode: 201,
        body: {
          id: 99,
          ...req.body,
          completed: false,
        },
      });
    }).as('createTask');

    cy.mount(
      <TaskProvider>
        <TasksPage />
      </TaskProvider>
    );

    cy.wait('@getTasks');

    cy.get('input[type="text"]').type('  Написати тести Cypress  ');
    cy.get('input[type="date"]').type('2026-11-20').type(todayStr);
    cy.contains('button', 'Робота').click();
    cy.contains('button', /^3$/).click();
    cy.contains('button', 'Додати завдання').click();

    cy.wait('@createTask').its('request.body').should('deep.equal', {
      title: 'Написати тести Cypress',
      date: todayStr,
      category: 'Робота',
      difficulty: 3,
    });

    cy.get('input[type="text"]').should('have.value', '');
    cy.contains('Написати тести Cypress').should('be.visible');
    cy.contains('1 справи').should('be.visible');
  });

  it('не викликає addTask, якщо назва складається лише з пробілів', () => {
    const addTaskStub = cy.stub().as('addTaskStub');

    cy.mount(
      <TaskContext.Provider
        value={{
          tasks: [],
          isLoading: false,
          addTask: addTaskStub,
          toggleTask: cy.stub(),
        }}
      >
        <TasksPage />
      </TaskContext.Provider>
    );

    cy.get('input[type="text"]').type('   ');
    cy.get('form').trigger('submit');

    cy.get('@addTaskStub').should('not.have.been.called');
  });
});
