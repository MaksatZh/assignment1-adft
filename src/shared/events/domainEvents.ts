import { createAction } from '@reduxjs/toolkit';
import type { ID, TaskStatus } from '../api/contracts';

/**
 * Доменные события — «шина» для общения независимых фич.
 *
 * Фича-источник (например, tasks) публикует событие, а фичи-подписчики
 * (notifications, dashboard) реагируют на него через listenerMiddleware.
 * Ни одна из них не импортирует другую: обе зависят только от этого контракта.
 */
export const domainEvents = {
  userLoggedIn: createAction<{ name: string }>('domain/userLoggedIn'),
  userLoggedOut: createAction('domain/userLoggedOut'),
  projectCreated: createAction<{ id: ID; name: string }>('domain/projectCreated'),
  taskCreated: createAction<{ id: ID; title: string; projectId: ID }>('domain/taskCreated'),
  taskStatusChanged: createAction<{ id: ID; title: string; from: TaskStatus; to: TaskStatus }>(
    'domain/taskStatusChanged',
  ),
  taskDeleted: createAction<{ id: ID; title: string }>('domain/taskDeleted'),
  requestFailed: createAction<{ context: string; message: string }>('domain/requestFailed'),
};

/** События, после которых агрегированная аналитика устаревает. */
export const dataChangedEvents = [
  domainEvents.projectCreated,
  domainEvents.taskCreated,
  domainEvents.taskStatusChanged,
  domainEvents.taskDeleted,
] as const;
