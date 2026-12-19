import type { ReactElement } from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProviders } from '@/app/AppProviders';
import { makeStore, type AppStore } from '@/app/store';
import { createApiClient, createMockTransport, type ThunkExtra } from '@/shared/api';
import { tokenStorage } from '@/shared/lib';

/** Изолированные зависимости для теста: мок без задержки и без localStorage. */
export function createTestDeps(opts: { failureRate?: number; latencyMs?: number } = {}): ThunkExtra {
  const { transport, control } = createMockTransport({ latencyMs: opts.latencyMs ?? 0, failureRate: opts.failureRate ?? 0, persist: false });
  return { api: createApiClient(transport, tokenStorage.get), mock: control };
}

export function createTestStore(deps = createTestDeps()) {
  const store = makeStore(deps);
  // makeStore применяет настройки из стора к моку — возвращаем тестовые значения
  deps.mock?.configure({ latencyMs: 0, failureRate: 0 });
  return { store, deps };
}

export async function loginAsDemo(store: AppStore) {
  const { login } = await import('@/features/auth/model/authSlice');
  await store.dispatch(login({ email: 'demo@taskflow.dev', password: 'demo123' }));
}

export function renderWithApp(ui: ReactElement, { store, deps, route = '/' }: { store: AppStore; deps: ThunkExtra; route?: string }) {
  return render(
    <AppProviders deps={deps} store={store}>
      <MemoryRouter initialEntries={[route]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>{ui}</MemoryRouter>
    </AppProviders>,
  );
}
