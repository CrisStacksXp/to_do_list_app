import type { NewTaskInput, Task, TaskStatus } from '../features/tasks/task.types';
import { apiFetch } from './api';

export const TasksService = {
  list(): Promise<Task[]> {
    return apiFetch<Task[]>('/api/tasks');
  },

  create(input: NewTaskInput): Promise<Task> {
    return apiFetch<Task>('/api/tasks', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  setStatus(id: string, status: TaskStatus): Promise<Task> {
    return apiFetch<Task>(`/api/tasks/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  remove(id: string): Promise<void> {
    return apiFetch<void>(`/api/tasks/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },
};
