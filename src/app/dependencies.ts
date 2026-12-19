import { createApiClient, createFetchTransport, createMockTransport, type ThunkExtra } from '@/shared/api';
import { tokenStorage } from '@/shared/lib';

/**
 * Композиционный корень: здесь и только здесь решается, какие реализации
 * сервисов получит приложение. Если задан VITE_API_URL — используется реальный
 * REST API, иначе in-memory мок-сервер.
 */
export function createDependencies(apiUrl: string | undefined = import.meta.env.VITE_API_URL): ThunkExtra {
  if (apiUrl) {
    return { api: createApiClient(createFetchTransport(apiUrl), tokenStorage.get), mock: null };
  }
  const { transport, control } = createMockTransport({ latencyMs: 600, persist: true });
  return { api: createApiClient(transport, tokenStorage.get), mock: control };
}
