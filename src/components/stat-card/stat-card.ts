import './stat-card.css';

import { classNames, escapeHtml } from '../../utils/html';

export type StatTone = 'neutral' | 'info' | 'warning' | 'success';

interface StatCardComponentOptions {
  label: string;
  value: number;
  iconClass: string;
  tone?: StatTone;
}

export class StatCardComponent {
  private readonly label: string;
  private readonly value: number;
  private readonly iconClass: string;
  private readonly tone: StatTone;

  constructor({
    label,
    value,
    iconClass,
    tone = 'neutral',
  }: StatCardComponentOptions) {
    this.label = label;
    this.value = value;
    this.iconClass = iconClass;
    this.tone = tone;
  }

  render(): string {
    return /* html */ `
      <div class="${classNames('stat-card', `stat-card--${this.tone}`)}">
        <dt class="stat-card__label">
          <span class="stat-card__icon" aria-hidden="true">
            <i class="${this.iconClass}"></i>
          </span>
          ${escapeHtml(this.label)}
        </dt>
        <dd class="stat-card__value">${this.value}</dd>
      </div>
    `;
  }
}
