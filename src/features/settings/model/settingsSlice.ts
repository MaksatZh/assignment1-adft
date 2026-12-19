import { createSlice, isAnyOf, type PayloadAction } from '@reduxjs/toolkit';
import type { AppStartListening } from '@/app/listenerMiddleware';

/** Настройки мок-сервера: позволяют вручную проверить состояния loading и error. */
export interface SettingsState {
  latencyMs: number;
  failureRate: number;
}

const initialState: SettingsState = { latencyMs: 600, failureRate: 0 };

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setLatency(s, { payload }: PayloadAction<number>) {
      s.latencyMs = payload;
    },
    setFailureRate(s, { payload }: PayloadAction<number>) {
      s.failureRate = Math.min(1, Math.max(0, payload));
    },
  },
});

export const settingsReducer = settingsSlice.reducer;
export const { setLatency, setFailureRate } = settingsSlice.actions;
export const selectSettings = (s: { settings: SettingsState }) => s.settings;

/**
 * Побочный эффект (настройка внешнего сервиса) вынесен из reducer'а в listener:
 * reducer остаётся чистым, а мок получает конфигурацию через внедрённую зависимость.
 */
export function registerSettingsListeners(startListening: AppStartListening) {
  return startListening({
    matcher: isAnyOf(setLatency, setFailureRate),
    effect: (_, api) => {
      api.extra.mock?.configure(selectSettings(api.getState()));
    },
  });
}
