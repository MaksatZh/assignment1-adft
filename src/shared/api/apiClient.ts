/**
 * Абстракция HTTP-клиента. Фичи зависят только от этого интерфейса
 * (принцип инверсии зависимостей), а конкретная реализация — fetch к реальному
 * серверу или in-memory мок — выбирается в композиционном корне (app/store.ts)
 * и внедряется в thunk'и через `extraArgument`.
 */
export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

export interface ApiRequest {
  method: HttpMethod;
  path: string;
  body?: unknown;
  token?: string | null;
}

export interface ApiClient {
  request<T>(req: ApiRequest): Promise<T>;
  get<T>(path: string): Promise<T>;
  post<T>(path: string, body?: unknown): Promise<T>;
  patch<T>(path: string, body?: unknown): Promise<T>;
  delete<T>(path: string): Promise<T>;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export type Transport = (req: ApiRequest) => Promise<unknown>;

/** Создаёт клиент поверх произвольного транспорта и подставляет токен авторизации. */
export function createApiClient(transport: Transport, getToken: () => string | null): ApiClient {
  const request = <T,>(req: ApiRequest) => transport({ ...req, token: getToken() }) as Promise<T>;
  return {
    request,
    get: (path) => request({ method: 'GET', path }),
    post: (path, body) => request({ method: 'POST', path, body }),
    patch: (path, body) => request({ method: 'PATCH', path, body }),
    delete: (path) => request({ method: 'DELETE', path }),
  };
}

/** Транспорт для реального REST API. */
export function createFetchTransport(baseUrl: string): Transport {
  return async ({ method, path, body, token }) => {
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = res.status === 204 ? null : await res.json().catch(() => null);
    if (!res.ok) {
      throw new ApiError((data as { message?: string } | null)?.message ?? res.statusText, res.status);
    }
    return data;
  };
}

/** Приводит любую ошибку к строке для хранения в сторе (в Redux хранятся только сериализуемые данные). */
export function toErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return 'Неизвестная ошибка';
}
