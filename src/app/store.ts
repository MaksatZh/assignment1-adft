import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { authReducer } from '@/features/auth';
import { dashboardReducer } from '@/features/dashboard';
import { notificationsReducer, registerNotificationListeners } from '@/features/notifications';
import { projectsReducer } from '@/features/projects';
import { registerSettingsListeners, settingsReducer } from '@/features/settings';
import { tasksReducer } from '@/features/tasks';
import type { ThunkExtra } from '@/shared/api';
import { createListenerMiddleware } from '@reduxjs/toolkit';

/** Корневой reducer собирается из независимых slice'ов фич. */
export const rootReducer = combineReducers({
  auth: authReducer,
  projects: projectsReducer,
  tasks: tasksReducer,
  dashboard: dashboardReducer,
  notifications: notificationsReducer,
  settings: settingsReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

/**
 * Фабрика стора (а не синглтон): позволяет создавать изолированный стор
 * в каждом тесте и подменять зависимости (например, мок API без задержек).
 */
export function makeStore(extra: ThunkExtra, preloadedState?: Partial<RootState>) {
  const listener = createListenerMiddleware({ extra });
  const store = configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefault) =>
      getDefault({ thunk: { extraArgument: extra } }).prepend(listener.middleware),
  });
  const startListening = listener.startListening.withTypes<RootState, typeof store.dispatch, ThunkExtra>();
  registerNotificationListeners(startListening);
  registerSettingsListeners(startListening);
  extra.mock?.configure(store.getState().settings);
  return store;
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
