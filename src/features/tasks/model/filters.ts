import type { Task, TaskPriority, TaskStatus } from '@/shared/api';

/** Чистая бизнес-логика фильтрации и группировки — легко тестируется без React и Redux. */
export interface TaskFilters {
  search: string;
  priority: TaskPriority | 'all';
}

export const STATUS_ORDER: TaskStatus[] = ['todo', 'in_progress', 'done'];
export const STATUS_LABEL: Record<TaskStatus, string> = { todo: 'К выполнению', in_progress: 'В работе', done: 'Готово' };
export const PRIORITY_LABEL: Record<TaskPriority, string> = { low: 'Низкий', medium: 'Средний', high: 'Высокий' };
const PRIORITY_WEIGHT: Record<TaskPriority, number> = { high: 0, medium: 1, low: 2 };

export function filterTasks(tasks: Task[], { search, priority }: TaskFilters): Task[] {
  const q = search.trim().toLowerCase();
  return tasks.filter(
    (t) =>
      (priority === 'all' || t.priority === priority) &&
      (!q || t.title.toLowerCase().includes(q) || t.assignee.toLowerCase().includes(q)),
  );
}

export function groupByStatus(tasks: Task[]): Record<TaskStatus, Task[]> {
  const groups: Record<TaskStatus, Task[]> = { todo: [], in_progress: [], done: [] };
  for (const t of tasks) groups[t.status].push(t);
  for (const s of STATUS_ORDER) {
    groups[s].sort((a, b) => PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority] || a.dueDate.localeCompare(b.dueDate));
  }
  return groups;
}

export function nextStatus(s: TaskStatus): TaskStatus | null {
  const i = STATUS_ORDER.indexOf(s);
  return i < STATUS_ORDER.length - 1 ? STATUS_ORDER[i + 1] : null;
}

export function prevStatus(s: TaskStatus): TaskStatus | null {
  const i = STATUS_ORDER.indexOf(s);
  return i > 0 ? STATUS_ORDER[i - 1] : null;
}
