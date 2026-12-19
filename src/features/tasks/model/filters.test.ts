import { describe, expect, it } from 'vitest';
import type { Task } from '@/shared/api';
import { filterTasks, groupByStatus, nextStatus, prevStatus } from './filters';

const task = (p: Partial<Task>): Task => ({
  id: 'x', projectId: 'p', title: 'T', description: '', status: 'todo', priority: 'medium',
  assignee: 'Анна', dueDate: '2026-01-01', createdAt: '', completedAt: null, ...p,
});

describe('tasks/filters', () => {
  it('фильтрует по тексту и приоритету', () => {
    const tasks = [task({ id: '1', title: 'Логин' }), task({ id: '2', title: 'Отчёт', priority: 'high' })];
    expect(filterTasks(tasks, { search: 'лог', priority: 'all' }).map((t) => t.id)).toEqual(['1']);
    expect(filterTasks(tasks, { search: '', priority: 'high' }).map((t) => t.id)).toEqual(['2']);
    expect(filterTasks(tasks, { search: 'анна', priority: 'all' })).toHaveLength(2);
  });

  it('группирует по статусу и сортирует по приоритету', () => {
    const g = groupByStatus([
      task({ id: 'a', priority: 'low' }),
      task({ id: 'b', priority: 'high' }),
      task({ id: 'c', status: 'done' }),
    ]);
    expect(g.todo.map((t) => t.id)).toEqual(['b', 'a']);
    expect(g.done).toHaveLength(1);
    expect(g.in_progress).toHaveLength(0);
  });

  it('вычисляет соседние статусы', () => {
    expect(nextStatus('todo')).toBe('in_progress');
    expect(nextStatus('done')).toBeNull();
    expect(prevStatus('todo')).toBeNull();
  });
});
