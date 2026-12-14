import './tasks.page.css';

import { StatCardComponent } from '../../components/stat-card/stat-card';
import type { StatTone } from '../../components/stat-card/stat-card';
import { showToast } from '../../components/toast/toast';
import { TaskFormComponent } from '../../features/tasks/components/task-form/task-form';
import { TaskItemComponent } from '../../features/tasks/components/task-item/task-item';
import { TASK_STATUS_META } from '../../features/tasks/task.metadata';
import type { Task, TaskStatus } from '../../features/tasks/task.types';
import type { Cleanup, PageView } from '../../router/router.types';
import { getApiErrorMessage } from '../../services/api';
import { TasksService } from '../../services/tasks.services';
import { formatLongDate } from '../../utils/date';
import { escapeHtml } from '../../utils/html';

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
 * Página principal da lista de tarefas. O estado vem do BFF; a página apenas
 * coordena renderização, chamadas e mensagens para o usuário.
 */
export class TasksPage implements PageView {
  private readonly taskForm = new TaskFormComponent();
  private tasks: Task[] = [];
  private isLoading = true;
  private loadError: string | null = null;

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

    const formCleanup = this.taskForm.mount(root, async (input) => {
      try {
        const task = await TasksService.create(input);
        this.tasks = [task, ...this.tasks];
        this.isLoading = false;
        this.loadError = null;
        this.refresh(root);
        this.announce(root, 'Tarefa adicionada.');
        showToast('Tarefa adicionada.', 'success');
        return null;
      } catch (error) {
        return getApiErrorMessage(error, 'Não foi possível adicionar a tarefa.');
      }
    });

    const handleListClick = async (event: MouseEvent): Promise<void> => {
      const target = event.target;

      if (!(target instanceof Element)) return;

      const button = target.closest<HTMLButtonElement>('[data-task-action]');
      const item = button?.closest<HTMLElement>('[data-task-id]');
      const taskId = item?.dataset.taskId;
      const action = button?.dataset.taskAction;

      if (!button || !taskId || !action) return;

      button.disabled = true;

      try {
        let message: string;
        let tone: 'success' | 'danger';

        if (action === 'remove') {
          await TasksService.remove(taskId);
          this.tasks = this.tasks.filter((task) => task.id !== taskId);
          message = 'Tarefa removida.';
          tone = 'danger';
        } else {
          const task = this.tasks.find((entry) => entry.id === taskId);

          if (!task) return;

          const nextStatus = TASK_STATUS_META[task.status].nextStatus;
          const updated = await TasksService.setStatus(taskId, nextStatus);

          this.tasks = this.tasks.map((entry) => (entry.id === taskId ? updated : entry));
          message =
            nextStatus === 'done'
              ? 'Tarefa concluída.'
              : nextStatus === 'doing'
                ? 'Tarefa iniciada.'
                : 'Tarefa reaberta.';
          tone = 'success';
        }

        this.refresh(root);
        this.announce(root, message);
        showToast(message, tone);

        if (action === 'remove') {
          root.querySelector<HTMLInputElement>('#task-title')?.focus();
          return;
        }

        listContainer
          ?.querySelector<HTMLButtonElement>(
            `[data-task-id="${CSS.escape(taskId)}"] [data-task-action="advance"]`,
          )
          ?.focus();
      } catch (error) {
        showToast(getApiErrorMessage(error, 'Não foi possível atualizar a tarefa.'), 'danger');
      } finally {
        button.disabled = false;
      }
    };

    listContainer?.addEventListener('click', handleListClick);
    void this.load(root);

    return () => {
      formCleanup?.();
      listContainer?.removeEventListener('click', handleListClick);
    };
  }

  private async load(root: HTMLElement): Promise<void> {
    try {
      this.tasks = await TasksService.list();
      this.loadError = null;
    } catch (error) {
      this.loadError = getApiErrorMessage(error, 'Não foi possível carregar as tarefas.');
    } finally {
      this.isLoading = false;
      this.refresh(root);
    }

    if (this.loadError) {
      showToast(this.loadError, 'danger');
    }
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
    if (this.loadError) {
      return /* html */ `
        <div class="task-empty">
          <span class="task-empty__icon" aria-hidden="true">
            <i class="ph ph-warning-circle"></i>
          </span>
          <h3 class="task-empty__title">Não foi possível carregar</h3>
          <p class="task-empty__description">${escapeHtml(this.loadError)}</p>
        </div>
      `;
    }

    if (this.isLoading) {
      return /* html */ `
        <div class="task-empty">
          <p class="task-empty__description">Carregando tarefas...</p>
        </div>
      `;
    }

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
    if (this.isLoading) return 'Carregando tarefas...';
    if (this.loadError) return 'Tarefas indisponíveis';

    const total = this.tasks.length;

    if (total === 0) return 'Nenhuma tarefa cadastrada';
    if (total === 1) return '1 tarefa';

    return `${total} tarefas`;
  }
}
