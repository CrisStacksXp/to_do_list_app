import type { DocumentSnapshot } from 'firebase-admin/firestore';
import type { Task, TaskStatus } from '../src/features/tasks/task.types';
import { HandledError } from './auth';

export const TASK_STATUSES: readonly TaskStatus[] = ['todo', 'doing', 'done'];

export function isTaskStatus(value: unknown): value is TaskStatus {
  return typeof value === 'string' && TASK_STATUSES.includes(value as TaskStatus);
}

export function toTask(snapshot: DocumentSnapshot): Task {
  const data = snapshot.data();
  const status = data?.status;

  return {
    id: snapshot.id,
    title: String(data?.title ?? ''),
    description: String(data?.description ?? ''),
    status: isTaskStatus(status) ? status : 'todo',
  };
}

export function readTaskInput(body: unknown): { title: string; description: string } {
  const payload = (body ?? {}) as Record<string, unknown>;
  const title = typeof payload.title === 'string' ? payload.title.trim() : '';
  const description = typeof payload.description === 'string' ? payload.description.trim() : '';

  if (!title) {
    throw new HandledError('Informe o título da tarefa.');
  }

  return { title, description };
}

export function readTaskStatus(body: unknown): TaskStatus {
  const status = (body ?? {}) as Record<string, unknown>;

  if (!isTaskStatus(status.status)) {
    throw new HandledError('Status da tarefa inválido.');
  }

  return status.status;
}
