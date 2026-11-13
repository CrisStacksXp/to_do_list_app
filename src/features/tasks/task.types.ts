export type TaskStatus = 'todo' | 'doing' | 'done';

export interface Task {
  readonly id: string;
  title: string;
  description: string;
  status: TaskStatus;
}

export interface NewTaskInput {
  title: string;
  description: string;
}
