import './tasks.page.css';

import { StatCardComponent } from '../../components/stat-card/stat-card';
import type { StatTone } from '../../components/stat-card/stat-card';
import { showToast } from '../../components/toast/toast';
import { TaskFormComponent } from '../../features/tasks/components/task-form/task-form';
import { TaskItemComponent } from '../../features/tasks/components/task-item/task-item';
import { createInitialTasks } from '../../features/tasks/task.fixtures';
import { TASK_STATUS_META } from '../../features/tasks/task.metadata';
import type { NewTaskInput, Task, TaskStatus } from '../../features/tasks/task.types';
import type { Cleanup, PageView } from '../../router/router.types';
import { formatLongDate } from '../../utils/date';
import { createId } from '../../utils/id';

interface StatDefinition {
  label: string;
  value: number;
  iconClass: string;
  tone: StatTone;
}

const STATUS_TONES: Readonly<Record<TaskStatus, StatTone>> = {
  todo: 'info',
  doing: 'warning',
  done: 'success',
};

/**
 * Página principal da lista de tarefas. Concentra o estado da tela e
 * delega a renderização de cada parte para componentes reutilizáveis.
 */
export class TasksPage implements PageView {
  private readonly taskForm = new TaskFormComponent();
  private tasks: Task[];

  constructor(tasks: Task[] = createInitialTasks()) {
    this.tasks = tasks;
  }

  render(): string {
    return /* html */ `
      <div class="tasks-page">
        <header class="tasks-hero">
          <p class="eyebrow">${formatLongDate()}</p>
          <h1 class="tasks-hero__title" data-page-title tabindex="-1">
            Minhas tarefas
          </h1>
          <p class="tasks-hero__subtitle">
            Acompanhe o seu progresso e mantenha o foco no próximo passo.
          </p>
        </header>

        <section aria-labelledby="tasks-summary-title">
          <h2 class="visually-hidden" id="tasks-summary-title">
            Resumo das tarefas
          </h2>
          <div data-stats>${this.renderStats()}</div>
        </section>

        ${this.taskForm.render()}

        <section class="tasks-panel" aria-labelledby="tasks-heading">
          <header class="section-header">
            <div>
              <h2 class="section-header__title" id="tasks-heading">Suas tarefas</h2>
              <p class="section-header__meta" data-task-count>
                ${this.countLabel()}
              </p>
            </div>
            <span class="section-header__hint">Mais recentes primeiro</span>
          </header>

          <div data-task-list>${this.renderTaskList()}</div>

          <p class="visually-hidden" role="status" data-task-status></p>
        </section>
      </div>
    `;
  }

  mount(root: HTMLElement): Cleanup {
    const listContainer = root.querySelector<HTMLElement>('[data-task-list]');

    const formCleanup = this.taskForm.mount(root, (input) => {
      this.addTask(input);
      this.refresh(root);
      this.announce(root, 'Tarefa adicionada.');
      showToast('Tarefa adicionada.', 'success');
    });

    if (!listContainer) {
      return () => formCleanup?.();
    }

    const handleListClick = (event: MouseEvent): void => {
      const target = event.target;

      if (!(target instanceof Element)) return;

      const button = target.closest<HTMLButtonElement>('[data-task-action]');
      const item = button?.closest<HTMLElement>('[data-task-id]');
      const taskId = item?.dataset.taskId;
      const action = button?.dataset.taskAction;

      if (!taskId || !action) return;

      const message =
        action === 'remove' ? this.removeTask(taskId) : this.advanceTask(taskId);

      if (!message) return;

      this.refresh(root);
      this.announce(root, message);
      showToast(message, action === 'remove' ? 'danger' : 'success');

      if (action === 'remove') {
        root.querySelector<HTMLInputElement>('#task-title')?.focus();
        return;
      }

      listContainer
        .querySelector<HTMLButtonElement>(
          `[data-task-id="${CSS.escape(taskId)}"] [data-task-action="advance"]`,
        )
        ?.focus();
    };

    listContainer.addEventListener('click', handleListClick);

    return () => {
      formCleanup?.();
      listContainer.removeEventListener('click', handleListClick);
    };
  }

  private addTask({ title, description }: NewTaskInput): void {
    this.tasks = [
      {
        id: createId(),
        title,
        description,
        status: 'todo',
      },
      ...this.tasks,
    ];
  }

  private advanceTask(taskId: string): string | null {
    let message: string | null = null;

    this.tasks = this.tasks.map((task) => {
      if (task.id !== taskId) return task;

      const nextStatus = TASK_STATUS_META[task.status].nextStatus;
      message =
        nextStatus === 'done'
          ? 'Tarefa concluída.'
          : nextStatus === 'doing'
            ? 'Tarefa iniciada.'
            : 'Tarefa reaberta.';

      return { ...task, status: nextStatus };
    });

    return message;
  }

  private removeTask(taskId: string): string | null {
    const taskExists = this.tasks.some((task) => task.id === taskId);

    if (!taskExists) return null;

    this.tasks = this.tasks.filter((task) => task.id !== taskId);

    return 'Tarefa removida.';
  }

  private refresh(root: HTMLElement): void {
    const stats = root.querySelector<HTMLElement>('[data-stats]');
    const list = root.querySelector<HTMLElement>('[data-task-list]');
    const count = root.querySelector<HTMLElement>('[data-task-count]');

    if (stats) stats.innerHTML = this.renderStats();
    if (list) list.innerHTML = this.renderTaskList();
    if (count) count.textContent = this.countLabel();
  }

  private announce(root: HTMLElement, message: string): void {
    const region = root.querySelector<HTMLElement>('[data-task-status]');

    if (!region) return;

    region.textContent = '';
    window.requestAnimationFrame(() => {
      region.textContent = message;
    });
  }

  private renderStats(): string {
    const counts = this.countByStatus();
    const cards: StatDefinition[] = [
      {
        label: 'Total de tarefas',
        value: this.tasks.length,
        iconClass: 'ph ph-list-checks',
        tone: 'neutral',
      },
      {
        label: TASK_STATUS_META.todo.label,
        value: counts.todo,
        iconClass: TASK_STATUS_META.todo.iconClass,
        tone: STATUS_TONES.todo,
      },
      {
        label: TASK_STATUS_META.doing.label,
        value: counts.doing,
        iconClass: TASK_STATUS_META.doing.iconClass,
        tone: STATUS_TONES.doing,
      },
      {
        label: 'Concluídas',
        value: counts.done,
        iconClass: TASK_STATUS_META.done.iconClass,
        tone: STATUS_TONES.done,
      },
    ];

    return /* html */ `
      <dl class="stats-grid">
        ${cards
          .map((card) => new StatCardComponent(card).render())
          .join('')}
      </dl>
    `;
  }

  private renderTaskList(): string {
    if (this.tasks.length === 0) {
      return /* html */ `
        <div class="task-empty">
          <span class="task-empty__icon" aria-hidden="true">
            <i class="ph ph-list-checks"></i>
          </span>
          <h3 class="task-empty__title">Nenhuma tarefa por aqui</h3>
          <p class="task-empty__description">
            Use o formulário acima para adicionar o próximo passo do seu dia.
          </p>
        </div>
      `;
    }

    return /* html */ `
      <ol class="task-list" aria-label="Lista de tarefas">
        ${this.tasks
          .map((task) => new TaskItemComponent({ task }).render())
          .join('')}
      </ol>
    `;
  }

  private countByStatus(): Record<TaskStatus, number> {
    return this.tasks.reduce<Record<TaskStatus, number>>(
      (counts, task) => {
        counts[task.status] += 1;
        return counts;
      },
      { todo: 0, doing: 0, done: 0 },
    );
  }

  private countLabel(): string {
    const total = this.tasks.length;

    if (total === 0) return 'Nenhuma tarefa cadastrada';
    if (total === 1) return '1 tarefa';

    return `${total} tarefas`;
  }
}
