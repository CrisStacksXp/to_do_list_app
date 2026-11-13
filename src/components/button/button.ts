import './button.css';

import { classNames, escapeHtml } from '../../utils/html';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'success' | 'danger';

interface ButtonComponentOptions {
  label?: string;
  iconClass?: string;
  variant?: ButtonVariant;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
  id?: string;
  ariaLabel?: string;
  title?: string;
  fullWidth?: boolean;
  data?: Readonly<Record<string, string>>;
}

export class ButtonComponent {
  private readonly label: string;
  private readonly iconClass: string;
  private readonly variant: ButtonVariant;
  private readonly type: 'button' | 'submit' | 'reset';
  private readonly className: string;
  private readonly id: string;
  private readonly ariaLabel: string;
  private readonly title: string;
  private readonly fullWidth: boolean;
  private readonly data: Readonly<Record<string, string>>;

  constructor({
    label = '',
    iconClass = '',
    variant = 'primary',
    type = 'button',
    className = '',
    id = '',
    ariaLabel = '',
    title = '',
    fullWidth = false,
    data = {},
  }: ButtonComponentOptions = {}) {
    this.label = label;
    this.iconClass = iconClass;
    this.variant = variant;
    this.type = type;
    this.className = className;
    this.id = id;
    this.ariaLabel = ariaLabel;
    this.title = title;
    this.fullWidth = fullWidth;
    this.data = data;
  }

  render(): string {
    const isIconOnly = !this.label;
    const classes = classNames(
      'button',
      `button--${this.variant}`,
      this.fullWidth && 'button--full',
      isIconOnly && 'button--icon',
      this.className,
    );
    const attributes = [
      this.id ? `id="${escapeHtml(this.id)}"` : '',
      this.ariaLabel ? `aria-label="${escapeHtml(this.ariaLabel)}"` : '',
      this.title ? `title="${escapeHtml(this.title)}"` : '',
      ...Object.entries(this.data).map(
        ([key, value]) => `data-${escapeHtml(key)}="${escapeHtml(value)}"`,
      ),
    ]
      .filter(Boolean)
      .join(' ');

    return /* html */ `
      <button class="${classes}" type="${this.type}" ${attributes}>
        ${this.iconClass ? `<i class="${this.iconClass}" aria-hidden="true"></i>` : ''}
        ${this.label ? `<span class="button__label">${escapeHtml(this.label)}</span>` : ''}
      </button>
    `;
  }
}
