import type { Task } from './task.types';

const INITIAL_TASKS: readonly Task[] = [
  {
    id: 'task-1',
    title: 'Revisar o layout responsivo',
    description:
      'Conferir os breakpoints do painel e ajustar os cards de status em telas menores.',
    status: 'doing',
  },
  {
    id: 'task-2',
    title: 'Padronizar as cores da interface',
    description:
      'Substituir valores soltos por tokens semânticos e revisar os estados de foco.',
    status: 'done',
  },
  {
    id: 'task-3',
    title: 'Organizar o roteamento das páginas',
    description:
      'Separar as rotas por página e permitir layouts reutilizáveis no roteador.',
    status: 'done',
  },
  {
    id: 'task-4',
    title: 'Escrever os textos de apoio',
    description:
      'Revisar os títulos, descrições e mensagens vazias para manter o tom consistente.',
    status: 'todo',
  },
  {
    id: 'task-5',
    title: 'Testar a navegação por teclado',
    description:
      'Validar o skip link, o foco após a troca de página e o contraste dos componentes.',
    status: 'todo',
  },
];

/**
 * Retorna uma cópia dos dados iniciais para que a página possa
 * manipular o estado sem alterar a constante do módulo.
 */
export function createInitialTasks(): Task[] {
  return INITIAL_TASKS.map((task) => ({ ...task }));
}
