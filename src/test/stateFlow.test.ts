/* eslint-disable no-restricted-imports -- тесты проверяют внутреннюю реализацию фич */
import { describe, expect, it } from 'vitest';
import { changeTaskStatus, fetchTasks } from '@/features/tasks/model/tasksSlice';
import { fetchSummary } from '@/features/dashboard/model/dashboardSlice';
import { createTestStore, loginAsDemo } from './utils';

describe('асинхронное состояние и взаимодействие фич', () => {
  it('fetchTasks проходит loading → succeeded', async () => {
    const { store } = createTestStore();
    await loginAsDemo(store);
    const promise = store.dispatch(fetchTasks('p1'));
    expect(store.getState().tasks.queries.p1.status).toBe('loading');
    await promise;
    expect(store.getState().tasks.queries.p1.status).toBe('succeeded');
    expect(store.getState().tasks.ids.length).toBeGreaterThan(0);
  });

  it('ошибка сервера переводит запрос в failed и создаёт уведомление', async () => {
    const { store, deps } = createTestStore();
    await loginAsDemo(store);
    deps.mock!.configure({ failureRate: 1 });
    await store.dispatch(fetchTasks('p1'));
    expect(store.getState().tasks.queries.p1).toMatchObject({ status: 'failed' });
    expect(store.getState().notifications.items[0]).toMatchObject({ kind: 'error' });
  });

  it('оптимистично меняет статус и откатывает его при ошибке', async () => {
    const { store, deps } = createTestStore();
    await loginAsDemo(store);
    await store.dispatch(fetchTasks('p1'));
    const task = store.getState().tasks.entities.t3;
    expect(task.status).toBe('todo');

    deps.mock!.configure({ failureRate: 1 });
    const p = store.dispatch(changeTaskStatus({ task, to: 'in_progress' }));
    expect(store.getState().tasks.entities.t3.status).toBe('in_progress'); // оптимистично
    await p;
    expect(store.getState().tasks.entities.t3.status).toBe('todo'); // откат
    expect(store.getState().tasks.mutationError).toMatch(/сбоя/);
  });

  it('смена статуса в tasks уведомляет notifications и инвалидирует dashboard', async () => {
    const { store } = createTestStore();
    await loginAsDemo(store);
    await store.dispatch(fetchSummary());
    await store.dispatch(fetchTasks('p1'));
    expect(store.getState().dashboard.stale).toBe(false);

    const task = store.getState().tasks.entities.t3;
    await store.dispatch(changeTaskStatus({ task, to: 'done' }));

    expect(store.getState().dashboard.stale).toBe(true);
    expect(store.getState().notifications.items[0].message).toContain('Офлайн-режим');
  });

  it('выход из системы сбрасывает данные всех фич', async () => {
    const { store } = createTestStore();
    await loginAsDemo(store);
    await store.dispatch(fetchTasks('p1'));
    const { logout } = await import('@/features/auth');
    await store.dispatch(logout());
    const s = store.getState();
    expect(s.auth.user).toBeNull();
    expect(s.tasks.ids).toHaveLength(0);
    expect(s.notifications.items).toHaveLength(0);
  });
});
