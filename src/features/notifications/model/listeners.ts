import { isRejectedWithValue } from '@reduxjs/toolkit';
import type { AppStartListening } from '@/app/listenerMiddleware';
import { domainEvents } from '@/shared/events';
import { hideToast, notify } from './notificationsSlice';

const STATUS_TEXT = { todo: '«К выполнению»', in_progress: '«В работе»', done: '«Готово»' } as const;
const TOAST_TTL = 4000;

/** Запросы, ошибки которых уже показаны в самой форме, и служебные отказы. */
const SILENT = new Set(['auth/login', 'auth/restoreSession']);

/**
 * Подписки фичи notifications на доменные события.
 * Фича не импортирует ни tasks, ни projects, ни auth — только контракт событий.
 */
export function registerNotificationListeners(startListening: AppStartListening) {
  const unsubs = [
    startListening({
      actionCreator: domainEvents.userLoggedIn,
      effect: ({ payload }, api) => {
        api.dispatch(notify('info', `Добро пожаловать, ${payload.name}!`));
      },
    }),
    startListening({
      actionCreator: domainEvents.projectCreated,
      effect: ({ payload }, api) => {
        api.dispatch(notify('success', `Создан проект «${payload.name}»`));
      },
    }),
    startListening({
      actionCreator: domainEvents.taskCreated,
      effect: ({ payload }, api) => {
        api.dispatch(notify('success', `Добавлена задача «${payload.title}»`));
      },
    }),
    startListening({
      actionCreator: domainEvents.taskStatusChanged,
      effect: ({ payload }, api) => {
        const kind = payload.to === 'done' ? 'success' : 'info';
        api.dispatch(notify(kind, `«${payload.title}» → ${STATUS_TEXT[payload.to]}`));
      },
    }),
    startListening({
      actionCreator: domainEvents.taskDeleted,
      effect: ({ payload }, api) => {
        api.dispatch(notify('info', `Задача «${payload.title}» удалена`));
      },
    }),
    // Глобальная обработка ошибок: любой отклонённый thunk любой фичи превращается в уведомление.
    startListening({
      matcher: isRejectedWithValue,
      effect: (action, api) => {
        const prefix = action.type.replace(/\/rejected$/, '');
        if (SILENT.has(prefix)) return;
        api.dispatch(notify('error', String(action.payload)));
      },
    }),
    // Автоскрытие тостов: эффект ждёт TOAST_TTL и прячет конкретный тост.
    startListening({
      actionCreator: notify,
      effect: async (action, api) => {
        await api.delay(TOAST_TTL);
        api.dispatch(hideToast(action.payload.id));
      },
    }),
  ];
  return () => unsubs.forEach((u) => u());
}
