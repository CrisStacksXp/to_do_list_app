import './task-form.css';

import { ButtonComponent } from '../../../../components/button/button';
import { FieldComponent } from '../../../../components/field/field';
import type { Cleanup } from '../../../../router/router.types';
import type { NewTaskInput } from '../../task.types';

/**
 * Formulário de criação de tarefa. Mantém apenas o comportamento de
 * formulário; o estado das tarefas pertence à página.
 */
export class TaskFormComponent {
  render(): string {
    return /* html */ `
      <form class="task-form" data-task-form aria-labelledby="task-form-title">
        <header class="task-form__header">
          <h2 class="task-form__title" id="task-form-title">Adicionar tarefa</h2>
          <p class="task-form__description">
            Descreva o próximo passo e mantenha o foco no que importa.
          </p>
        </header>

        <div class="task-form__fields">
          ${new FieldComponent({
            id: 'task-title',
            name: 'title',
            label: 'Título',
            placeholder: 'Ex.: Revisar a página de tarefas',
            iconClass: 'ph ph-text-aa',
            required: true,
            maxLength: 80,
          }).render()}

          ${new FieldComponent({
            id: 'task-description',
            name: 'description',
            label: 'Descrição',
            variant: 'textarea',
            placeholder: 'Adicione um detalhe ou contexto (opcional)',
            maxLength: 200,
            rows: 2,
          }).render()}
        </div>

        <footer class="task-form__footer">
          ${new ButtonComponent({
            label: 'Adicionar tarefa',
            iconClass: 'ph ph-plus',
            type: 'submit',
          }).render()}
        </footer>
      </form>
    `;
  }

  mount(root: HTMLElement, onAdd: (input: NewTaskInput) => void): Cleanup | void {
    const form = root.querySelector<HTMLFormElement>('[data-task-form]');

    if (!form) return;

    const titleInput = form.querySelector<HTMLInputElement>('#task-title');

    const handleSubmit = (event: SubmitEvent): void => {
      event.preventDefault();

      if (!form.reportValidity()) return;

      const data = new FormData(form);
      const title = String(data.get('title') ?? '').trim();
      const description = String(data.get('description') ?? '').trim();

      if (!title) return;

      onAdd({ title, description });
      form.reset();
      titleInput?.focus();
    };

    form.addEventListener('submit', handleSubmit);

    return () => form.removeEventListener('submit', handleSubmit);
  }
}
