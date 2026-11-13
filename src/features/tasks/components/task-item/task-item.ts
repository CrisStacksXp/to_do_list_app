import './task-item.css';

import { ButtonComponent } from '../../../../components/button/button';
import { escapeHtml } from '../../../../utils/html';
import { TASK_STATUS_META } from '../../task.metadata';
import type { Task } from '../../task.types';
import { StatusBadgeComponent } from '../status-badge/status-badge';

interface TaskItemComponentOptions {
  task: Task;
}

export class TaskItemComponent {
  private readonly task: Task;

  constructor({ task }: TaskItemComponentOptions) {
    this.task = task;
  }

  render(): string {
    const { id, title, description, status } = this.task;
    const meta = TASK_STATUS_META[status];
    const titleId = `task-title-${id}`;

    return /* html */ `
      <li class="task-item task-item--${status}" data-task-id="${escapeHtml(id)}">
        <article class="task-item__card" aria-labelledby="${escapeHtml(titleId)}">
          <div class="task-item__content">
            ${new StatusBadgeComponent({ status }).render()}
            <h3 class="task-item__title" id="${escapeHtml(titleId)}">
              ${escapeHtml(title)}
            </h3>
            ${
              description
                ? `<p class="task-item__description">${escapeHtml(description)}</p>`
                : ''
            }
          </div>

          <div class="task-item__actions">
            ${new ButtonComponent({
              iconClass: meta.advanceIconClass,
              variant: status === 'doing' ? 'success' : 'secondary',
              ariaLabel: `${meta.advanceLabel} tarefa: ${title}`,
              title: meta.advanceLabel,
              data: { 'task-action': 'advance' },
            }).render()}

            ${new ButtonComponent({
              iconClass: 'ph ph-trash',
              variant: 'danger',
              ariaLabel: `Remover tarefa: ${title}`,
              title: 'Remover',
              data: { 'task-action': 'remove' },
            }).render()}
          </div>
        </article>
      </li>
    `;
  }
}
