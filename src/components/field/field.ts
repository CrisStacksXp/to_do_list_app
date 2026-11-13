import './field.css';

import { classNames, escapeHtml } from '../../utils/html';

export type FieldType = 'text' | 'email' | 'password' | 'search' | 'tel' | 'url';

export interface FieldOptions {
  id: string;
  name: string;
  label: string;
  type?: FieldType;
  variant?: 'input' | 'textarea';
  placeholder?: string;
  iconClass?: string;
  autocomplete?: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  rows?: number;
  hint?: string;
  className?: string;
}

export class FieldComponent {
  private readonly options: FieldOptions;

  constructor(options: FieldOptions) {
    this.options = options;
  }

  render(): string {
    const {
      id,
      name,
      label,
      type = 'text',
      variant = 'input',
      placeholder = '',
      iconClass = '',
      autocomplete = '',
      required = false,
      minLength,
      maxLength,
      rows = 3,
      hint = '',
      className = '',
    } = this.options;

    const isTextarea = variant === 'textarea';
    const hintId = `${id}-hint`;
    const describedBy = hint ? `aria-describedby="${hintId}"` : '';
    const constraints = [
      required ? 'required' : '',
      minLength !== undefined ? `minlength="${minLength}"` : '',
      maxLength !== undefined ? `maxlength="${maxLength}"` : '',
      placeholder ? `placeholder="${escapeHtml(placeholder)}"` : '',
      describedBy,
    ]
      .filter(Boolean)
      .join(' ');

    const control = isTextarea
      ? `<textarea
          class="field__input field__textarea"
          id="${escapeHtml(id)}"
          name="${escapeHtml(name)}"
          rows="${rows}"
          ${constraints}
        ></textarea>`
      : `<input
          class="field__input"
          id="${escapeHtml(id)}"
          name="${escapeHtml(name)}"
          type="${type}"
          ${autocomplete ? `autocomplete="${escapeHtml(autocomplete)}"` : ''}
          ${constraints}
        />`;

    return /* html */ `
      <div class="${classNames('field', className)}">
        <label class="field__label" for="${escapeHtml(id)}">
          ${escapeHtml(label)}
          ${required ? '<span class="field__required" aria-hidden="true">*</span>' : ''}
        </label>
        <div class="${classNames(
          'field__control',
          isTextarea && 'field__control--textarea',
        )}">
          ${
            !isTextarea && iconClass
              ? `<i class="${classNames('field__icon', iconClass)}" aria-hidden="true"></i>`
              : ''
          }
          ${control}
        </div>
        ${hint ? `<p class="field__hint" id="${hintId}">${escapeHtml(hint)}</p>` : ''}
      </div>
    `;
  }
}
