import './auth-form.css';

import type { Cleanup } from '../../router/router.types';
import { escapeHtml } from '../../utils/html';
import { ButtonComponent } from '../button/button';
import { FieldComponent } from '../field/field';
import type { FieldOptions } from '../field/field';

export type AuthFormValues = Record<string, string>;

interface AuthFooterLink {
  prompt: string;
  label: string;
  href: string;
}

interface AuthFormComponentOptions {
  formId: string;
  eyebrow: string;
  title: string;
  description: string;
  submitLabel: string;
  fields: FieldOptions[];
  footer: AuthFooterLink;
}

/**
 * Formulário compartilhado pelas telas de login e cadastro.
 * Cuida da acessibilidade, validação nativa e exibição de erros.
 */
export class AuthFormComponent {
  private readonly options: AuthFormComponentOptions;

  constructor(options: AuthFormComponentOptions) {
    this.options = options;
  }

  render(): string {
    const { formId, eyebrow, title, description, submitLabel, fields, footer } =
      this.options;
    const titleId = `${formId}-title`;

    return /* html */ `
      <section class="auth-form" aria-labelledby="${escapeHtml(titleId)}">
        <header class="auth-form__header">
          <p class="eyebrow">${escapeHtml(eyebrow)}</p>
          <h1
            class="auth-form__title"
            id="${escapeHtml(titleId)}"
            data-page-title
            tabindex="-1"
          >
            ${escapeHtml(title)}
          </h1>
          <p class="auth-form__description">${escapeHtml(description)}</p>
        </header>

        <form class="auth-form__form" id="${escapeHtml(formId)}">
          ${fields.map((field) => new FieldComponent(field).render()).join('')}

          <p class="auth-form__error" data-auth-error role="alert" hidden></p>

          ${new ButtonComponent({
            label: submitLabel,
            iconClass: 'ph ph-arrow-right',
            type: 'submit',
            fullWidth: true,
          }).render()}

          <p class="auth-form__footer">
            ${escapeHtml(footer.prompt)}
            <a class="auth-form__link" href="${escapeHtml(footer.href)}" data-link>
              ${escapeHtml(footer.label)}
            </a>
          </p>
        </form>
      </section>
    `;
  }

  mount(
    root: HTMLElement,
    onSubmit: (values: AuthFormValues) => string | null,
  ): Cleanup | void {
    const form = root.querySelector<HTMLFormElement>(`#${this.options.formId}`);

    if (!form) return;

    const errorBox = form.querySelector<HTMLElement>('[data-auth-error]');

    const handleSubmit = (event: SubmitEvent): void => {
      event.preventDefault();

      if (!form.reportValidity()) return;

      const values: AuthFormValues = {};

      new FormData(form).forEach((value, key) => {
        if (typeof value === 'string') {
          values[key] = value.trim();
        }
      });

      const error = onSubmit(values);

      if (error) {
        if (errorBox) {
          errorBox.textContent = error;
          errorBox.hidden = false;
        }

        form
          .querySelectorAll<HTMLInputElement>('input[type="password"]')
          .forEach((input) => input.setAttribute('aria-invalid', 'true'));

        return;
      }

      if (errorBox) {
        errorBox.hidden = true;
        errorBox.textContent = '';
      }

      form
        .querySelectorAll('[aria-invalid="true"]')
        .forEach((input) => input.removeAttribute('aria-invalid'));
    };

    form.addEventListener('submit', handleSubmit);

    return () => form.removeEventListener('submit', handleSubmit);
  }
}
