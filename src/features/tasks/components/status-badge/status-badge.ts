import './status-badge.css';

import { classNames, escapeHtml } from '../../../../utils/html';
import { TASK_STATUS_META } from '../../task.metadata';
import type { TaskStatus } from '../../task.types';

interface StatusBadgeComponentOptions {
  status: TaskStatus;
}

export class StatusBadgeComponent {
  private readonly status: TaskStatus;

  constructor({ status }: StatusBadgeComponentOptions) {
    this.status = status;
  }

  render(): string {
    const meta = TASK_STATUS_META[this.status];

    return /* html */ `
      <span class="${classNames('status-badge', `status-badge--${this.status}`)}">
        <i class="${meta.iconClass}" aria-hidden="true"></i>
        ${escapeHtml(meta.badgeLabel)}
      </span>
    `;
  }
}
