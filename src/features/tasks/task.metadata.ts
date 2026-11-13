import type { TaskStatus } from './task.types';

interface TaskStatusMeta {
  label: string;
  badgeLabel: string;
  iconClass: string;
  advanceLabel: string;
  advanceIconClass: string;
  nextStatus: TaskStatus;
}

export const TASK_STATUS_META: Readonly<Record<TaskStatus, TaskStatusMeta>> = {
  todo: {
    label: 'A fazer',
    badgeLabel: 'A fazer',
    iconClass: 'ph ph-circle',
    advanceLabel: 'Iniciar',
    advanceIconClass: 'ph ph-play',
    nextStatus: 'doing',
  },
  doing: {
    label: 'Em andamento',
    badgeLabel: 'Em andamento',
    iconClass: 'ph ph-timer',
    advanceLabel: 'Concluir',
    advanceIconClass: 'ph ph-check',
    nextStatus: 'done',
  },
  done: {
    label: 'Concluída',
    badgeLabel: 'Concluída',
    iconClass: 'ph ph-check-circle',
    advanceLabel: 'Reabrir',
    advanceIconClass: 'ph ph-arrow-counter-clockwise',
    nextStatus: 'todo',
  },
};
